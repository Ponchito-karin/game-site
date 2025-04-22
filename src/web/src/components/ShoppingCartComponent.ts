import { css } from "@web/helpers/webComponents";

const styles: string = css`
    .shopping-cart {
        border: 1px solid #ccc;
        padding: 20px;
        width: 400px; /* Kleiner gemaakt */
        height: 300px; /* Kleiner in de lengte */
        background-color: #f0f0f0; /* Lichtgrijze achtergrond */
        color: #333; /* Donkere tekst */
        margin: 0 auto; /* In het midden van het scherm */
        display: flex;
        flex-direction: column;
        align-items: center; /* Center de inhoud horizontaal */
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2); /* Schaduw toegevoegd */
        border-radius: 10px; /* Ronde hoeken */
        position: relative; /* Voor absolute positionering van kinderen */
        transition: transform 0.3s ease, opacity 0.3s ease; /* Overgang toegevoegd */
        opacity: 1; /* Zichtbaar */
    }

    .shopping-cart.hidden {
        opacity: 0; /* Onzichtbaar */
        transform: scale(0.95); /* Kleiner bij verbergen */
        pointer-events: none; /* Voorkom interactie wanneer verborgen */
    }

    .shopping-cart h2 {
        margin-bottom: 20px; /* Ruimte onder de titel */
        font-family: 'Arial', sans-serif; /* Modern lettertype */
        font-size: 24px; /* Grotere tekst */
        color: #007BFF; /* Blauwe titel */
    }

    .shopping-items {
        list-style-type: none;
        padding: 0;
        width: 100%; /* Volledige breedte */
        display: flex;
        flex-direction: column;
        align-items: center; /* Center de items horizontaal */
    }

    .shopping-items li {
        display: flex;
        justify-content: space-between;
        width: 100%; /* Volledige breedte */
        margin-bottom: 10px;
        font-family: 'Arial', sans-serif; /* Modern lettertype */
        color: #333; /* Donkere tekst */
    }

    .total-price {
        font-family: 'Arial', sans-serif; /* Modern lettertype */
        font-size: 18px; /* Grotere tekst */
        color: #007BFF; /* Blauwe tekst */
        position: absolute; /* Absoluut positioneren */
        bottom: 20px; /* 20px vanaf de onderkant */
        left: 20px; /* 20px vanaf de linkerkant */
    }

    .payment-button {
        background-color: #007BFF; /* Blauwe achtergrond */
        color: #fff; /* Witte tekst */
        padding: 10px 20px;
        border: none;
        border-radius: 5px; /* Ronde hoeken */
        cursor: pointer;
        font-size: 16px;
        transition: background-color 0.3s ease; /* Overgang toegevoegd */
        position: absolute; /* Absoluut positioneren */
        bottom: 20px; /* 20px vanaf de onderkant */
        right: 20px; /* 20px vanaf de rechterkant */
    }

    .payment-button:hover {
        background-color: #0056b3; /* Donkerdere blauwe kleur bij hover */
    }
`;

export class ShoppingCartComponent extends HTMLElement {
    public connectedCallback(): void {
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
                <button id="toggle-cart">Toggle Cart</button>
            `;
            this.addEventListeners();
        }
    }

    private addEventListeners(): void {
        const toggleButton: Element | null | undefined = this.shadowRoot?.querySelector("#toggle-cart");
        const shoppingCart: Element | null | undefined = this.shadowRoot?.querySelector(".shopping-cart");

        if (toggleButton && shoppingCart) {
            toggleButton.addEventListener("click", () => {
                shoppingCart.classList.toggle("hidden");
            });
        }
    }
}

window.customElements.define("shopping-cart", ShoppingCartComponent);
