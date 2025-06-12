import "@web/components/OrderOverviewComponent";
import "@web/components/BillingAdressOverview";
import "@web/components/PaymentMethodComponent";
import "@web/components/NavigationComponent";

import { html } from "@web/helpers/webComponents";

class OrderPageComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const element: HTMLElement = html`
            <div>
             <webshop-navigation></webshop-navigation>
              <div>
                   <payment-method></"payment-method>
                </div>
              <div>
                   <adress-overview></adress-overview>
                </div>

                <div>
                   <order-overview></order-overview>
                </div>

            </div>

        `;

        this.shadowRoot.firstChild?.remove();
        this.shadowRoot.append(element);
    }
}

window.customElements.define("order-page", OrderPageComponent);
