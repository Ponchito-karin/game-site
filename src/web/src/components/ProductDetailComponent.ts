import { css, html } from "@web/helpers/webComponents";
import { ProductDetailService } from "@web/services/ProductDetailService";

const styles: string = css`
.container {
  padding: 2rem;
  border-radius: 0.75rem;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  max-width: 1200px;  
  margin: 2rem auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #373E98;
  border: 4px solid #ECAE20;
  border-radius: 0.5rem;
}

.head-container {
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
  color: white;
  font-weight: bold;
  margin-bottom: 1rem;
  text-align: center;
  text-decoration: underline;
}

.product-image {
  width: 100%;
  object-fit: contain;
  border: 2px solid #ECAE20;
  border-radius: 1rem;
  background-color: white;
}

.image-container {
  flex: none;
  width: 500px;
  display: flex;
  justify-content: center;
}

.info-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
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
    color: black;
    padding: 0.5rem 1rem;
    font-size: 1.5rem;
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
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
    gap: 2rem;
    max-width: 1000px;
    padding: 1rem;
    background-color: #373E98;
    border-radius: 0.5rem;
}

.product-description {
    background-color: #ECAE20;
    padding: 1rem;
    margin-top: 2rem;
    text-align: center;
    width: 100%;
    border-radius: 0.5rem;
    color: black;
}

.description {
    flex: 3;
  padding: 1rem;
  text-align: left;
  font-size: 1rem;
  color: white;
}

.side {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.title-authors {
    background-color: #ECAE20;
    padding: 1rem;
    margin-top: 2rem;
    text-align: center;
    width: 100%;
    border-radius: 0.5rem;
    color: black;
}

.authors {
    color: white;
    padding: 1rem;
}

.title-reviews {
    background-color: #ECAE20;
    padding: 1rem;
    margin-top: 2rem;
    text-align: center;
    width: 100%;
    border-radius: 0.5rem;
    color: black;
}

.link-reviews {
    text-decoration: underline;
    color: white;
    cursor: pointer;
    background-color: #373E98;
    margin: 1rem 0;
    font-size: 1.5rem;
}

.link-reviews:hover {
    color: #ECAE20;
    text-decoration: none;
}

.single-review {
    color: white;
}

.review-author {
    background-color: grey;
    padding: 1rem;
    margin-top: 2rem;
    text-align: center;
    width: 50%;
    border-radius: 0.5rem;
    color: white;
    font-weight: bold;
}

.noReview {
    color: white;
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
    font-size: 1.2rem;
    cursor: pointer;
    position: static;
    margin-top: 30px;
    margin-left: 127px;
}

.back-button:hover {
    background-color: #373E98;
    color: #ECAE20;
    border-radius: 1rem;
    border: 2px solid #ECAE20;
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

export class ProductDetailComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
        document.addEventListener("product-added", event => {
            this.handleProductAdded(event as CustomEvent<{ title: string }>);
        });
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
            <div id="feedback" class="feedback">Item toegevoegd aan winkelmand!</div>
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

window.customElements.define("webshop-product-detail", ProductDetailComponent);
