import { html, css } from "@web/helpers/webComponents";
import { ProductService } from "@web/services/ProductService";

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
}

.order-button {
    background-color: #ECAE20;
    border-radius: 1rem;
    color: #373E98;
    padding: 0.5rem 1rem;
    font-weight: bold;
    cursor: pointer;
}

.order-button:hover {
    background-color: #373E98;
    color: #ECAE20;
    border-radius: 1rem;
    border: 2px solid #ECAE20;}
`;

export class ProductComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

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
        </div>
        `;

        this.shadowRoot.firstChild?.remove();
        this.shadowRoot.append(element);

        const container: HTMLElement = this.shadowRoot.querySelector("#productContainer")!;
        new ProductService(container);
    }
}

window.customElements.define("webshop-product", ProductComponent);
