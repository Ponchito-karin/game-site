import { beforeEach, describe, expect, Mock, MockInstance, test, vi } from "vitest";
import {
    createMockRequest,
    createMockResponse,
    MockRequest,
    MockResponse
} from "../__helpers__/express.helpers";
import { EmailController } from "@api/controllers/EmailController";
import { EmailService } from "@api/services/EmailService";
import { DatabaseService } from "@api/services/DatabaseService";
import { Orders, User } from "@shared/types";

vi.mock("../services/EmailService");

describe("EmailController - getOrderDetails", () => {
    let emailController: EmailController;
    let mockEmailService: EmailService;
    let mockDatabaseService: DatabaseService;
    const sendEmailMock: Mock = vi.fn();

    const mockUser: User = {
        customerId: 1,
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        countryName: "Netherlands",
        postcode: "1012BA",
        city: "Amsterdam",
        street_name: "Zeedijk",
        street_number: "66",
    };

    const mockOrder: Orders = {
        orderId: 123,
        products: [],
        customerId: 1,
        totalAmount: "100",
        orderDate: Date.now(),
        discountId: 0,
        sku: "ABC123",
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockDatabaseService = {} as DatabaseService;

        mockEmailService = {
            sendOrderConfirmationEmail: sendEmailMock,
        } as unknown as EmailService;

        emailController = new EmailController(mockDatabaseService, mockEmailService);
    });

    test("should respond 400 if orderId is missing", async () => {
        const req: MockRequest = createMockRequest({
            body: { user: mockUser, order: {} },
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(res.statusCode).toBe(400);
        expect(res._getJSONData()).toEqual({ error: "Invalid/Incomplete order" });
    });

    test("should respond 200 if email sent successfully", async () => {
        sendEmailMock.mockResolvedValue(undefined);

        const req: MockRequest = createMockRequest({
            body: { user: mockUser, order: mockOrder },
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(sendEmailMock).toHaveBeenCalledWith(mockUser, mockOrder);
        expect(res.statusCode).toBe(200);
        expect(res._getJSONData()).toEqual({
            message: "Order confirmation email sent successfully",
        });
    });

    test("should respond 502 if sending email failed (getOrderDetails returned null)", async () => {
        sendEmailMock.mockResolvedValue(null);

        const req: MockRequest = createMockRequest({
            body: { user: mockUser, order: mockOrder },
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(sendEmailMock).toHaveBeenCalledWith(mockUser, mockOrder);
        expect(res.statusCode).toBe(502);
        expect(res._getJSONData()).toEqual({
            error: "Failed to send order confirmation email",
        });
    });

    test("should respond 500 on unexpected errors", async () => {
        const error: Error = new Error("Unexpected failure");
        sendEmailMock.mockRejectedValue(error);

        const consoleErrorSpy: MockInstance<{
            (...data: unknown[]): void;
            (message?: unknown, ...optionalParams: unknown[]): void;
        }> = vi.spyOn(console, "error").mockImplementation(() => {});

        const req: MockRequest = createMockRequest({
            body: { user: mockUser, order: mockOrder },
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(sendEmailMock).toHaveBeenCalledWith(mockUser, mockOrder);
        expect(res.statusCode).toBe(500);
        expect(res._getJSONData()).toEqual({
            error: "Failed to send order confirmation email",
        });

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error sending email:", error);
        consoleErrorSpy.mockRestore();
    });
});
