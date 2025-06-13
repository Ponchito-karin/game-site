import { Product, Reviews } from "@shared/types";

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
        detailview.innerHTML = "";

        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const sku: string = urlParams.get("sku")!;
        const games: Product[] | undefined = await this.fetchGames();
        const product: Product | undefined = games?.find(g => g.sku.toString() === sku);

        if (!sku || !product) {
            errorElement!.textContent = "An error occurred while loading the games...";
            errorElement!.classList.add("errorMessage");
            errorElement!.style.display = "block";
            return;
        }

        const allReviews: Reviews[] = await this.fetchReviews(product.sku) ?? [] as Reviews[];
        const review: string = allReviews.map(r => `
            <div class="single-review">
                <p class="review-author">${r.author}</p>
                <div class="review-body">${r.review_html}</div>
            </div>
            `)
            .join("");

        const detailDiv: HTMLElement = document.createElement("div");
        detailDiv.classList.add("detail-container");

        const authorsArray: string[] = JSON.parse(product.authors) as string[];
        const authorsText: unknown = authorsArray.join(", ");

        detailDiv.innerHTML = `
            <div class="container">
               <div class="head-container">
                   <div class="image-container">
                       <img class="product-image" src="${product.thumbnail}" alt="${product.title}"/>
                   </div> 
                   <div class="info-container">
                        <h2 class="title">${product.title}</h2>
                        <span class="price">€${product.price}</span>
                        <button id="order-button" class="order-button" data-sku="${product.sku}">Put in cart</button>
                        <a class="link-reviews">View reviews</a>
                   </div> 
                </div>
                <div class="description-container">
                    <div class="description"> 
                        <h2 class="product-description">Product description</h2>       
                        <p>${product.description_html}</p>
                    </div>
                    <div class="side">
                        <div class="authors">
                            <h2 class="title-authors">Author(s) of the game</h2>
                            <p>${authorsText}</p>
                        </div>
                        <div class="review">
                            <h2 class="title-reviews" id="reviews">Review(s)</h2>
                            ${review.length
                ? review
                : "<p class='noReview'>Nog geen review(s) beschikbaar</p>"
            }
                        </div>
                    </div>  
                </div>
            </div>     
        `;

        detailDiv.querySelector(".link-reviews")?.addEventListener("click", () => {
            const linkReview: Element | null = detailDiv.querySelector("#reviews");
            linkReview?.scrollIntoView({ behavior: "smooth" });
        });

        detailview.appendChild(detailDiv);

        const orderButton: HTMLButtonElement = detailview.querySelector(".order-button") as HTMLButtonElement;
        orderButton.addEventListener("click", async event => {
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
            return products;
        }
        catch (error) {
            console.error("Fetching games failed", error);
            return undefined;
        }
    }

    public async fetchReviews(sku: string): Promise<Reviews[] | undefined> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}reviews?sku=${encodeURIComponent(sku)}`, {
                credentials: "include",
            });
            if (!response.ok) {
                console.error("Fout bij het ophalen van reviews:", response.status, response.statusText);
                return [];
            }

            return (await response.json()) as Reviews[];
        }
        catch (error) {
            console.error("Fetching reviews failed", error);
            return [];
        }
    }
}
