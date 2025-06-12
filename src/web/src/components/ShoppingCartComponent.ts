import { css, html } from "@web/helpers/webComponents";
import { ShoppingCartService } from "../services/ShoppingCartService";

const styles: string = css`
:host {
  display: block;
  width: 60vw;
  max-width: 700px;
  height: 70vh;
  margin: 30px auto;
  background: linear-gradient(to right, #373E98, #5a63c8);
  color: #ECAE20;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  border-radius: 16px;
  box-shadow: 0 6px 18px rgba(55, 62, 152, 0.5);
  overflow: hidden;
  box-sizing: border-box;
}

/* Nieuwe wrapper voor layout fix */
.cart-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 24px 32px;
  box-sizing: border-box;
}

h1 {
  font-size: 28px;
  margin: 0 0 16px;
  color: #ECAE20;
  text-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
}

.shopping-items {
  flex: 1 1 auto;
  overflow-y: auto;
  padding-bottom: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  box-shadow: inset 0 0 10px rgba(0,0,0,0.2);
  scrollbar-width: thin;
  scrollbar-color: rgba(236, 174, 32, 0.7) transparent;
}

.shopping-items::-webkit-scrollbar {
  width: 6px;
}
.shopping-items::-webkit-scrollbar-thumb {
  background-color: #ECAE20;
  border-radius: 10px;
}

.cart-list-item {
  list-style: none;
  padding: 0;
  margin: 0;
}

.cart-item {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 10px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.15);
  color: white;
  gap: 12px;
}

.cart-item img {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.3);
}

.cart-item-info {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.cart-item-info h3 {
  margin: 0;
  font-size: 15px;
  color: #ECAE20;
}
.cart-item-info p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #ddd;
}

.remove-button {
  background: #ECAE20;
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  color: #373E98;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s ease;
}

.remove-button:hover {
  background: #d49b16;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(236, 174, 32, 0.3);
  background: linear-gradient(to right, #373E98, #5a63c8);
}

.total-price {
  font-size: 20px;
  font-weight: bold;
  color: #ECAE20;
  margin: 0;
}

.payment-button {
  padding: 10px 24px;
  font-size: 16px;
  font-weight: bold;
  background-color: #ECAE20;
  color: #373E98;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
  box-shadow: 0 4px 10px rgba(236, 174, 32, 0.4);
  text-decoration: none;
}

.payment-button:hover {
  background-color: #d49b16;
  transform: scale(1.03);
}

.error-message {
  margin-top: 16px;
  background-color: #ffdddd;
  border: 1px solid #cc0000;
  color: #cc0000;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: bold;
  text-align: center;
}
`;

export class ShoppingCartComponent extends HTMLElement {
    private shoppingCartService!: ShoppingCartService;

    public async connectedCallback(): Promise<void> {
        this.attachShadow({ mode: "open" });
        this.shoppingCartService = new ShoppingCartService(this);
        await this.render();
    }

    public async render(): Promise<void> {
        if (!this.shadowRoot) return;

        const element: HTMLElement = html`
            <div class="cart-wrapper">
                <style>${styles}</style>
                <h1>Shopping Cart</h1>
                <div id="productContainer" class="shopping-items">
                  <!-- Items komen hier dynamisch -->
                </div>
                <div class="footer">
                  <p class="total-price">Total: <span id="total-price">€0,00</span></p>
                 <button class="payment-button" id="go-to-order">Payment</button>
                </div>
                <div id="error-message" class="error-message" style="display: none;"></div>
            </div>
        `;

        this.shadowRoot.replaceChildren(element);

        const container: HTMLElement = this.shadowRoot.querySelector("#productContainer")!;
        await this.shoppingCartService.renderCart(container);

        const paymentBtn: HTMLButtonElement = this.shadowRoot.querySelector("#go-to-order") as HTMLButtonElement;
        paymentBtn.addEventListener("click", async () => {
            const hasItems: boolean = await this.shoppingCartService.hasItemsInCart();
            if (hasItems) {
                window.location.href = "/orderPage.html";
            }
            else {
                const errorDiv: HTMLElement = this.shadowRoot?.querySelector("#error-message") as HTMLElement;
                errorDiv.textContent = "Your shoppingcart is empty.";
                errorDiv.style.display = "block";
            }
        });
    }
}

window.customElements.define("shopping-cart", ShoppingCartComponent);
