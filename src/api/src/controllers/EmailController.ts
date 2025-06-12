import { Request, Response } from "express";
import { EmailService } from "../services/EmailService";
import { Orders, Product, User } from "@shared/types";
import { DatabaseService } from "../services/DatabaseService";

interface EmailRequestBody {
    user: User;
    order: Orders;
}

interface OrderIdRequest {
    orderId: string;
}

export class EmailController {
    private readonly emailService: EmailService;

    public constructor(databaseService: DatabaseService, emailService?: EmailService) {
        this.emailService = emailService ?? new EmailService(databaseService);
    }

    public async getOrderDetails(req: Request, res: Response): Promise<void> {
        try {
            const { user, order } = req.body as Partial<EmailRequestBody>;

            if (!order?.orderId || !user) {
                res.status(400).json({ error: "Invalid/Incomplete order" });
                return;
            }

            const result: true | null = await this.emailService.sendOrderConfirmationEmail(user, order);

            if (result === null) {
                res.status(502).json({ error: "Failed to send order confirmation email" });
                return;
            }

            res.status(200).json({ message: "Order confirmation email sent successfully" });
        }
        catch (error) {
            console.error("Error sending email:", error);
            res.status(500).json({ error: "Failed to send order confirmation email" });
        }
    }

    public async sendEmailByOrderId(req: Request<unknown, unknown, OrderIdRequest>, res: Response): Promise<void> {
        try {
            const { orderId } = req.body;

            const numericOrderId: number = Number(orderId);
            if (!orderId || isNaN(numericOrderId)) {
                res.status(400).json({ error: "Invalid orderId" });
                return;
            }

            const details: {
                user: User;
                products: Product[];
            } | null = await this.emailService.getOrderDetails(numericOrderId);
            if (!details) {
                res.status(404).json({ error: "Order not found" });
                return;
            }
            const order: Orders = {
                orderId: numericOrderId,
                sku: `#${numericOrderId}`,
                orderDate: Date.now(),
                products: details.products,
                totalAmount: details.products.reduce((sum, p) => sum + p.price, 0).toFixed(2),
                customerId: details.user.customerId,
                discountId: 0,
            };

            const result: true | null = await this.emailService.sendOrderConfirmationEmail(details.user, order);

            if (!result) {
                res.status(502).json({ error: "Failed to send email" });
            }
            else {
                res.status(200).json({ message: "Email sent" });
            }
        }
        catch (error) {
            console.error("Error sending email from orderId:", error);
            res.status(500).json({ error: "Internal server error" });
        }
    }
}
