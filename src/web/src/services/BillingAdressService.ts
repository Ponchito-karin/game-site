import { User } from "@shared/types";

export class BillingAddressService {
    private _view: HTMLElement;

    public constructor(view: HTMLElement) {
        this._view = view;
        console.log("Billing address service initialized for", this._view);
    }

    public async renderBillingAddress(container: HTMLElement): Promise<void> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}user`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Fout bij het ophalen van gebruikersgegevens:", response.statusText);
                return;
            }

            const responseData: { user: User } = await response.json() as { user: User };
            const user: User = responseData.user;

            container.innerHTML = "";

            const addressElement: HTMLDivElement = document.createElement("div");
            addressElement.className = "order-item";
            addressElement.innerHTML = `
                <div>
                    <p><strong>Name:</strong> ${user.firstName} ${user.lastName}</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Country:</strong> ${user.countryName}</p>
                </div>
            `;

            container.appendChild(addressElement);
        }
        catch (error) {
            console.error("Netwerkfout bij het ophalen van gebruikersgegevens:", error);
        }
    }
}
