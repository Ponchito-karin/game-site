import type { User, OrderDetails } from "@shared/types";

export class EmailService {
    private apiKey: string = "pb4sed2425_puuqaakiixoo63.AuCzsp4Uuv0gIcVY";

    public constructor(_emailComponentView: HTMLElement, apiKey: string) {
        this.apiKey = apiKey;
    }

    /**
     * Sends an order confirmation email to the user.
     * @param user - The user who placed the order.
     * @param order - The order details.
     */
    public async sendOrderConfirmationEmail(user: User, order: OrderDetails): Promise<void> {
        const emailPayload: {
            from: {
                name: string;
                address: string;
            };
            to: {
                name: string;
                address: string;
            }[];
            subject: string;
            html: string;
        } = this.createEmailPayload(user, order);

        try {
            const response: Response = await this.sendEmailRequest(emailPayload);

            if (!response.ok) {
                const error: string = await response.text();
                this.handleError(error);
            }
            else {
                console.log("Orderbevestiging succesvol verzonden naar:", user.email);
            }
        }
        catch (err) {
            console.error("Netwerkfout bij het verzenden van e-mail:", err);
            alert("E-mailverzending is mislukt. Probeer het later opnieuw.");
        }
    }

    /**
     * Creates the email payload including recipient, subject, and content.
     * @param user - The user to whom the email will be sent.
     * @param order - The order details.
     * @returns The email payload object.
     */
    private createEmailPayload(user: User, order: OrderDetails): { from: { name: string; address: string }; to: { name: string; address: string }[]; subject: string; html: string } {
        const htmlContent: string = this.composeEmailContent(user, order);

        return {
            from: {
                name: "Webshop Team",
                address: "you@hbo-ict.cloud",
            },
            to: [
                {
                    name: `${user.firstName} ${user.lastName}`,
                    address: user.email,
                },
            ],
            subject: `Orderbevestiging - Bestelling ${order.sku}`,
            html: htmlContent,
        };
    }

    /**
     * Sends the email request to the backend.
     * @param emailPayload - The email payload to be sent.
     * @returns The response from the email service.
     */
    private async sendEmailRequest(emailPayload: object): Promise<Response> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}email/order-confirmation`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify(emailPayload),
            });
            return response;
        }
        catch (err) {
            console.error("Error sending email:", err);
            throw new Error("E-mailverzending mislukt door netwerkfout.");
        }
    }

    /**
     * Handles errors that occur during email sending.
     * @param errorMessage - The error message to be logged.
     */
    private handleError(errorMessage: string): void {
        console.error("E-mailverzending mislukt:", errorMessage);
        alert("Fout bij verzenden van orderbevestiging per e-mail.");
    }

    /**
     * Composes the HTML content of the order confirmation email.
     * @param user - The user who placed the order.
     * @param order - The order details.
     * @returns The HTML content string.
     */
    private composeEmailContent(user: User, order: OrderDetails): string {
        const productListHtml: string = this.createProductListHtml(order.products);

        return `
            <h1>Bedankt voor je bestelling, ${user.firstName}!</h1>
            <p>Hieronder vind je de details van je bestelling <strong>#${order.sku}</strong>.</p>
            <table style="width:100%; border-collapse: collapse;" border="1" cellpadding="8">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Prijs</th>
                    </tr>
                </thead>
                <tbody>
                    ${productListHtml}
                    <tr>
                        <td style="text-align:right;"><strong>Totaal:</strong></td>
                        <td style="text-align:right;"><strong>€${parseFloat(order.totalAmount).toFixed(2)}</strong></td>
                    </tr>
                </tbody>
            </table>
            <p>Je bestelling wordt binnenkort verwerkt. Dank voor je vertrouwen in onze webshop!</p>
            <p><em>Met vriendelijke groet,<br>Webshop Team</em></p>
        `;
    }

    /**
     * Creates the HTML for the list of products in the order.
     * @param products - The list of products in the order.
     * @returns The HTML string representing the product list.
     */
    private createProductListHtml(products: OrderDetails["products"]): string {
        return products.map(product => `
            <tr>
                <td>${product.title}</td>
                <td style="text-align:right;">€${product.price.toFixed(2)}</td>
            </tr>
        `).join("");
    }
}
