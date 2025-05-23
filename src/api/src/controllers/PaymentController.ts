import { Request, Response } from "express";
import { PaymentService } from "@api/services/PaymentService";
import { User, Product } from "@shared/types";

interface PaymentRequestBody {
    user: User;
    products: Product[];
    currency: string;
    value: number;
    description: string;
    redirectUrl: string;
}

export class PaymentController {
    private paymentService = new PaymentService();

    public async handlePayment(req: Request<unknown, unknown, PaymentRequestBody>, res: Response): Promise<void> {
        const { user, products, currency, value, description, redirectUrl } = req.body;

        if (!currency || !value || !description || !redirectUrl) {
            res.status(400).json({ error: "Ongeldige gegevens" });
            return;
        }

        try {
            const paymentUrl: string = await this.paymentService.processPayment(user, products, {
                currency,
                value,
                description,
                redirectUrl,
            });

            res.json({ paymentUrl });
        }
        catch (error) {
            console.error("Payment error:", error);
            res.status(500).json({ error: "Serverfout bij betaling" });
        }
    }
}
