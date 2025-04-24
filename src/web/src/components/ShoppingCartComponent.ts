import { css } from "@web/helpers/webComponents";

const styles: string = css`
    .shopping-cart {
        border: 1px solid #ccc;
        padding: 20px;
        width: 600px; /* Vergroot de breedte */
        height: 400px; /* Vergroot de hoogte */
        background-color: #f0f0f0;
        color: #333;
        margin: 0 auto; /* Zorgt ervoor dat het in het midden staat */
        display: flex;
        flex-direction: column;
        align-items: center;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        border-radius: 10px;
        position: absolute; /* Veranderd naar absolute positionering */
        top: 50%; /* Plaatst het in het midden van het scherm */
        left: 50%; /* Plaatst het in het midden van het scherm */
        transform: translate(-50%, -50%); /* Corrigeert de positie */
        transition: transform 0.3s ease, opacity 0.3s ease;
        opacity: 1;
    }

    .shopping-cart h2 {
        margin-bottom: 20px;
        font-family: 'Arial', sans-serif;
        font-size: 24px;
        color: #007BFF;
    }

    .shopping-items {
        list-style-type: none;
        padding: 0;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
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
        transition: background-color 0.3s ease;
        position: absolute;
        bottom: 20px;
        right: 20px;
    }

    .payment-button:hover {
        background-color: #0056b3;
    }
`;

export class ShoppingCartComponent extends HTMLElement {
    public constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.render();
    }

    public render(): void {
        const shadowRoot: ShadowRoot | null = this.shadowRoot;
        if (shadowRoot === null) {
            console.error("ShadowRoot is null");
        }
        else {
            shadowRoot.innerHTML = `
                <style>${styles}</style>
                <div class="shopping-cart hidden">
                    <h2>Shopping Cart</h2>
                    <ul class="shopping-items"></ul>
                    <p class="total-price">Total: <span id="total-price">€0,00</span></p>
                    <button class="payment-button">Payment</button>
                </div>
            `;
        }
    }

    public openShoppingCart(): void {
        const shoppingCart: Element | null | undefined = this.shadowRoot?.querySelector(".shopping-cart");
        if (shoppingCart) {
            console.log("Shopping cart gevonden");
        }
    }
}

window.customElements.define("shopping-cart", ShoppingCartComponent);
