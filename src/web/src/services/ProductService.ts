import { Product } from "@shared/types";

/**
 * Fetch and sets data from products in a div in a container
 */
export class ProductService {
    private _productview: HTMLElement;
    private _errorElement?: HTMLElement;

    public constructor(productview: HTMLElement, errorElement?: HTMLElement) {
        this._productview = productview;
        this._errorElement = errorElement;

        void this.render();
    }

    public async render(): Promise<void> {
        await this.renderProductList(this._productview, this._errorElement);
    }

    /**
     * Fetches products and creates element for each product
     * @param productss - The HTMLElement to fill with product
     * @param error - Error
     * @async
     * @returns A promise that resolves when all products have been rendered
     */
    public async renderProductList(productsContainer: HTMLElement, errorElement?: HTMLElement): Promise<void> {
        const products: Product[] | undefined = await this.fetchProducts();

        if (!products) {
            console.error("No products fetched to render list.");

            if (errorElement) {
                errorElement.textContent = "An error occurred while loading the games...";
                errorElement.classList.add("errorMessage");
                errorElement.style.display = "block";
            }
            return;
        }

        if (errorElement) {
            errorElement.style.display = "none";
        }

        products.forEach(product => {
            const shortDescriptionProduct: string = this.shortDescriptionProduct(product.description_html, 2);
            const productDiv: HTMLElement = document.createElement("div");
            productDiv.classList.add("product-container");

            productDiv.innerHTML = `
               <div class="productDiv clickable" data-sku="${product.sku}">
                    <h2 class="product-title">${product.title}</h2>
                    <img class="product-image" src="${product.thumbnail}" alt="${product.title}" />
                    <p id="product-description" class="product-description">${shortDescriptionProduct}</p>
                    <div class="price-button">
                        <span class="price">€${product.price}</span>
                        <button class="order-button" data-sku="${product.sku}">Put in cart</button>
                    </div> 
                </div>
            `;

            const clickableElements: NodeListOf<Element> = productDiv.querySelectorAll(".clickable");
            clickableElements.forEach(element => {
                element.addEventListener("click", () => {
                    const sku: string = element.getAttribute("data-sku")!;
                    if (sku) {
                        window.location.href = `/product-detail-page.html?sku=${sku}`;
                    }
                });
            });

            productsContainer.appendChild(productDiv);

            const orderButton: HTMLButtonElement = productDiv.querySelector(".order-button") as HTMLButtonElement;
            orderButton.addEventListener("click", async event => {
                event.stopPropagation();
                const button: HTMLButtonElement = event.currentTarget as HTMLButtonElement;
                const productSku: string | null = button.getAttribute("data-sku");

                if (productSku) {
                    console.log("Product sku:", productSku);

                    // Verstuur sku naar backend:
                    try {
                        console.log("Verstuur naar backend:", productSku);
                        const response: Response = await fetch(`${VITE_API_URL}cart/add`, {
                            method: "POST",
                            credentials: "include",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({ sku: productSku }),
                        });

                        if (!response.ok) {
                            console.error("Fout bij toevoegen aan winkelwagen:", await response.text());
                        }
                        if (response.ok) {
                            const productevent: CustomEvent<{
                                title: string;
                            }> = new CustomEvent("product-added", {
                                detail: { title: product.title },
                            });
                            document.dispatchEvent(productevent);
                        }
                    }
                    catch (error) {
                        console.error("Netwerkfout bij toevoegen aan winkelwagen:", error);
                    }
                }
            });
        });
    }

    // fetch and return the product data
    public async fetchProducts(): Promise<Product[] | undefined> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}products`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Fout bij het ophalen van producten:", response.status, response.statusText);

                return undefined;
            }

            const products: Product[] = await response.json() as Product[];
            return products;
        }
        catch (error) {
            console.error("Fetch products failed:", error);
            // Handle network errors etc.
            return undefined;
        }
    }

    /**
     * Strips html and returns the first 2 sentences of a product descript
     * @param html the full html string
     * @param count - number of sentences to include
     * @returns A plain text form 2 sentences and ends with ...
     */
    public shortDescriptionProduct(html: string, count: number = 2): string {
        /* it removes al html tags, like <strong></strong>. You get normal text. */
        const plainText: string = html.replace(/<\/?[^>]+(>|$)/g, "");
        /* Sees characters(.,!) It splits the text after each sentence. */
        const sentences: string[] = plainText.split(/(?<=[.!?])\s+/);
        /* Paste two sentences together */
        const shortText: string = sentences.slice(0, count).join(" ");
        /* Displays a maximum of two sentences and ends with ... if there are multiple sentences. */
        return shortText + (sentences.length > count ? "... (Read more)" : " (Read more)");
    }
}
