import { Product } from "@shared/types";

export class ProductDetailService {
    private _detailview: HTMLElement;
    private _errorElement?: HTMLElement;

    public constructor(detailview: HTMLElement, errorElement?: HTMLElement) {
        this._detailview = detailview;
        this._errorElement = errorElement;
        void this.render();
    }

    public async render(): Promise<void> {
        await this.renderDetailGame(this._detailview, this._errorElement);
    }

    public async renderDetailGame(detailview: HTMLElement, errorElement?: HTMLElement): Promise<void> {
        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const sku: string = urlParams.get("sku")!;
        const games: Product[] | undefined = await this.fetchGames();
        const product: Product | undefined = games?.find(g => g.sku.toString() === sku);
        // const reviews: Reviews[] | undefined = await this.fetchReviews();

        if (!sku) {
            errorElement!.textContent = "An error occurred while loading the games...";
            errorElement!.classList.add("errorMessage");
            errorElement!.style.display = "block";
            return;
        }

        if (!product) {
            console.error("Product niet gevonden met sku:", sku);
            errorElement!.textContent = "Product niet gevonden.";
            errorElement!.classList.add("errorMessage");
            errorElement!.style.display = "block";
            return;
        }

        if (errorElement) {
            errorElement.style.display = "none";
        }

        const detailDiv: HTMLElement = document.createElement("div");
        detailDiv.classList.add("detail-container");

        detailDiv.innerHTML = `
            <div class="container">
               <h2 class="title">${product.title}</h2>
               <div class="detail-containerr">
                   <div class="image-container">
                       <img class="product-image" src="${product.thumbnail}" alt="${product.title}"/>
                   </div> 
                   <div class="info-container">
                       <span class="price">€${product.price}</span>
                       <button class="order-button" data-sku="${product.sku}">Put in cart</button>
                   </div> 
                </div>
                <div class="description-container">           
                   <p>${product.description_html}</p>
                   <p>${product.authors}</p>
                   <p>${product.tags}</p>
                </div>  
            </div>     
        `;

        detailview.appendChild(detailDiv);
    }

    public async fetchGames(): Promise<Product[] | undefined> {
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
            console.error("Fetching games failed", error);
            return undefined;
        }
    }

    /* public async fetchReviews(): Promise<Reviews[] | undefined> {
        await return undefined;
    }
    */
}
