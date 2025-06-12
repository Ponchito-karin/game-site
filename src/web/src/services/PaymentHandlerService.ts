import { User, Product } from "@shared/types";

interface PaymentResponse {
    paymentUrl: string;
}

export class PaymentHandlerService {
    public async handlePayment(user: User, products: Product[]): Promise<string | null> {
        try {
            // Bereken totaal in centen (value voor API)
            const total: number = products.reduce(
                (sum, p) => sum + (typeof p.price === "string" ? parseFloat(p.price) : p.price),
                0
            );

            // Bouw body voor backend, met user, producten en payment data
            const body: {
                user: User;
                products: Product[];
                currency: string;
                value: number;
                description: string;
                redirectUrl: string;
            } = {
                user,
                products,
                currency: "EUR",
                value: total,
                description: user.firstName ? `Bestelling voor ${user.firstName}` : "Bestelling voor onbekende gebruiker",
                redirectUrl: "http://localhost:3000/successPage.html",
            };

            const response: Response = await fetch(`${VITE_API_URL}api/payment`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                console.error("Payment request failed with status", response.status);
                return null;
            }

            // Type annotatie toevoegen om ESLint te plezieren
            const data: PaymentResponse = (await response.json()) as PaymentResponse;

            return data.paymentUrl || null;
        }
        catch (error) {
            console.error("Network error in handlePayment:", error);
            return null;
        }
    }
}
