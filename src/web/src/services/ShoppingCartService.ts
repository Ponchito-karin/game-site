import { CartItem } from "@shared/types";

export class ShoppingCartService {
    private _cartComponentview: HTMLElement;

    // De webcomponent (container) wordt hier doorgegeven
    public constructor(cartComponentview: HTMLElement) {
        this._cartComponentview = cartComponentview;
    }

    // Haal de winkelwagenitems op van de server en render ze in de webcomponent
    public async renderCart(container: HTMLElement): Promise<void> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}cart`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Fout bij het ophalen van winkelwagen:", response.status, response.statusText);
                return;
            }

            // Haal de items op
            const cartItems: CartItem[] = await response.json() as CartItem[];
            console.log(cartItems); // Log de cartItems

            // Render de items in de container
            this.fillCartItems(container, cartItems);

            // Bereken de totaalprijs en werk dit bij
            this.updateTotal(cartItems);
        }
        catch (error) {
            console.error("Netwerkfout bij het ophalen van winkelwagen:", error);
        }
    }

    // Vul de items in de container
    private fillCartItems(container: HTMLElement, cartItems: CartItem[]): void {
        // Maak de container leeg voordat we nieuwe items renderen
        container.innerHTML = "";

        cartItems.forEach(item => {
            const li: HTMLElement = document.createElement("li");
            li.innerHTML = `
                <div class="cart-item">
                    <img src="${item.images[0]}" alt="${item.title}" class="cart-item-image" width="50" height="50" />
                    <div>
                        <h3>${item.title}</h3>
                        <p>Prijs: €${item.price}</p>
                        <p>SKU: ${item.sku}</p>
                    </div>
                </div>
            `;
            container.appendChild(li);
        });
    }

    // Werk de totaalprijs bij
    private updateTotal(cartItems: CartItem[]): void {
        const total: number = cartItems.reduce((sum, item) => sum + parseFloat(item.price), 0);
        const totalEl: Element | null | undefined = this._cartComponentview.shadowRoot?.querySelector("#total-price");
        if (totalEl) {
            totalEl.textContent = `€${total.toFixed(2)}`;
        }
    }
}
