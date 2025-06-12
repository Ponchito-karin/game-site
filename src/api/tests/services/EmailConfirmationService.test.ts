import { describe, it, expect, vi, beforeEach, Mock } from "vitest";
import { EmailService } from "@api/services/EmailService";
import { Orders, Product, User } from "@shared/types";
import { DatabaseService } from "@api/services/DatabaseService";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";

global.fetch = vi.fn();

const mockedUser: User = {
    customerId: 1,
    firstName: "Jane",
    lastName: "Doe",
    email: "jane.doe@example.com",
    postcode: "1234AB",
    city: "Utrecht",
    street_name: "Lange straat",
    street_number: "10",
    countryName: "Nederland",
};

const mockedProducts: Product[] = [
    {
        sku: "101",
        title: "Test Game",
        thumbnail: "https://example.com/test.png",
        images: [],
        description_md: "markdown",
        description_html: "<p>markdown</p>",
        url: "https://example.com",
        authors: ["Dev"],
        tags: ["Test"],
        price: 59.99,
    },
];

const mockedOrder: Orders = {
    products: mockedProducts,
    orderId: 123,
    customerId: 1,
    totalAmount: "59.99",
    orderDate: Date.now(),
    discountId: 0,
    sku: "ORD123",
};

describe("EmailService", () => {
    let emailService: EmailService;
    let mockDatabaseService: MockDatabaseService;

    let mockConnection: { query: Mock; release: Mock };

    beforeEach(() => {
        vi.clearAllMocks();
        mockConnection = {
            query: vi.fn(),
            release: vi.fn(),
        };
        mockDatabaseService = createMockDatabaseService();
        mockDatabaseService.openConnection = vi.fn().mockResolvedValue(mockConnection);
        emailService = new EmailService(mockDatabaseService as unknown as DatabaseService);
    });

    it("should retrieve order details and parse data correctly", async () => {
        const dbResponse: [{
            customerId: number;
            firstName: string;
            lastName: string;
            email: string;
            postcode: string;
            city: string;
            street_name: string;
            street_number: string;
            countryName: string;
            sku: string;
            title: string;
            thumbnail: string;
            images: string;
            description_md: string;
            description_html: string;
            url: string;
            authors: string;
            tags: string;
            price: string;
        }] =
            [
                {
                    customerId: mockedUser.customerId,
                    firstName: mockedUser.firstName,
                    lastName: mockedUser.lastName,
                    email: mockedUser.email,
                    postcode: mockedUser.postcode,
                    city: mockedUser.city,
                    street_name: mockedUser.street_name,
                    street_number: mockedUser.street_number,
                    countryName: mockedUser.countryName,
                    sku: mockedProducts[0].sku.toString(),
                    title: mockedProducts[0].title,
                    thumbnail: mockedProducts[0].thumbnail,
                    images: JSON.stringify(mockedProducts[0].images),
                    description_md: mockedProducts[0].description_md,
                    description_html: mockedProducts[0].description_html,
                    url: mockedProducts[0].url,
                    authors: JSON.stringify(mockedProducts[0].authors),
                    tags: JSON.stringify(mockedProducts[0].tags),
                    price: mockedProducts[0].price.toString(),
                },
            ];

        mockConnection.query.mockResolvedValueOnce([dbResponse]);

        const result: {
            user: User;
            products: Product[];
        } | null = await emailService.getOrderDetails(mockedOrder.orderId);

        expect(result).toBeTruthy();
        expect(result?.user.email).toBe(mockedUser.email);
        expect(result?.products).toHaveLength(1);
        expect(result?.products[0].title).toBe(mockedProducts[0].title);
        expect(result?.products[0].authors).toEqual(["Dev"]);
        expect(result?.products[0].price).toBe(59.99);
    });

    interface EmailPayload {
        to: { name: string; address: string }[];
        subject: string;
        html: string;
    }

    it("should send confirmation email with correct payload", async () => {
        (global.fetch as unknown as Mock).mockResolvedValue({
            ok: true,
            status: 200,
            text: () => "Success",
        });

        const result: true | null = await emailService.sendOrderConfirmationEmail(mockedUser, mockedOrder);
        expect(result).toBe(true);

        const expectedHeaders: Record<string, string> = {
            "Content-Type": "application/json",
        } as unknown as Record<string, string>;

        expect(fetch).toHaveBeenCalledWith(
            "https://api.hbo-ict.cloud/mail",
            expect.objectContaining({
                method: "POST",
                headers: expect.objectContaining(expectedHeaders) as Record<string, string>,
            } as Partial<RequestInit>)
        );

        const fetchCallArgs: [RequestInfo, RequestInit] = (fetch as Mock).mock.calls[0] as [RequestInfo, RequestInit];
        const requestInit: RequestInit = fetchCallArgs[1];
        const body: string = requestInit.body as string;

        const parsedBody: EmailPayload = JSON.parse(body) as EmailPayload;

        expect(parsedBody.to).toEqual([
            {
                name: "Jane Doe",
                address: "jane.doe@example.com",
            },
        ]);
        expect(parsedBody.subject).toContain("Order Confirmation");
        expect(parsedBody.html).toContain("Test Game");
    });

    it("should return null if fetch response not ok", async () => {
        (global.fetch as unknown as Mock).mockResolvedValue({
            ok: false,
            status: 500,
            text: () => "Internal Server Error",
        });

        const result: true | null = await emailService.sendOrderConfirmationEmail(mockedUser, mockedOrder);
        expect(result).toBeNull();
    });

    it("should gracefully handle fetch throwing an error", async () => {
        (global.fetch as unknown as Mock).mockRejectedValue(new Error("Network error"));

        const result: true | null = await emailService.sendOrderConfirmationEmail(mockedUser, mockedOrder);
        expect(result).toBeNull();
    });

    it("should return null if getOrderDetails query fails", async () => {
        mockConnection.query.mockRejectedValueOnce(new Error("DB Failure"));
        const result: {
            user: User;
            products: Product[];
        } | null = await emailService.getOrderDetails(mockedOrder.orderId);
        expect(result).toBeNull();
    });

    it("should return null if query returns empty result", async () => {
        mockConnection.query.mockResolvedValueOnce([[]]);
        const result: {
            user: User;
            products: Product[];
        } | null = await emailService.getOrderDetails(mockedOrder.orderId);
        expect(result).toBeNull();
    });
});
