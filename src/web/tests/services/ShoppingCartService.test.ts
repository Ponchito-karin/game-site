import { CartItem } from "@shared/types";
import { ShoppingCartService } from "@web/services/ShoppingCartService";
import { beforeEach, describe, expect, test, vi } from "vitest";

fetchMock.enableMocks();

beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
    fetchMock.resetMocks();
});

describe("ShoppingCartService", () => {
    test("renderCart should show empty message if cart is empty", async () => {
        // Arrange
        fetchMock.mockResponseOnce(JSON.stringify([]));

        const fakeView: HTMLElement = document.createElement("div");
        const cartService: ShoppingCartService = new ShoppingCartService(fakeView);

        // Act
        await cartService.renderCart(fakeView);

        // Assert
        expect(fakeView.innerHTML).toContain("Your Shopping cart is empty.");
    });

    test("renderCart should display items when cart is not empty", async () => {
        // Arrange
        const testItem: CartItem = {
            sku: "SKU123",
            title: "test",
            price: "10.00 EU",
            thumbnail: "Testthumnail",
        };

        const fakeView: HTMLElement = document.createElement("div");
        const cartService: ShoppingCartService = new ShoppingCartService(fakeView);

        fetchMock.mockResponseOnce(JSON.stringify([testItem]));

        cartService.fillCartItems = vi.fn();
        cartService.updateTotal = vi.fn();

        // Act
        await cartService.renderCart(fakeView);

        // Assert
        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(cartService.fillCartItems).toHaveBeenCalledWith(fakeView, [testItem]);
        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(cartService.updateTotal).toHaveBeenCalledWith([testItem]);
    });

    test("renderCart should handle fetch error", async () => {
        // Arrange
        fetchMock.mockRejectOnce(() => Promise.reject(new Error("Network error")));

        const fakeView: HTMLElement = document.createElement("div");
        const cartService: ShoppingCartService = new ShoppingCartService(fakeView);
        const consoleSpy: ReturnType<typeof vi.spyOn> = vi.spyOn(console, "error").mockImplementation(() => {});

        // Act
        await cartService.renderCart(fakeView);

        // Assert
        expect(consoleSpy).toHaveBeenCalledWith(
            "Netwerkfout bij het ophalen van winkelwagen:",
            expect.any(Error)
        );

        consoleSpy.mockRestore();
    });
});
