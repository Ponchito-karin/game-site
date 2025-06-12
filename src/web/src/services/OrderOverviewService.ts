import { CartItem } from "@shared/types";

export class OrderOverviewService {
    private _view: ShadowRoot | null;

    public constructor(view: ShadowRoot | null) {
        this._view = view;
    }

    public async renderOrder(container: HTMLElement): Promise<void> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}cart`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Fout bij het ophalen van orderitems:", response.status, response.statusText);
                return;
            }

            const cartItems: CartItem[] = await response.json() as CartItem[];

            if (!Array.isArray(cartItems)) {
                console.error("Verwachte array van orderitems maar kreeg:", cartItems);
                return;
            }

            this.fillOrderItems(container, cartItems);
            this.updateTotal(cartItems);
        }
        catch (error) {
            console.error("Netwerkfout bij het ophalen van orderitems:", error);
        }
    }

    private fillOrderItems(container: HTMLElement, cartItems: CartItem[]): void {
        container.innerHTML = "";

        cartItems.forEach(item => {
            const div: HTMLElement = document.createElement("div");
            div.className = "order-item";
            div.innerHTML = `
                <div class="order-item-details">
                    <img src="${item.thumbnail}" class="cart-item-image" width="100" height="100" />
                    <strong>${item.title}</strong><br />
                    <span>price: €${item.price}</span>
                </div>
            `;
            container.appendChild(div);
        });
    }

    private updateTotal(cartItems: CartItem[]): void {
        const total: number = cartItems.reduce((sum, item) => sum + parseFloat(item.price), 0);

        if (this._view) {
            const totalEl: Element | null = this._view.querySelector("#total-orderprice");
            if (totalEl) {
                totalEl.textContent = `Total price: €${total.toFixed(2)}`;
            }
        }
    }
}
