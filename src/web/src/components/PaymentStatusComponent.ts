import { css } from "@web/helpers/webComponents";
import { PaymentStatusHandler } from "@web/services/PaymentStausHandler";

const styles: string = css`
:host {
  display: block;
  margin: 50px auto;
  max-width: 600px;
  background-color: #f3f4f6;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  font-family: 'Segoe UI', sans-serif;
  text-align: center;
  color: #333;
}

h1 {
  font-size: 26px;
  margin-bottom: 20px;
  color: #373E98;
}

.status-message {
  font-size: 20px;
  padding: 20px;
  border-radius: 8px;
  background: #fff;
  margin-top: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.status-open {
  color: #d97706;
}
.status-paid {
  color: #059669;
}
.status-error {
  color: #dc2626;
}
`;

export class PaymentStatusComponent extends HTMLElement {
    private statusHandler!: PaymentStatusHandler;

    public async connectedCallback(): Promise<void> {
        this.statusHandler = new PaymentStatusHandler();
        this.attachShadow({ mode: "open" });
        await this.render();
    }

    private async render(): Promise<void> {
        if (!this.shadowRoot) return;

        this.shadowRoot.innerHTML = `
  <style>${styles}</style>
  <h1>Payment Status</h1>
  <div id="status" class="status-message">⏳ getting status...</div>
`;

        const statusElement: HTMLElement | null = this.shadowRoot.querySelector("#status");
        if (!statusElement) {
            console.error("statusElement niet gevonden");
            return;
        }

        await this.statusHandler.fetchStatus(statusElement);

        setTimeout(() => {
            window.location.href = "/index.html";
        }, 2000);
    }
}

window.customElements.define("payment-status", PaymentStatusComponent);
