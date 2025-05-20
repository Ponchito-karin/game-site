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
    const mockOrder: Orders = {
        orderId: 123,
        products: [],
        customerId: 0,
        totalAmount: "",
        orderDate: 0,
        discountId: 0,
        sku: "",
    };

    let emailController: EmailController;
    let mockEmailService: EmailService;
    let mockDatabaseService: DatabaseService;
    const getOrderDetailsMock: Mock = vi.fn().mockResolvedValue(mockOrder);

    beforeEach(() => {
        vi.clearAllMocks();

        mockDatabaseService = {} as DatabaseService;

        mockEmailService = {
            getOrderDetails: getOrderDetailsMock,
        } as unknown as EmailService;

        emailController = new EmailController(mockDatabaseService, mockEmailService);
    });

    test("should respond 400 if orderId is missing", async () => {
        const req: MockRequest = createMockRequest({
            body: {},
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(res.statusCode).toBe(400);
        expect(res._getJSONData()).toEqual({ error: "Invalid/Incomplete order " });
    });

    test("should respond 200 if email sent successfully", async () => {
        const mockOrder: Orders = {
            orderId: 123,
            products: [],
            customerId: 0,
            totalAmount: "",
            orderDate: 0,
            discountId: 0,
            sku: "",
        };
        const mockUser: User = {
            customerId: 1, email: "test@example.com", firstName: "Test User",
            lastName: "",
            countryName: "",
        };

        (mockEmailService.getOrderDetails as Mock).mockResolvedValue(mockUser);
        const req: MockRequest = createMockRequest({
            body: mockOrder,
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(getOrderDetailsMock).toHaveBeenCalledWith(mockOrder);
        expect(res.statusCode).toBe(200);
        expect(res._getJSONData()).toEqual({
            message: "Order confirmation email sent successfully",
        });
    });

    test("should respond 502 if sending email failed (getOrderDetails returned null)", async () => {
        const mockOrder: Orders = {
            orderId: 456,
            products: [],
            customerId: 0,
            totalAmount: "",
            orderDate: 0,
            discountId: 0,
            sku: "",
        };

        (mockEmailService.getOrderDetails as Mock).mockResolvedValue(null);

        const req: MockRequest = createMockRequest({
            body: mockOrder,
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(getOrderDetailsMock).toHaveBeenCalledWith(mockOrder);
        expect(res.statusCode).toBe(502);
        expect(res._getJSONData()).toEqual({
            error: "Failed to send order confirmation email",
        });
    });

    test("should respond 500 on unexpected errors", async () => {
        const mockOrder: Orders = {
            orderId: 789,
            products: [],
            customerId: 0,
            totalAmount: "",
            orderDate: 0,
            discountId: 0,
            sku: "",
        };

        const error: Error = new Error("Unexpected failure");
        (mockEmailService.getOrderDetails as Mock).mockRejectedValue(error);

        const consoleErrorSpy: MockInstance<{
            (...data: unknown[]): void;
            (message?: unknown, ...optionalParams: unknown[]): void;
        }> = vi.spyOn(console, "error").mockImplementation(() => {});

        const req: MockRequest = createMockRequest({
            body: mockOrder,
        });
        const res: MockResponse = createMockResponse();

        await emailController.getOrderDetails(req, res);

        expect(getOrderDetailsMock).toHaveBeenCalledWith(mockOrder);
        expect(res.statusCode).toBe(500);
        expect(res._getJSONData()).toEqual({
            error: "Failed to send order confirmation email",
        });

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error sending email:", error);

        consoleErrorSpy.mockRestore();
    });
});
