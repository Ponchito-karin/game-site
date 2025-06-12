import { Orders, Product, User } from "@shared/types";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection, RowDataPacket } from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

interface OrderDetailRow extends RowDataPacket {
    customerId: number;
    firstName: string;
    lastName: string;
    email: string;
    postcode: string;
    city: string;
    street_name: string;
    street_number: string;
    countryName: string;
    sku: string;
    title: string;
    thumbnail: string;
    images: string | null;
    description_md: string | null;
    description_html: string | null;
    url: string | null;
    authors: string | null;
    tags: string | null;
    price: string;
}

export class EmailService {
    private readonly _databaseService: DatabaseService;
    private readonly apiKey = process.env.EMAIL_API_KEY ?? "";

    public constructor(databaseService: DatabaseService) {
        this._databaseService = databaseService;
    }

    public async getOrderDetails(orderId: number): Promise<{ user: User; products: Product[] } | null> {
        const connection: PoolConnection = await this._databaseService.openConnection();
        try {
            const query: "\n        SELECT \n            c.customerId,\n            c.firstName,\n            c.lastName,\n            c.email,\n            c.postcode,\n            c.city,\n            c.street_name,\n            c.street_number,\n            c.countryName,\n            p.sku,\n            p.title,\n            p.thumbnail,\n            p.images,\n            p.description_md,\n            p.description_html,\n            p.url,\n            p.authors,\n            p.tags,\n            p.price\n        FROM orders o\n        JOIN customer c ON o.customerId = c.customerId\n        JOIN order_items oi ON o.orderId = oi.orderId\n        JOIN product p ON oi.product_sku = p.sku\n        WHERE o.orderId = ?\n        " = `
        SELECT 
            c.customerId,
            c.firstName,
            c.lastName,
            c.email,
            c.postcode,
            c.city,
            c.street_name,
            c.street_number,
            c.countryName,
            p.sku,
            p.title,
            p.thumbnail,
            p.images,
            p.description_md,
            p.description_html,
            p.url,
            p.authors,
            p.tags,
            p.price
        FROM orders o
        JOIN customer c ON o.customerId = c.customerId
        JOIN order_items oi ON o.orderId = oi.orderId
        JOIN product p ON oi.product_sku = p.sku
        WHERE o.orderId = ?
        `;

            const [rows] = await connection.query<OrderDetailRow[]>(query, [orderId]);

            if (rows.length === 0) return null;

            const user: User = {
                customerId: rows[0].customerId,
                firstName: rows[0].firstName,
                lastName: rows[0].lastName,
                email: rows[0].email,
                postcode: rows[0].postcode,
                city: rows[0].city,
                street_name: rows[0].street_name,
                street_number: rows[0].street_number,
                countryName: rows[0].countryName,
            };

            const products: Product[] = rows.map(row => ({
                sku: row.sku,
                title: row.title,
                thumbnail: row.thumbnail,
                images: row.images ? JSON.parse(row.images) as string[] : [],
                description_md: row.description_md ?? "",
                description_html: row.description_html ?? "",
                url: row.url ?? "",
                authors: row.authors ? JSON.parse(row.authors) as string[] : [],
                tags: row.tags ? JSON.parse(row.tags) as string[] : [],
                price: parseFloat(row.price),
            }));

            return { user, products };
        }
        catch (error) {
            console.error("Failed to get order details:", error);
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
    <tr>
        <td style="vertical-align:top;">
            <img src="${p.thumbnail}" alt="${p.title} thumbnail" style="max-width: 100px; height: auto; margin-right: 10px; float: left;">
            <div>
                <strong>${p.title}</strong><br>
                <div style="font-size: 0.9em; color: #555; margin-top: 4px;">
                    ${p.description_html || "No description available."}
                </div>
            </div>
        </td>
        <td style="text-align:right; vertical-align:top;">€${Number(p.price).toFixed(2)}</td>
    </tr>
        `).join("");

        const formattedDate: string = new Date(order.orderDate).toLocaleDateString("nl-NL", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

        return `
         <div style="text-align: center; margin-bottom: 24px;">
        <img src="https://lucastars.hbo-ict.cloud/assets/logo.png" alt="LucaStars Logo" style="max-height: 150px;">
        </div>
        <h1>Thank you for your order, ${user.firstName}!</h1>
        <p>Your order with order number <strong>#${order.sku}</strong> has been successfully placed on <strong>${formattedDate}</strong>.</p>

        <h2 style="border-bottom: 2px solid #004aad; width: 50%; padding-bottom: 6px; color: #004aad;">Invoice details</h2>
        <table role="presentation" cellspacing="0" cellpadding="6" style="width: 50%; border: 1px solid #ddd; border-radius: 6px; background-color: #f9f9f9; font-family: Arial, sans-serif; font-size: 14px; color: #333;">
            <tbody>
                <tr>
                    <td style="font-weight: bold; width: 140px;">Full Name:</td>
                    <td>${user.firstName} ${user.lastName}</td>
                </tr>
                <tr style="background-color: #fff;">
                    <td style="font-weight: bold;">Street:</td>
                    <td>${user.street_name} ${user.street_number}</td>
                </tr>
                <tr>
                    <td style="font-weight: bold;">City & PC:</td>
                    <td>${user.city}, ${user.postcode}</td>
                </tr>
                <tr style="background-color: #fff;">
                    <td style="font-weight: bold;">Country:</td>
                    <td>${user.countryName}</td>
                </tr>
                <tr>
                    <td style="font-weight: bold;">E-mail address:</td>
                    <td>${user.email}</td>
                </tr>
            </tbody>
        </table>

        <h2>Order overview</h2>
                <tr>
                    <th>Product</th>
                    <th style="text-align:right;">Price</th>
                </tr>
            <tbody>
                ${productRows}
                <tr>
                    <td style="text-align:right;"><strong>Total:</strong></td>
                    <td style="text-align:right;"><strong>€${parseFloat(order.totalAmount).toFixed(2)}</strong></td>
                </tr>
            </tbody>
        <p>If you have any questions about your order, please feel free to contact our customer service.</p>
        <p>Kind regards,<br><strong>LucaStars Team</strong></p>

        <p style="margin-top: 32px; font-size: 14px;">
            <a href="https://puuqaakiixoo63-pb4sed2425.hbo-ict.cloud/index.html" target="_blank" style="color: #1a73e8; text-decoration: none;">
                lucastar.com
            </a>
        </p>
    `;
    }
}
