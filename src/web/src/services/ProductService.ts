import { Product } from "@shared/types";
export class ProductService {
    private _productview?: HTMLElement;

    public constructor(productview?: HTMLElement) {
        this._productview = productview;
        if (this._productview) {
            void this.render();
        }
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
                <h2>${product.title}</h2>
                <img class="product-image" src="${product.thumbnail}" alt="${product.title}" />
                <p>${shortDescriptionProduct}</p>
                <div class="price-button">
                    <span class="price">€${product.price}</span>
                    <button class="order-button">Bestellen</button>
                 </div>
            `;
            container.appendChild(productDiv);

            const orderButton: HTMLButtonElement = productDiv.querySelector(".order-button") as HTMLButtonElement;
            orderButton.addEventListener("click", () => {
                // Handle order logic or navigation
                console.log(`Order button clicked for product: ${product.title}`);
                window.location.href = "/example.html";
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

        return shortText + (sentences.length > count ? "..." : "");
    }
}
