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
    private _paymentService = new PaymentService();

    public async handlePayment(req: Request<unknown, unknown, PaymentRequestBody>, res: Response): Promise<void> {
        const { user, products, currency, value, description, redirectUrl } = req.body;

        if (!currency || !value || !description || !redirectUrl) {
            res.status(400).json({ error: "Ongeldige gegevens" });
            return;
        }

        try {
            const paymentUrl: string = await this._paymentService.processPayment(user, products, {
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

    public async getPaymentStatus(req: Request, res: Response): Promise<void> {
        const orderId: string = req.query.orderId as string;
        const sessionId: string | undefined = req.cookies["session"] as string | undefined;

        console.log(sessionId);

        if (!orderId) {
            res.status(400).json({ error: "orderId ontbreekt" });
            return;
        }

        try {
            // Haal transactionId op uit DB via orderId
            const transactionId: string | null = await this._paymentService.getTransactionIdByOrderId(orderId);

            if (!transactionId) {
                res.status(404).json({ error: "Geen transactionId gevonden voor orderId" });
                console.error("geen transactionid ");
                return;
            }

            if (!sessionId) {
                res.status(404).json({ error: "Geen sessionid gevonden voor orderId" });
                console.error("geen sessionid ");
                return;
            }

            // Vraag betalingsstatus op bij PSP
            const status: string = await this._paymentService.getPaymentStatus(transactionId, sessionId);

            res.json({ orderId, transactionId, status });
        }
        catch (error) {
            console.error("Payment status error:", error);
            res.status(500).json({ error: "Kon betalingsstatus niet ophalen" });
        }
    }
}
