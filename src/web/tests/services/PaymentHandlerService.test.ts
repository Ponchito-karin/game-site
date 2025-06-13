import { describe, test, expect, beforeEach, vi } from "vitest";
import { PaymentHandlerService } from "@web/services/PaymentHandlerService";
import { Product, User } from "@shared/types";

fetchMock.enableMocks();

/**
 * Reset mocks for every test to ensure test isolation.
 */
beforeEach(() => {
    vi.resetAllMocks();
    fetchMock.resetMocks();
});

describe("PaymentHandlerService", () => {
    /**
     * A mock user object used in all tests.
     */
    const user: User = {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        customerId: 0,
        postcode: "1107ar",
        city: "testcity",
        street_name: "teststreet",
        street_number: "0",
        countryName: "testcountry",
    };

    /**
     * A mock array of products used in all tests.
     */
    const products: Product[] = [
        {
            sku: "123",
            title: "Game 1",
            thumbnail: "",
            images: [],
            description_md: "",
            description_html: "",
            url: "",
            authors: "",
            tags: [],
            price: 19.99,
        },
    ];

    /**
     * Tests if a successful API call returns the correct payment URL.
     */
    test("should return paymentUrl when request succeeds", async () => {
        // Arrange
        const expectedUrl: string = "https://payment.mock/123";
        fetchMock.mockResponseOnce(JSON.stringify({ paymentUrl: expectedUrl }));

        const service: PaymentHandlerService = new PaymentHandlerService();

        // Act
        const result: string | null = await service.handlePayment(user, products);

        // Assert
        expect(result).toBe(expectedUrl);

        // Inspect the request body sent to fetch
        const rawBody: string = fetchMock.mock.calls[0][1]?.body as string;

        /**
         * The expected request payload structure sent to the payment API.
         */
        const body: {
            user: User;
            products: Product[];
            currency: string;
            value: number;
            description: string;
            redirectUrl: string;
        } = JSON.parse(rawBody) as {
            user: User;
            products: Product[];
            currency: string;
            value: number;
            description: string;
            redirectUrl: string;
        };

        // Assert that the values are correctly constructed
        expect(body.value).toBeCloseTo(19.99);
        expect(body.user.firstName).toBe("John");
        expect(body.redirectUrl).toBe("http://localhost:3000/successPage.html");
    });

    /**
     * Tests if the function returns `null` when a fetch error occurs.
     */
    test("should return null on fetch error", async () => {
        // Arrange
        fetchMock.mockRejectOnce(new Error("Network error"));
        const service: PaymentHandlerService = new PaymentHandlerService();

        /**
         * Spies on console.error to assert error logging.
         */
        const consoleSpy: ReturnType<typeof vi.spyOn> = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        // Act
        const result: string | null = await service.handlePayment(user, products);

        // Assert
        expect(result).toBeNull();
        expect(consoleSpy).toHaveBeenCalledWith("Network error in handlePayment:", expect.any(Error));

        consoleSpy.mockRestore();
    });

    /**
     * Tests if the function returns `null` when the server returns a failed response (e.g. HTTP 500).
     */
    test("should return null if response is not ok", async () => {
        // Arrange
        fetchMock.mockResponseOnce("Something went wrong", { status: 500 });
        const service: PaymentHandlerService = new PaymentHandlerService();

        /**
         * Spies on console.error to assert error logging.
         */
        const consoleSpy: ReturnType<typeof vi.spyOn> = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        // Act
        const result: string | null = await service.handlePayment(user, products);

        // Assert
        expect(result).toBeNull();
        expect(consoleSpy).toHaveBeenCalledWith("Payment request failed with status", 500);

        consoleSpy.mockRestore();
    });
});
