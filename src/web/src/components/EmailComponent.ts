import { EmailService } from "../services/EmailService";
import type { User, Orders } from "@shared/types";

export class WebshopEmailComponent extends HTMLElement {
    private emailService: EmailService;

    public constructor() {
        super();
        const apiKey: string = "pb4sed2425_puuqaakiixoo63.AuCzsp4Uuv0gIcVY";
        this.emailService = new EmailService(this, apiKey);
    }

    /**
   * Public method to send order confirmation
   */
    public async sendConfirmation(user: User, order: Orders): Promise<void> {
        try {
            await this.emailService.sendOrderConfirmationEmail(user, order);
            console.log("Email sent to:", user.email);
            this.dispatchEvent(new CustomEvent("email-sent", { detail: { user, order } }));
        }
        catch (error) {
            console.error("Error sending e-mail:", error);
            this.dispatchEvent(new CustomEvent("email-error", { detail: error }));
        }
    }

    public connectedCallback(): void {
        this.render();
    }

    private render(): void {
        this.innerHTML = `
      <style>
        .status {
          font-family: Arial, sans-serif;
          margin: 10px 0;
          color: #333;
        }
      </style>
      <div class="status">Ready to send order confirmation...</div>
    `;
    }
}

customElements.define("webshop-email", WebshopEmailComponent);
