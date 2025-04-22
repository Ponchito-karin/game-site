import { css } from "@web/helpers/webComponents";

const styles: string = css`
    #winkelmand {
        border: 1px solid #ccc;
        padding: 20px;
        width: 300px;
    }
    #winkelmand-items {
        list-style-type: none;
        padding: 0;
    }
    #winkelmand-items li {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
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
                <div id="winkelmand">
                    <h2>Winkelmand</h2>
                    <ul id="winkelmand-items"></ul>
                    <p>Totaal: <span id="totaal-prijs">€0,00</span></p>
                    <button id="afrekenen">Afrekenen</button>
                </div>
            `;
        }
    }
}

customElements.define("shopping-cart", ShoppingCartComponent);
