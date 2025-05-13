import { html, css } from "@web/helpers/webComponents";
import "@web/components/NavigationComponent";
import "@web/components/ProductComponent";
import "@web/components/FooterComponent";

export class ProductPageComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        /**
         * Style for products on page
         */
        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
            .page-container {
                display: flex;
                flex-direction: column;
                min-height: 100vh;
            }
            .main-content {
                flex-grow: 1;
                padding: 0 2rem 2rem 2rem;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 2rem;
            }
             @media (max-width: 768px) {
                 .main-content {
                     padding: 0 1rem 1rem 1rem;
                     gap: 1.5rem;
                 }
             }
        `;

        const htmlElement: HTMLElement = html`
        <div class="page-container">
           <webshop-navigation></webshop-navigation>
           <main class="main-content">
               <webshop-product></webshop-product>
           </main>
           <webshop-footer></webshop-footer>
        </div>
        `;

        /**
         * append style en html elements
         */
        this.shadowRoot.append(styleElement, htmlElement);
    }
}

window.customElements.define("webshop-page-product", ProductPageComponent);
