import type { Orders, User } from "@shared/types";

export class EmailService {
    public async sendOrderConfirmationEmail(user: User, order: Orders): Promise<void> {
        const response: Response = await fetch(`${VITE_API_URL}email/order-confirmation`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user, order }),
        });

        if (!response.ok) {
            const error: string = await response.text();
            throw new Error(`Email failed: ${error}`);
        }
    }
}
