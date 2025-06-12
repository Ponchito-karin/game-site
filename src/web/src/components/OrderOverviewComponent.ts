import { css, html } from "@web/helpers/webComponents";
import { PaymentHandlerService } from "@web/services/PaymentHandlerService";
import { OrderOverviewService } from "@web/services/OrderOverviewService";
import { User, Product } from "@shared/types";

export const baseStyles: string = css`
  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    padding: 16px 24px;
    background: linear-gradient(to right, #5a63c8,rgb(159, 169, 237));
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(55, 62, 152, 0.15); /* subtiele blauwe schaduw */
    margin-bottom: 24px;
    color: #373E98; /* hoofd tekst blauw */
    transition: background-color 0.3s ease, box-shadow 0.3s ease;
  }

  h1 {
    margin: 0 0 16px 0;
    font-size: 22px;
    color: #ECAE20;
    font-weight: 700;
    text-transform: uppercase;
  }

  p, span {
    color: #373E98cc; /* blauwe tekst met wat transparantie */
  }

  .highlight {
    color: #ECAE20; /* gele accent kleur */
    font-weight: 600;
  }

  .order-item, .method-option {
    background-color: #fff9e6; /* lichte gele achtergrond */
    border-radius: 12px;
    box-shadow: 0 4px 10px rgba(55, 62, 152, 0.12);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }

  .order-item:hover, .method-option:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(55, 62, 152, 0.25);
  }

  button, .btn {
    background-color: #ECAE20;
    border: none;
    color: white;
    padding: 10px 18px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 700;
    transition: background-color 0.3s ease;
  }

  button:hover, .btn:hover {
    background-color: #cf9c1b; /* donkerder geel bij hover */
  }
`;
const orderStyles: string = css`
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
    min-width: 160px;
    background-color: #ffffff;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    padding: 16px;
    box-sizing: border-box;
    flex-shrink: 0;
    text-align: center;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    cursor: default;
    user-select: none;
  }

  .order-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }

  .order-item img {
    width: 100px;
    height: 100px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 10px;
  }

  .order-item strong {
    font-size: 16px;
    display: block;
    margin-bottom: 4px;
    color: #2c3e50;
  }

  .order-item span {
    align-self: flex-start;
    margin-top: 4px;
    font-size: 14px;
    font-weight: 600;
    color: #2c3e50;
  }

  .total-price {
    align-self: flex-start;
    margin-top: 12px;
    font-size: 20px;
    font-weight: 600;
    color: #ECAE20;
  }
     .button-container {
                    margin-top: 14px;
                    display: flex;
                    justify-content: center;
                }

                #payButton {
                    background-color: #f5a623;
                    color: white;
                    padding: 14px 30px;
                    border: none;
                    border-radius: 10px;
                    font-weight: bold;
                    cursor: pointer;
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
                    transition: background-color 0.3s ease;
                }

                #payButton:hover {
                    background-color: #e2941f;
                }
`;

export class OrderOverviewComponent extends HTMLElement {
    private orderService!: OrderOverviewService;
    private paymentHandler = new PaymentHandlerService();

    public async connectedCallback(): Promise<void> {
        this.attachShadow({ mode: "open" });
        this.orderService = new OrderOverviewService(this.shadowRoot);
        await this.render();
    }

    public async render(): Promise<void> {
        if (!this.shadowRoot) return;

        const element: HTMLElement = html`
      <div class="order-overview">
        <style>${orderStyles}</style>
        <h1>Products</h1>
        <div id="orderContainer" class="order-items"></div>
        <p class="total-price" id="total-orderprice">Totaal: €0,00</p>
        <div class="button-container">
          <button id="payButton">Payment</button>
        </div>
      </div>
    `;

        this.shadowRoot.innerHTML = "";
        this.shadowRoot.appendChild(element);

        const container: HTMLElement = this.shadowRoot.querySelector("#orderContainer")!;
        await this.orderService.renderOrder(container);

        const payButton: Element = this.shadowRoot.querySelector("#payButton")!;
        payButton.addEventListener("click", () => this.onPayButtonClicked());
    }

    private async onPayButtonClicked(): Promise<void> {
        try {
            const user: User = await this.fetchUser();
            const products: Product[] = await this.fetchCart();

            const paymentUrl: string | null = await this.paymentHandler.handlePayment(user, products);
            if (paymentUrl) {
                window.location.href = paymentUrl;
            }
            else {
                alert("Betaling starten mislukt.");
            }
        }
        catch (error) {
            console.error("Checkout error:", error);
        }
    }

    private async fetchUser(): Promise<User> {
        const response: Response = await fetch(`${VITE_API_URL}user`, {
            credentials: "include",
        });

        const text: string = await response.text();

        if (!response.ok) {
            throw new Error("Kon gebruiker niet ophalen.");
        }

        try {
            return JSON.parse(text) as User;
        }
        catch (e) {
            console.error("JSON parse error in fetchUser:", e);
            throw e;
        }
    }

    private async fetchCart(): Promise<Product[]> {
        const response: Response = await fetch(`${VITE_API_URL}cart`, {
            credentials: "include",
        });

        const text: string = await response.text();
        console.log("Response text:", text);

        if (!response.ok) {
            throw new Error("Kon winkelmandje niet ophalen.");
        }

        try {
            return JSON.parse(text) as Product[];
        }
        catch (e) {
            console.error("JSON parse error:", e);
            throw e;
        }
    }
}

window.customElements.define("order-overview", OrderOverviewComponent);
