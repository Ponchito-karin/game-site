export class PaymentStatusHandler {
    public async fetchStatus(statusElement: HTMLElement): Promise<void> {
        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const orderId: string | null = urlParams.get("orderId");

        if (!orderId) {
            statusElement.textContent = "❌ no order id found";
            return;
        }

        try {
            const response: Response = await fetch(`${VITE_API_URL}api/payment/status?orderId=${orderId}`, {
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`Server returned ${response.status}`);
            }

            const result: { status: string } = await response.json() as { status: string };
            console.log(result.status);
            switch (result.status) {
                case "Open":
                    statusElement.textContent = "⏳Your payment is open. Please finish the payment";
                    statusElement.classList.add("status-open");
                    break;
                case "Paid":
                    statusElement.textContent = "✅  Your Payment was successful. Thank you !";
                    statusElement.classList.add("status-paid");
                    await this.sendConfirmationEmail(orderId);
                    break;
                case "Canceled":
                    statusElement.textContent = " Your payment was canceled.";
                    statusElement.classList.add("status-error");
                    break;
                default:
                    statusElement.textContent = `❔ Unknown status: ${result.status}`;
                    statusElement.classList.add("status-error");
            }
        }
        catch (error) {
            console.error("error with fetching status:", error);
            statusElement.textContent = "⚠️error with fetching status.";
            statusElement.classList.add("status-error");
        }
    }

    private async sendConfirmationEmail(orderId: string): Promise<void> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}email/order-confirmation-from-orderid`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId }),
            });

            if (!response.ok) {
                console.error("❌ Failed to send confirmation email");
            }
            else {
                console.log("📧 Confirmation email sent");
            }
        }
        catch (err) {
            console.error("❌ Error sending confirmation email:", err);
        }
    }
}
