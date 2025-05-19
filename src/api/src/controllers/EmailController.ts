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
            const orderDetails: Orders = req.body as Orders;

            if (!orderDetails.orderId) {
                res.status(400).json({ error: "Invalid/Incomplete order " });
                return;
            }
            const getOrder: User | null = await this.emailService.getOrderDetails(orderDetails);

            if (getOrder) {
                res.status(200).json({ message: "Order confirmation email sent successfully" });
            }
            else {
                res.status(502).json({ error: "Failed to send order confirmation email" });
            }
        }
        catch (error) {
            console.error("Error sending email:", error);
            res.status(500).json({ error: "Failed to send order confirmation email" });
        }
    }
}
