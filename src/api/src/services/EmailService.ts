import { OrderDetails, User } from "@shared/types";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection } from "mysql2/promise";

/**
 * Service to handle email-related logic, such as sending order confirmation emails.
 */
export class EmailService {
    private _databaseService: DatabaseService;

    public constructor(databaseService: DatabaseService) {
        this._databaseService = databaseService;
    }

    /**
     * Sends an order confirmation email to the customer.
     * @param orderId - The order ID.
     * @param orderDetails - Detailed information about the order.
     * @returns A boolean indicating whether the email was sent successfully.
     */
    public async sendOrderConfirmationEmail(orderDetails: OrderDetails): Promise<boolean> {
        const connection: PoolConnection = await this._databaseService.openConnection();
        try {
            const user: User = await this.getUserFromOrder(email, connection);

            if (!user) {
                console.error(`User not found for orderId: ${orderId}`);
                return false;
            }

            const emailContent: string = this.composeEmailContent(user, orderDetails);

            const emailSent: boolean = await this.sendEmail({
                to: user.email,
                subject: `Order Confirmation - ${orderId}`,
                html: emailContent,
            });

            return emailSent;
        }
        catch (error) {
            console.error("[EmailService] Error sending order confirmation email:", error);
            return false;
        }
        finally {
            connection.release();
        }
    }

    /**
     * Sends the email via an external email service.
     * @param emailDetails - The email details (recipient, subject, content).
     * @returns Whether the email was successfully sent.
     */
    private async sendEmail(emailDetails: { to: string; subject: string; html: string }): Promise<boolean> {
        // Use a third-party email service like SendGrid, Amazon SES, or any custom SMTP server
        // For example: SendGrid's API to send the email
        try {
            // Example: SendGrid (replace with actual implementation)
            const response: Response = await fetch("https://api.hbo-ict.cloud/mail", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer pb4sed2425_puuqaakiixoo63.AuCzsp4Uuv0gIcVY",
                },
                body: JSON.stringify({
                    personalizations: [{ to: [{ email: emailDetails.to }] }],
                    from: { email: "you@yourdomain.com" },
                    subject: emailDetails.subject,
                    content: [{ type: "text/html", value: emailDetails.html }],
                }),
            });

            return response.ok;
        }
        catch (error) {
            console.error("Error sending email:", error);
            return false;
        }
    }

    /**
     * Retrieves the user from the order information.
     * @param orderId - The order ID to fetch the user.
     * @param connection - The database connection object.
     * @returns The user associated with the order.
     */
    private async getUserFromOrder(orderId: string, connection: PoolConnection): Promise<{ firstName: string; lastName: string; email: string } | null> {
        try {
            const query: string = `
                SELECT c.firstName, c.lastName, c.email
                FROM orders o
                JOIN customer c ON o.customerId = c.customerId
                WHERE o.orderId = ?
            `;
            const [results] = await this._databaseService.query(connection, query, [orderId]);

            if (results.length === 0) {
                console.error(`No user found for orderId: ${orderId}`);
                return null;
            }

            return results[0];
        }
        catch (error) {
            console.error("[EmailService] Error fetching user data:", error);
            return null;
        }
    }

    /**
     * Composes the email content for the order confirmation.
     * @param user - The user details (name, email).
     * @param orderDetails - The order details.
     * @returns The HTML content of the email.
     */
    private composeEmailContent(user: { firstName: string; lastName: string }, orderDetails: OrderDetails): string {
        const productListHtml: string = orderDetails.products.map(product => `
            <tr>
                <td>${product.title}</td>
                <td style="text-align:right;">€${product.price.toFixed(2)}</td>
            </tr>
        `).join("");

        return `
            <h1>Thank you for your order, ${user.firstName}!</h1>
            <p>Below are the details of your order <strong>#${orderDetails.sku}</strong>.</p>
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
                        <td style="text-align:right;"><strong>€${parseFloat(orderDetails.totalAmount).toFixed(2)}</strong></td>
                    </tr>
                </tbody>
            </table>
            <p>Your order is being processed. Thank you for shopping with us!</p>
            <p><em>Best regards,<br>Webshop Team</em></p>
        `;
    }
}
