import { Request, Response } from "express";
import { EmailService } from "../services/EmailService";
import { OrderDetails } from "@shared/types";
import { DatabaseService } from "../services/DatabaseService";

export class EmailController {
    private emailService: EmailService;

    public constructor(databaseService: DatabaseService) {
        this.emailService = new EmailService(databaseService); // Pass the database service to the EmailService
    }

    // Method to handle sending order confirmation emails
    public async sendOrderConfirmationEmail(req: Request, res: Response): Promise<void> {
        try {
            const orderDetails: OrderDetails = req.body;

            if (!orderDetails) {
                res.status(400).json({ error: "Order ID and order details are required" });
                return;
            }

            const emailSent: boolean =
 await this.emailService.sendOrderConfirmationEmail(orderDetails);

            if (emailSent) {
                res.status(200).json({ message: "Order confirmation email sent successfully" });
            }
            else {
                res.status(500).json({ error: "Failed to send order confirmation email" });
            }
        }
        catch (error) {
            console.error("Error sending email:", error);
            res.status(500).json({ error: "Failed to send order confirmation email" });
        }
    }
}
