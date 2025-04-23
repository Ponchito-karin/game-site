interface Product {
    sku: string;
    title: string;
    thumbnail: string;
    images: string[];
    description_md: string;
    description_html: string;
    url: string;
    authors: string[];
    tags: string[];
    price: number;
}

export class ProductService {
    private _productview: HTMLElement;

    public constructor(productview: HTMLElement) {
        this._productview = productview;
        void this.render();
    }

    public async render(): Promise<void> {
        await this.renderProductList();
    }

    public shortDescriptionProduct(html: string, count: number = 2): string {
        const plainText: string = html.replace(/<\/?[^>]+(>|$)/g, "");
        const sentences: string[] = plainText.split(/(?<=[.!?])\s+/);
        const shortText: string = sentences.slice(0, count).join("");

        return shortText + (sentences.length > count ? "..." : "");
    }

    public async renderProductList(): Promise<void> {
        const sessionCheck: Response = await fetch(`${VITE_API_URL}session`, {
            credentials: "include",
        });

        if (!sessionCheck.ok) {
            console.warn("Geen sessie → producten worden niet opgehaald");
            this._productview.innerHTML = "<p>Log in om producten te bekijken.</p>";
            return;
        }

        const response: Response = await fetch(`${VITE_API_URL}products`, {
            credentials: "include",
        });

        if (!response.ok) {
            console.error("Fout bij het ophalen van producten:", response.status, response.statusText);
            return;
        }

        const products: Product[] = await response.json() as Product[];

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
            this._productview.appendChild(productDiv);

            const orderButton: HTMLButtonElement = productDiv.querySelector(".order-button") as HTMLButtonElement;
            orderButton.addEventListener("click", () => {
                window.location.href = "/example.html";
            });
        });
    }
}
