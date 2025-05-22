import { css, html } from "@web/helpers/webComponents";
import "@web/components/FooterComponent";
import "@web/components/NavigationComponent";
import "@web/components/ProductDetailComponent";

export class ProductDetailPageComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
        `;

        const htmlElement: HTMLElement = html`
        <div class="page-container">
           <webshop-navigation></webshop-navigation>
           <main class="main-content">
           <webshop-product-detail></webshop-product-detail>
           </main>
           <webshop-footer></webshop-footer>
        </div>
        `;

        this.shadowRoot.append(styleElement, htmlElement);
    }
}

window.customElements.define("webshop-page-productdetails", ProductDetailPageComponent);
