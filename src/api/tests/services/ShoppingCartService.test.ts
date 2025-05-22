import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";

import { ShoppingCartDatabaseService } from "@api/services/ShoppingCartDatabaseService";
import { IShoppingCartDatabaseService } from "@api/interfaces/IShoppingcartDatabaserService";
import { CartItem, Product } from "@shared/types";
import { DatabaseService } from "@api/services/DatabaseService";

beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();
});

describe("ShoppingCartDatabaseService", () => {
    test("getProductBySKU returns the correct product", async () => {
        // arrange
        const mockDatabaseService: MockDatabaseService = createMockDatabaseService();

        // Mock de query methode van de mockDatabaseService
        const expectedProduct: Product[] = [{
            sku: "11",
            title: "Mock Product",
            price: 49.99,
            thumbnail: "mock.jpg",
            images: ["mock-image1.jpg", "mock-image2.jpg"], // Voeg 'images' toe
            description_md: "Dit is een mock product in markdown.",
            description_html: "<p>Dit is een mock product in HTML.</p>",
            url: "http://example.com/mock-product",
            authors: ["the mockker"],
            tags: ["mock"],
        }];

        // Mock de resolutie van de query
        mockDatabaseService.query.mockResolvedValueOnce([expectedProduct]);

        // Zorg ervoor dat de ShoppingCartDatabaseService de gemockte database gebruikt
        const shoppingCartDatabaseService: IShoppingCartDatabaseService = new ShoppingCartDatabaseService(
            mockDatabaseService as unknown as DatabaseService
        );

        // act
        const result: Product | undefined = await shoppingCartDatabaseService.getProductBySKU("SKU123");

        // assert
        expect(mockDatabaseService.query).toHaveBeenCalledWith(
            expect.anything(),
            "SELECT * FROM product WHERE sku = ?",
            "SKU123"
        );
        expect(result).toEqual(expectedProduct);
    });

    test("GetCartItems returns the right items in the shopping cart", async () => {
        // Arrange
        const mockDatabaseService: MockDatabaseService = createMockDatabaseService();

        const shoppingCartDatabaseService: IShoppingCartDatabaseService = new ShoppingCartDatabaseService(mockDatabaseService as unknown as DatabaseService);

        const fakeSessionId: string | undefined = "id123";

        mockDatabaseService.query
            .mockResolvedValue([
                {
                    sku: "TEST-SKU",
                    title: "TEST-TITLE",
                    price: "100.00",
                    thumbnail: "test.jpg",
                },
            ]);

        const expectedItems: CartItem[] = [{
            sku: "TEST-SKU",
            title: "TEST-TITLE",
            price: "100.00",
            thumbnail: "test.jpg",
        }];

        // Act
        const items: CartItem[] = await shoppingCartDatabaseService.getCartItems(fakeSessionId);

        // Assert
        expect(mockDatabaseService.query).toHaveBeenCalledWith(
            expect.anything(),
            "SELECT sku, title, price, thumbnail FROM cart WHERE session_id = ?",
            fakeSessionId
        );

        expect(items).toEqual(expectedItems);
        console.log(items);
    });

    test("addItemToCart throws an error when product is not found", async () => {
        // Arrange
        const mockDatabaseService: MockDatabaseService = createMockDatabaseService();

        // Mock getProductBySKU om undefined terug te geven (product niet gevonden)
        const shoppingCartDatabaseService: IShoppingCartDatabaseService = new ShoppingCartDatabaseService(
            mockDatabaseService as unknown as DatabaseService
        );

        shoppingCartDatabaseService.getProductBySKU = vi.fn().mockResolvedValue(undefined);

        const fakeSessionId: string | undefined = "test-session";
        const fakeSku: string | undefined = "INVALID-SKU";

        // Act & Assert
        await expect(
            shoppingCartDatabaseService.addItemToCart(fakeSessionId, fakeSku)
        ).rejects.toThrow("Product niet gevonden");

        // Verifieer dat er geen insert-query werd uitgevoerd
        expect(mockDatabaseService.query).not.toHaveBeenCalled();
    });
});
