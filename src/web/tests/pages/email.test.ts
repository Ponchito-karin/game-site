import { beforeEach, describe, expect, Mock, MockInstance, test, vi } from "vitest";
import "@web/pages/email-page";

class MockWebshopEmailComponent extends HTMLElement {
    public sendConfirmation = vi.fn().mockResolvedValue(undefined);
}

beforeEach(() => {
    if (!customElements.get("webshop-email")) {
        customElements.define("webshop-email", MockWebshopEmailComponent);
    }

    // Reset the DOM before each test
    document.body.innerHTML = "";
});

describe("<webshop-email> page integration", () => {
    test("should call sendConfirmation with mock user and order on DOMContentLoaded", async () => {
    // Arrange
        const emailElement: MockWebshopEmailComponent = document.createElement("webshop-email") as MockWebshopEmailComponent;
        document.body.appendChild(emailElement);

        const sendConfirmationSpy: Mock = vi.fn().mockResolvedValue(undefined);
        emailElement.sendConfirmation = sendConfirmationSpy;

        const consoleLogSpy: MockInstance<{
            (...data: unknown[]): void;
            (message?: unknown, ...optionalParams: unknown[]): void;
        }> = vi.spyOn(console, "log").mockImplementation(() => {});

        // Act
        window.dispatchEvent(new Event("DOMContentLoaded"));
        await new Promise(r => setTimeout(r, 0));

        // Assert
        expect(sendConfirmationSpy).toHaveBeenCalledOnce();
        expect(consoleLogSpy).toHaveBeenCalledWith("Email test triggered");

        consoleLogSpy.mockRestore();
    });

    test("should log error if <webshop-email> is not present", () => {
        const consoleErrorSpy: MockInstance<{
            (...data: unknown[]): void;
            (message?: unknown, ...optionalParams: unknown[]): void;
        }> = vi.spyOn(console, "error").mockImplementation(() => {});

        // Act
        window.dispatchEvent(new Event("DOMContentLoaded"));

        // Assert
        expect(consoleErrorSpy).toHaveBeenCalledWith("<webshop-email> component not found");

        consoleErrorSpy.mockRestore();
    });
});
