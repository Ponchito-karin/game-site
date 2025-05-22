import { Orders, User } from "@shared/types";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection, RowDataPacket } from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export class EmailService {
    private readonly _databaseService: DatabaseService;
    private readonly apiKey = process.env.EMAIL_API_KEY ?? "";

    public constructor(databaseService: DatabaseService) {
        this._databaseService = databaseService;
    }

    public async getOrderDetails(order: Orders): Promise<User | null> {
        const connection: PoolConnection = await this._databaseService.openConnection();
        try {
            const query: "\n                SELECT c.firstName, c.lastName, c.email, postcode, city, street_name, street_number, countryName\n                FROM orders o\n                JOIN customer c ON o.customerId = c.customerId\n                WHERE o.orderId = ?\n            " =
 `
                SELECT c.firstName, c.lastName, c.email, postcode, city, street_name, street_number, countryName
                FROM orders o
                JOIN customer c ON o.customerId = c.customerId
                WHERE o.orderId = ?
            `;
            const [rows] = await connection.query<RowDataPacket[]>(query, [order.orderId]);
            if (rows.length > 0) {
                return rows[0] as User;
            }
            return null;
        }
        finally {
            connection.release();
        }
    }

    public async sendOrderConfirmationEmail(user: User, order: Orders): Promise<true | null> {
        console.log(`[EmailService] Attempting to send email to: ${user.email} for order ${order.sku}`);

        const payload: {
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
        } = {
            from: { name: "LucaStars Team", address: "lucastar@hbo-ict.cloud" },
            to: [{ name: `${user.firstName} ${user.lastName}`, address: user.email }],
            subject: `Order Confirmation - Order ${order.sku}`,
            html: this.composeEmailContent(user, order),
        };

        try {
            const response: Response = await fetch("https://api.hbo-ict.cloud/mail", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify(payload),
            });

            const responseText: string = await response.text();
            console.log("[EmailService] Mail API response:", response.status, responseText);

            return response.ok ? true : null;
        }
        catch (error) {
            console.error("[EmailService] Email sending error:", error);
            return null;
        }
    }

    private composeEmailContent(user: User, order: Orders): string {
        const productRows: string = order.products.map(p => `
            <tr><td>${p.title}</td><td style="text-align:right;">€${Number(p.price).toFixed(2)}</td></tr>
        `).join("");

        return `
            <h1>Thank you, ${user.firstName}!</h1>
            <p>Your order <strong>#${order.sku}</strong> has been placed.</p>
            <table border="1" cellpadding="8" style="width:100%; border-collapse:collapse;">
                <thead><tr><th>Product</th><th>Price</th></tr></thead>
                <tbody>${productRows}
                    <tr><td style="text-align:right;"><strong>Total:</strong></td>
                        <td style="text-align:right;"><strong>€${parseFloat(order.totalAmount).toFixed(2)}</strong></td>
                    </tr>
                </tbody>
            </table>
            <p>Thank you for shopping with LucaStars.</p>
        `;
    }
}
