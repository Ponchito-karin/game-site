import { Product } from "@shared/types";
export class ProductService {
    private _productview?: HTMLElement;

    public constructor(productview: HTMLElement) {
        this._productview = productview;
        void this.render();
    }

    public async render(): Promise<void> {
        if (this._productview) {
            await this.renderProductList(this._productview);
        }
    }

    public async renderProductList(container: HTMLElement): Promise<void> {
        const products: Product[] | undefined = await this.fetchProducts();

        if (!products) {
            console.error("No products fetched to render list.");
            return;
        }

        container.innerHTML = ""; // Clear existing content before rendering

        products.forEach(product => {
            const shortDescriptionProduct: string = this.shortDescriptionProduct(product.description_html, 2);
            const productDiv: HTMLElement = document.createElement("div");
            productDiv.classList.add("product-container");

            productDiv.innerHTML = `
               <h2 class="product-title clickable" data-sku="${product.sku}">${product.title}</h2>
               <img class="product-image" src="${product.thumbnail}" alt="${product.title}" />
               <p id="product-description" class="product-description clickable" data-sku="${product.sku}">${shortDescriptionProduct}</p>
               <div class="price-button">
                   <span class="price">€${product.price}</span>
                   <button class="order-button" data-sku="${product.sku}">Bestellen</button>
                </div>            
            `;

            const clickableElements: NodeListOf<Element> = productDiv.querySelectorAll(".clickable");
            clickableElements.forEach(element => {
                element.addEventListener("click", () => {
                    const sku: string = element.getAttribute("data-sku")!;
                    if (sku) {
                        window.location.href = `/product-detail-page.html?sku=${product.sku}`;
                    }
                });
            });

            this._productview?.appendChild(productDiv);

            const orderButton: HTMLButtonElement = productDiv.querySelector(".order-button") as HTMLButtonElement;

            orderButton.addEventListener("click", async event => {
                const button: HTMLButtonElement = event.currentTarget as HTMLButtonElement;
                const productSku: string | null = button.getAttribute("data-sku");

                if (productSku) {
                    console.log("Product sku:", productSku);

                    // Verstuur naar backend:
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
                        else {
                            console.log("Product succesvol toegevoegd aan winkelwagen");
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
            console.log("Opgehaalde producten uit API:", products);
            return products;
        }
        catch (error) {
            console.error("Fetch products failed:", error);
            // Handle network errors etc.
            return undefined;
        }
    }

    public shortDescriptionProduct(html: string, count: number = 2): string {
        const plainText: string = html.replace(/<\/?[^>]+(>|$)/g, "");
        // Split by sentence endings followed by one or more spaces
        const sentences: string[] = plainText.split(/(?<=[.!?])\s+/);
        const shortText: string = sentences.slice(0, count).join(" ");

        return shortText + (sentences.length > count ? "... (Read More)" : "");
    }
}
