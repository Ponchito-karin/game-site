import { CartItem } from "@shared/types";

export class ShoppingCartService {
    private _cartComponentview: HTMLElement;

    public constructor(cartComponentview: HTMLElement) {
        this._cartComponentview = cartComponentview;
    }

    public async hasItemsInCart(): Promise<boolean> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}cart`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Fout bij ophalen cart status:", response.status, response.statusText);
                return false;
            }

            const items: CartItem[] = await response.json() as CartItem[];
            return Array.isArray(items) && items.length > 0;
        }
        catch (error) {
            console.error("Netwerkfout:", error);
            return false;
        }
    }

    public async renderCart(container: HTMLElement): Promise<void> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}cart`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Fout bij het ophalen van winkelwagen:", response.status, response.statusText);
                return;
            }

            const cartItems: CartItem[] = await response.json() as CartItem[];

            if (!Array.isArray(cartItems)) {
                console.error("Verwachte array van items maar kreeg:", cartItems);
                return;
            }

            if (cartItems.length === 0) {
                container.innerHTML = "<p style=\"color: #ECAE20; text-align: center; margin-top: 20px; font-size: 30px;\">Your Shopping cart is empty.</p>";
            }
            else {
                this.fillCartItems(container, cartItems);
            }
            this.updateTotal(cartItems);
        }
        catch (error) {
            console.error("Netwerkfout bij het ophalen van winkelwagen:", error);
        }
    }

    public fillCartItems(container: HTMLElement, cartItems: CartItem[]): void {
        container.innerHTML = "";

        cartItems.forEach(item => {
            const li: HTMLElement = document.createElement("li");
            li.classList.add("cart-list-item"); // Optioneel, kan helpen als je het wil stylen
            li.innerHTML = `
    <div class="cart-item">
        <img src="${item.thumbnail}" alt="${item.title}" class="cart-item-image" width="50" height="50" />
        <div>
            <h3>${item.title}</h3>
            <p>Prijs: €${item.price}</p>
            <button class="remove-button" data-sku="${item.sku}">Verwijder</button>
        </div>
    </div>
`;
            // Voeg event listener toe aan de verwijderknop
            const removeButton: Element = li.querySelector(".remove-button")!;
            removeButton.addEventListener("click", async () => {
                // Verwijder het item uit de winkelwagen
                await this.removeItem(item.sku);
                // Herlaad de winkelwagen na verwijderen
                await this.renderCart(container);
            });

            container.appendChild(li);
        });
    }

    public updateTotal(cartItems: CartItem[]): void {
        const total: number = cartItems.reduce((sum, item) => sum + parseFloat(item.price), 0);
        const totalEl: Element | null | undefined = this._cartComponentview.shadowRoot?.querySelector("#total-price");
        if (totalEl) {
            totalEl.textContent = `€${total.toFixed(2)}`;
        }
    }

    // Verwijder item uit de winkelwagen
    public async removeItem(sku: string): Promise<void> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}cart/delete`, {
                method: "DELETE",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ sku }),
            });

            if (!response.ok) {
                console.error("Verwijderen mislukt:", response.status, response.statusText);
            }
        }
        catch (error) {
            console.error("Netwerkfout bij verwijderen:", error);
        }
    }
}
