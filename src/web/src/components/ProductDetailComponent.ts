import { css, html } from "@web/helpers/webComponents";
import { ProductDetailService } from "@web/services/ProductDetailService";

const styles: string = css`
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
            <h1>Hallo werkt dit?</h1>
            <div id="detailContainer">
                <!-- Detail van game worden hier weergeven -->
            </div>
            <div id="error" class="error"></div>
        </div>
        `;

        this.shadowRoot.append(element);

        const detailContainer: HTMLElement = this.shadowRoot.querySelector("#detailContainer")!;
        const errorMessage: HTMLElement = this.shadowRoot.querySelector("#error")!;
        new ProductDetailService(detailContainer, errorMessage);
    }
}

window.customElements.define("webshop-product-detail", ProductDetailComponent);
