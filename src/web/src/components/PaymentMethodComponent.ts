import { css } from "@web/helpers/webComponents";
import { baseStyles } from "./OrderOverviewComponent";
import { PaymentMethodService } from "../services/PaymentMethodService";

const paymentStyles: string = css`
  ${baseStyles}

  .payment-methods {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .method-option {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 24px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    cursor: pointer;
    min-width: 120px;
    font-size: 16px;
    font-weight: 500;
    transition: all 0.3s ease;
    border: 2px solid transparent;
    text-align: center;
    user-select: none;
  }

  .method-option:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  }

  .method-option.active {
    border-color: #2ecc71;
    background-color: #eafaf1;
  }

  @media (max-width: 600px) {
    .payment-methods {
      flex-direction: column;
    }

    .method-option {
      width: 100%;
    }
  }
`;

export class PaymentMethodComponent extends HTMLElement {
    private paymentMethodService!: PaymentMethodService;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.paymentMethodService = new PaymentMethodService(this);
        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) return;

        this.shadowRoot.innerHTML = `
    <style>${paymentStyles}</style>
    <h1>Pay Method</h1>
    <div id="paymentContainer" class="payment-methods"></div>
  `;

        const container: HTMLElement = this.shadowRoot.querySelector("#paymentContainer")!;
        this.paymentMethodService.renderPaymentMethods(container);
    }
}

window.customElements.define("payment-method", PaymentMethodComponent);
