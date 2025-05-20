import { Request, Response } from "express";
import { EmailService } from "../services/EmailService";
import { Orders, User } from "@shared/types";
import { DatabaseService } from "../services/DatabaseService";

export class EmailController {
    private readonly emailService: EmailService;

    public constructor(databaseService: DatabaseService, emailService?: EmailService) {
        this.emailService = emailService ?? new EmailService(databaseService);
    }

    // Method to handle sending order confirmation emails
    public async getOrderDetails(req: Request, res: Response): Promise<void> {
        try {
            const { user, order } = req.body as { user?: User; order?: Orders };

            if (!user || !order || !order.orderId) {
                res.status(400).json({ error: "Invalid/Incomplete order " });
                return;
            }

            await this.emailService.sendOrderConfirmationEmail(user, order);
            res.status(200).json({ message: "Order confirmation email sent successfully" });
        }
        catch (error) {
            console.error("[EmailController] Email sending failed:", error);
            res.status(500).json({ error: "Failed to send order confirmation email" });
        }
    }
}
