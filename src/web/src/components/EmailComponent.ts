import { User, Orders } from "@shared/types";
import { EmailService } from "../services/EmailService";

export class WebshopEmailComponent extends HTMLElement {
    private readonly emailService = new EmailService();

    public constructor() {
        super();
    }

    public async sendConfirmation(user: User, order: Orders): Promise<void> {
        try {
            await this.emailService.sendOrderConfirmationEmail(user, order);
            this.dispatchEvent(new CustomEvent("email-sent", { detail: { user, order } }));
        }
        catch (error) {
            console.error("Email sending failed:", error);
            this.dispatchEvent(new CustomEvent("email-error", { detail: error }));
        }
    }

    public connectedCallback(): void {
        this.render();
    }

    private render(): void {
        this.innerHTML = `
            <style>.status { font-family: Arial; margin: 10px 0; color: #333; }</style>
            <div class="status">Ready to send order confirmation...</div>
        `;
    }
}

customElements.define("webshop-email", WebshopEmailComponent);
