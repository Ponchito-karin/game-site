import { css, html } from "@web/helpers/webComponents";
import { baseStyles } from "./OrderOverviewComponent";
import { BillingAddressService } from "../services/BillingAdressService";

const billingStyles: string = css`
  ${baseStyles}

  .order-items {
    display: flex;
    flex-direction: row;
    overflow-x: auto;
    gap: 16px;
    padding-bottom: 8px;
    scrollbar-width: thin;
    scrollbar-color: #c1c1c1 transparent;
  }

  .order-items::-webkit-scrollbar {
    height: 6px;
  }

  .order-items::-webkit-scrollbar-track {
    background: transparent;
  }

  .order-items::-webkit-scrollbar-thumb {
    background-color: #c1c1c1;
    border-radius: 10px;
    transition: background-color 0.3s ease;
  }

  .order-items::-webkit-scrollbar-thumb:hover {
    background-color: #a0a0a0;
  }

  .order-item {
    min-width: 180px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    padding: 16px;
    flex-shrink: 0;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    cursor: default;
    user-select: none;
  }

  .order-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  }

  .order-item p {
    margin: 6px 0;
    font-size: 15px;
    color: #2c3e50;
    line-height: 1.4;
    font-weight: 450;
  }

  .order-item strong {
    font-weight: 600;
    color: #2c3e50;
    display: block;
    margin-bottom: 6px;
  }
`;

export class BillingAdressOverview extends HTMLElement {
    private billingAddressService!: BillingAddressService;

    public async connectedCallback(): Promise<void> {
        this.attachShadow({ mode: "open" });
        this.billingAddressService = new BillingAddressService(this);
        await this.render();
    }

    private async render(): Promise <void> {
        if (!this.shadowRoot) return;

        const element: HTMLElement = html`
      <div class="order-overview">
        <style>${billingStyles}</style>
        <h1>Billing Address</h1>
        <div id="Container" class="order-items"></div>
      </div>
    `;

        this.shadowRoot.innerHTML = "";
        this.shadowRoot.appendChild(element);

        const container: HTMLElement = this.shadowRoot.querySelector("#Container")!;
        await this.billingAddressService.renderBillingAddress(container);
    }
}

window.customElements.define("adress-overview", BillingAdressOverview);
