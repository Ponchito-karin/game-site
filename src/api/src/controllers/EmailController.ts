import { Request, Response } from "express";
import { EmailService } from "../services/EmailService";
import { Orders, User } from "@shared/types";
import { DatabaseService } from "../services/DatabaseService";

interface EmailRequestBody {
    user: User;
    order: Orders;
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
}
