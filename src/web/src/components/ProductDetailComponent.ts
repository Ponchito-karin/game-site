import { css, html } from "@web/helpers/webComponents";
import { ProductDetailService } from "@web/services/ProductDetailService";

const styles: string = css`
.container {
  background-color: white;
  padding: 2rem;
  border-radius: 0.75rem;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  max-width: 1400px;  
  margin: 2rem auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.detail-containerr {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: row;
  gap: 2rem;
  padding: 2rem;
  max-width: 1000px;
  margin: auto;
}

.title {
  font-size: 2.5rem;
  color: black;
  font-weight: bold;
  margin-bottom: 1rem;
  text-align: center;
}

.product-image {
  width: 100%;
  border: 2px solid #ECAE20;
  border-radius: 1rem;
}

.image-container {
  flex: 1;
}

.detail-containerr p {
  font-size: 0.9rem;
  color: black;
  margin-bottom: 0.5rem;
  text-align: center;
}

.info-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  gap: 1rem;
  font-family: 'Roboto', sans-serif;
  color: #333;
  max-width: 800px;
}

.price {
  font-size: 2rem;
  color: #e60000;
  font-weight: bold;
  margin: 1rem 0;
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

.description-container {
  max-width: 1000px;
  margin: 2rem auto;
  padding: 1rem;
  text-align: left;
  font-size: 1rem;
  color: #333;
}

.error {
    color: black;
    font-size: 1rem;
    margin-top: 10px;
    padding: 2%;
    cursor:default;
    position: relative;
    text-align: center;
}

.error p {
    margin: 5px 0;
}

.back-button {
    background-color: #ECAE20;
    border-radius: 1rem;
    color: #373E98;
    padding: 0.5rem 1rem;
    font-weight: bold;
    cursor: pointer;
    position: static;
}

.back-button:hover {
    background-color: #373E98;
    color: #ECAE20;
    border-radius: 1rem;
    border: 2px solid #ECAE20;
}
`;

export class ProductDetailComponent extends HTMLElement {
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
            <button class="back-button" id="back-button">← Back</button>
            <div id="detailContainer">
                <!-- Detail van game worden hier weergeven -->
            </div>
            <div id="error" class="error"></div>
            <p>REVIEWS!</p>
        </div>
        `;

        this.shadowRoot.append(element);

        const detailContainer: HTMLElement = this.shadowRoot.querySelector("#detailContainer")!;
        const errorMessage: HTMLElement = this.shadowRoot.querySelector("#error")!;
        new ProductDetailService(detailContainer, errorMessage);

        const backButton: HTMLButtonElement = this.shadowRoot.querySelector("#back-button")!;
        backButton.addEventListener("click", () => {
            window.location.href = "/product-page.html";
        });
    }
}

window.customElements.define("webshop-product-detail", ProductDetailComponent);
