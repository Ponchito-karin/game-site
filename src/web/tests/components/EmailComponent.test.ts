import { describe, it, expect, vi, beforeEach, MockInstance, Mock } from "vitest";
import { WebshopEmailComponent } from "@web/components/EmailComponent";

vi.mock("@web/services/EmailService", () => {
    return {
        EmailService: vi.fn().mockImplementation(() => {
            return {
                sendOrderConfirmationEmail: vi.fn(),
            };
        }),
    };
});

import { EmailService } from "@web/services/EmailService";
import { Orders, User } from "@shared/types";

describe("<webshop-email>", () => {
    beforeEach(() => {
        if (!customElements.get("webshop-email")) {
            customElements.define("webshop-email", WebshopEmailComponent);
        }

        document.body.innerHTML = "";
        vi.clearAllMocks();
    });

    it("should render initial status message", () => {
        const component: WebshopEmailComponent = new WebshopEmailComponent();
        document.body.appendChild(component);

        expect(component.innerHTML).toContain("Ready to send order confirmation...");
    });

    it("should call EmailService.sendOrderConfirmationEmail and dispatch 'email-sent' on success", async () => {
        const component: WebshopEmailComponent = new WebshopEmailComponent();
        document.body.appendChild(component);

        const emailServiceInstance: {
            sendOrderConfirmationEmail: Mock;
        } = (EmailService as unknown as Mock).mock.results[0].value as {
            sendOrderConfirmationEmail: Mock;
        };
        const sendEmailMock: Mock = emailServiceInstance.sendOrderConfirmationEmail;

        const mockUser: {
            email: string;
        } = { email: "test@example.com" };
        const mockOrder: {
            orderId: number;
        } = { orderId: 1 };

        const dispatchSpy: MockInstance<(event: Event) => boolean> = vi.spyOn(component, "dispatchEvent");

        await component.sendConfirmation(mockUser as User, mockOrder as Orders);

        expect(sendEmailMock).toHaveBeenCalledOnce();
        expect(sendEmailMock).toHaveBeenCalledWith(mockUser, mockOrder);

        expect(dispatchSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                type: "email-sent",
                detail: { user: mockUser, order: mockOrder },
            })
        );
    });

    it("should dispatch 'email-error' event and log error on failure", async () => {
        const component: WebshopEmailComponent = new WebshopEmailComponent();
        document.body.appendChild(component);

        const emailServiceInstance: {
            sendOrderConfirmationEmail: Mock;
        } = (EmailService as unknown as Mock).mock.results[0].value as {
            sendOrderConfirmationEmail: Mock;
        };
        const sendEmailMock: Mock = emailServiceInstance.sendOrderConfirmationEmail;

        const error: Error = new Error("Failed to send");
        sendEmailMock.mockRejectedValueOnce(error);

        const dispatchSpy: MockInstance<(event: Event) => boolean> = vi.spyOn(component, "dispatchEvent");
        const consoleErrorSpy: MockInstance<{
            (...data: unknown[]): void;
            (message?: unknown, ...optionalParams: unknown[]): void;
        }> = vi.spyOn(console, "error").mockImplementation(() => {});

        await component.sendConfirmation({ email: "fail@example.com" } as User, { orderId: 2 } as Orders);
        expect(dispatchSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                type: "email-error",
                detail: error,
            })
        );
        expect(consoleErrorSpy).toHaveBeenCalledWith("Email sending failed:", error);

        consoleErrorSpy.mockRestore();
    });
});
