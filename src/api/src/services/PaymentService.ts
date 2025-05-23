import { PoolConnection, ResultSetHeader } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { User, Product } from "@shared/types";
import dotenv from "dotenv";

dotenv.config();

interface PaymentDetails {
    currency: string;
    value: number;
    description: string;
    redirectUrl: string;
}

export class PaymentService {
    private dbService = new DatabaseService();
    private apiKey: string = process.env.PAYMENT_API_KEY || "";

    public async processPayment(
        user: User,
        products: Product[],
        paymentDetails: PaymentDetails
    ): Promise<string> {
        if (products.length < 1) {
            throw new Error("Er moet minstens één product in de bestelling zitten.");
        }

        // Controleer op dubbele producten (zelfde SKU)
        const seen: Set<unknown> = new Set();
        for (const p of products) {
            if (seen.has(p.sku)) {
                throw new Error("Je mag slechts één keer hetzelfde product per bestelling kiezen.");
            }
            seen.add(p.sku);
        }

        const totalAmount: number = products.reduce((sum, product) => {
            const price: number = typeof product.price === "string" ? parseFloat(product.price) : product.price;
            return sum + price;
        }, 0);

        let redirectUrl: string = paymentDetails.redirectUrl;
        let connection: PoolConnection | undefined;

        try {
            connection = await this.dbService.openConnection();
            await connection.beginTransaction();

            // Stap 1: Voeg bestelling toe aan orders
            const [orderResult] = await connection.query(
                "INSERT INTO orders (customerId, orderDate, totalAmount) VALUES (?, CURDATE(), ?)",
                [user.customerId, totalAmount]
            ) as [ResultSetHeader, unknown];

            const orderId: number = orderResult.insertId;
            redirectUrl += `?orderId=${orderId}`;

            // Stap 2: Voeg elk product toe aan order_items
            for (const product of products) {
                const price: number = typeof product.price === "string" ? parseFloat(product.price) : product.price;
                await connection.query(
                    "INSERT INTO order_items (orderId, product_sku, price) VALUES (?, ?, ?)",
                    [orderId, product.sku, price]
                );
            }

            // Stap 3: Verwerk betaling via PSP
            const response: Response = await fetch("https://psp.api.lucastars.hbo-ict.cloud/payments", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    currency: paymentDetails.currency,
                    value: totalAmount,
                    description: paymentDetails.description,
                    redirectUrl,
                }),
            });

            const responseBody: string = await response.text();
            if (!response.ok) {
                throw new Error(`PSP betaling mislukt: status ${response.status}`);
            }

            const data: { transactionId: string } = JSON.parse(responseBody) as { transactionId: string };

            // Stap 4: Sla transactionId op
            await connection.query(
                "UPDATE orders SET transactionId = ? WHERE orderId = ?",
                [data.transactionId, orderId]
            );

            await connection.commit();

            return `https://psp.api.lucastars.hbo-ict.cloud/checkout/${data.transactionId}`;
        }
        catch (error: unknown) {
            if (connection) await connection.rollback();
            console.error("PaymentService.processPayment error:", error);
            throw error;
        }
        finally {
            if (connection) connection.release();
        }
    }
}
