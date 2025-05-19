import type { User, Orders, Product } from "@shared/types";

export class EmailService {
    private apiKey: string = "pb4sed2425_puuqaakiixoo63.AuCzsp4Uuv0gIcVY";

    public constructor(_emailComponentView: HTMLElement | null, apiKey: string) {
        this.apiKey = apiKey;
    }

    /**
     * Sends an order confirmation email to the customer.
     * @param user - The customer who placed the order.
     * @param order - The order details.
     */
    public async sendOrderConfirmationEmail(user: User, order: Orders): Promise<void> {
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
        } =
 this.createEmailPayload(user, order);

        try {
            const response: Response = await this.sendEmailRequest(emailPayload);

            if (!response.ok) {
                const error: string = await response.text();
                this.handleError(error);
            }
            else {
                console.log("Order confirmation successfully sent to:", user.email);
            }
        }
        catch (err) {
            console.error(" Network error while sending email:", err);
            alert("Email sending failed. Please try again later.");
        }
    }

    /**
     * Constructs the email payload including sender, recipient, subject, and HTML content.
     */
    private createEmailPayload(user: User, order: Orders): {
        from: { name: string; address: string };
        to: { name: string; address: string }[];
        subject: string;
        html: string;
    } {
        const htmlContent: string = this.composeEmailContent(user, order);

        return {
            from: {
                name: "LucaStars Team",
                address: "you@hbo-ict.cloud",
            },
            to: [
                {
                    name: `${user.firstName} ${user.lastName}`,
                    address: user.email,
                },
            ],
            subject: `Order Confirmation - Order ${order.sku}`,
            html: htmlContent,
        };
    }

    /**
     * Sends the constructed email via HTTP POST request.
     */
    private async sendEmailRequest(emailPayload: object): Promise<Response> {
        try {
            const response: Response = await fetch("https://api.hbo-ict.cloud/mail", {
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
            console.error("Failed to call email endpoint:", err);
            throw new Error("Email sending failed due to a network error.");
        }
    }

    /**
     * Logs and alerts an error message if sending fails.
     */
    private handleError(errorMessage: string): void {
        console.error("Email sending failed:", errorMessage);
        alert("An error occurred while sending the order confirmation email.");
    }

    /**
     * Generates the full HTML content for the confirmation email.
     */
    private composeEmailContent(user: User, order: Orders): string {
        const productListHtml: string = this.createProductListHtml(order.products);

        return `
            <h1>Thank you for your order, ${user.firstName}!</h1>
            <p>Here are the details for your order <strong>#${order.sku}</strong>.</p>
            <table style="width:100%; border-collapse: collapse;" border="1" cellpadding="8">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                    </tr>
                </thead>
                <tbody>
                    ${productListHtml}
                    <tr>
                        <td style="text-align:right;"><strong>Total:</strong></td>
                        <td style="text-align:right;"><strong>€${parseFloat(order.totalAmount).toFixed(2)}</strong></td>
                    </tr>
                </tbody>
            </table>
            <p>Your order is being processed. Thank you for shopping with us!</p>
            <p><em>Kind regards,<br>The LucaStars Team</em></p>
        `;
    }

    /**
     * Creates the HTML rows for each product in the order.
     */
    private createProductListHtml(products: Product[]): string {
        return products.map(product => `
            <tr>
                <td>${product.title}</td>
                <td style="text-align:right;">€${Number(product.price).toFixed(2)}</td>
            </tr>
        `).join("");
    }
}
