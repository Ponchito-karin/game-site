import { html, css } from "@web/helpers/webComponents";
import { ProductService } from "@web/services/ProductService";

/** Style for grid of the products */
const styles: string = css`
h1 {
    text-align: center;
}

.product-container {
    background-color: #373E98;
    padding: 1rem;
    margin: 1rem;
    border: 4px solid #373E98;
    border-radius: 0.5rem;
    width: 350px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
}

.product-container:hover {
  transform: translateY(-5px);
  border-color: #ECAE20;
}

.product-image {
    width: 100%;
    height: 200px;
    border-radius: 1rem;
    border: 2px solid #ECAE20;
}

.product-container h2 {
    font-size: 1.2rem;
    margin-top: 0.5rem;
    color: white;
    text-align: center;
}

.product-container p {
    font-size: 0.9rem;
    color: white;
}

.productContainer {
    display: flex;
    flex-wrap: wrap;
    gap: 2rem;
    justify-content: center;
}

.product-title:hover {
    text-decoration: underline;
}

.product-description:hover {
    text-decoration: underline;
}

.price-button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
    cursor: pointer;
}

.price {
    font-weight: bold;
    color: #ECAE20;
    font-size: 1rem;
    position: static;
}

.order-button {
    background-color: #ECAE20;
    border-radius: 1rem;
    color: #373E98;
    padding: 0.5rem 1rem;
    font-weight: bold;
    cursor: pointer;
    position: static;
}

.order-button:hover {
    background-color: #373E98;
    color: #ECAE20;
    border-radius: 1rem;
    border: 2px solid #ECAE20;
}

.error {
    color: black;
    font-size: 1rem;
    margin-top: 10px;
    display: block;
    border-radius: 3px;
    padding: 2%;
    cursor:default;
    position: relative;
    text-align: center;
}

.error p {
    margin: 5px 0;
}

.feedback {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #4BB543;
    color: white;
    padding: 10px 20px;
    border-radius: 8px;
    font-weight: bold;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
    z-index: 1000;
}

.feedback.show {
    opacity: 1;
}
`;

/**
 * A webcomponent that displays the grid of the products
 */
export class ProductComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
        document.addEventListener("product-added", event => {
            this.handleProductAdded(event as CustomEvent<{ title: string }>);
        });
    }

    /**
     * Builds and injects component's template into shadow root
     */
    public render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const element: HTMLElement = html`
        <div>
            <style>${styles}</style>
            <h1>Onze games</h1>
            <div id="productContainer" class="productContainer">
                <!-- Producten worden hier weergeven -->
            </div>
            <div id="error" class="error"></div>
            <div id="feedback" class="feedback">Item toegevoegd aan winkelmand!</div>
        </div>
        `;

        this.shadowRoot.append(element);

        const productContainer: HTMLElement = this.shadowRoot.querySelector("#productContainer")!;
        const errorElement: HTMLElement = this.shadowRoot.querySelector("#error")!;
        new ProductService(productContainer, errorElement);
    }

    private handleProductAdded(event: CustomEvent<{ title: string }>): void {
        const { title } = event.detail;
        this.showFeedback(`Product ${title} is added to your cart`);
    }

    public showFeedback(message: string): void {
        if (!this.shadowRoot) return;

        const feedback: HTMLElement = this.shadowRoot.querySelector(".feedback") as HTMLElement;
        if (feedback instanceof HTMLElement) {
            feedback.textContent = message;
            feedback.classList.add("show");

            // Verberg na 3 seconden
            setTimeout(() => {
                feedback.classList.remove("show");
            }, 3000);
        }
    }
}

window.customElements.define("webshop-product", ProductComponent);
