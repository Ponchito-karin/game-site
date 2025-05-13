import { css, html } from "@web/helpers/webComponents";
import { ShoppingCartService } from "../services/ShoppingCartService"; // Importeer de service

const styles: string = css`
   .shopping-cart {
    border: 1px solid #ccc;
    padding: 16px;
    width: 160px;
    height: 300px;
    background-color: rgb(255, 255, 255);
    color: #333;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    border-radius: 10px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    box-sizing: border-box;
}

    h1 {
        font-family: 'Arial', sans-serif;
        font-size: 40px;
        text-align: center;
        margin: 0 0 20px 0; /* ruimte onder de titel */
    }

    .shopping-items {
        list-style-type: none;
        padding: 0;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        flex-grow: 1;
        overflow-y: auto;
    }

    .shopping-items li {
        display: flex;
        justify-content: space-between;
        width: 100%;
        margin-bottom: 10px;
        font-family: 'Arial', sans-serif;
        color: #333;
    }

    .total-price {
        font-family: 'Arial', sans-serif;
        font-size: 18px;
        color: #007BFF;
        position: absolute;
        bottom: 20px;
        left: 20px;
    }

   .payment-button {
    background-color: #007BFF;
    color: #fff;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 16px;
    position: absolute;
    bottom: 20px;
    right: 20px;
    transition: background-color 0.3s ease, transform 0.3s ease;
}

 .Itemfeedback {
  display: none; /* standaard verborgen */
  background-color: #28a745;
  color: #fff;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  position: absolute;
  bottom: 150px;
  right: 20px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  transition: opacity 0.3s ease;
  z-index: 999;
}
.Itemfeedback.show {
  display: block;
}

.payment-button:hover {
    background-color: #0056b3;
    transform: scale(1.05);
}

.cart-item {
      display: flex;
      align-items: center;
      background-color: #f9f9f9;
      padding: 10px;
      border-radius: 8px;
      margin-bottom: 12px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
      width: 100%;
      gap: 10px;
  }

  .cart-item img {
      border-radius: 6px;
      object-fit: cover;
  }

  .cart-item div {
      display: flex;
      flex-direction: column;
      justify-content: center;
  }

  .cart-item h3 {
      margin: 0;
      font-size: 16px;
      color: #333;
  }

  .cart-item p {
      margin: 2px 0;
      font-size: 14px;
      color: #666;
  }
`;

export class ShoppingCartComponent extends HTMLElement {
    private shoppingCartService!: ShoppingCartService; // De service voor het ophalen van data

    public async connectedCallback(): Promise<void> {
        this.attachShadow({ mode: "open" });
        this.shoppingCartService = new ShoppingCartService(this);
        await this.render();
    }

    // De service wordt hier aangemaak

    // Render de basis structuur van de component
    public async render(): Promise<void> {
        if (!this.shadowRoot) return;

        const element: HTMLElement = html`
            <div>
                <style>${styles}</style>
                <h1>Shopping Cart</h1>
                <div id="productContainer" class="shopping-items">
                    <!-- Winkelwagenitems worden hier weergegeven -->
                </div>
                <p class="total-price">Total: <span id="total-price">€0,00</span></p>
                <button class="payment-button">Payment</button>
                <div class = "Itemfeedback">item in cart</div>
            </div>
        `;

        // Verwijder eerst het oude element uit de shadow DOM (als het al bestaat)
        this.shadowRoot.firstChild?.remove();

        // Voeg het nieuwe element toe aan de shadow root
        this.shadowRoot.append(element);

        // Verkrijg de container waar we de items moeten plaatsen
        const container: HTMLElement = this.shadowRoot.querySelector("#productContainer")!;

        // Roep de service aan die de producten weergeeft in de container
        await this.shoppingCartService.renderCart(container); // Geef de container door aan de service
    }

    /* public showFeedback(message: string): void {
        if (!this.shadowRoot) return;

        const feedback: HTMLElement = this.shadowRoot.querySelector(".Itemfeedback") as HTMLElement;
        if (feedback instanceof HTMLElement) {
            feedback.textContent = message;
            feedback.classList.add("show");

            // Verberg na 3 seconden
            setTimeout(() => {
                feedback.classList.remove("show");
            }, 3000);
        }
    }  */
}

window.customElements.define("shopping-cart", ShoppingCartComponent);
