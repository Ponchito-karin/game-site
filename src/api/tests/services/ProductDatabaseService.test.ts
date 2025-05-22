import { ProductDatabaseService } from "@api/services/ProductDatabaseService";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";
import { Product } from "@shared/types";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("ProductDatabaseService", () => {
    test("getAllProducts succeeds", async () => {
        // Arange
        const testProduct: Product[] = [
            { sku: "g", title: "test", thumbnail: "", images: [""], description_md: "", description_html: "", url: "", authors: [""], tags: [""], price: 9.99 },
        ];

        const productDatabaseService: ProductDatabaseService = new ProductDatabaseService();
        const mockDatabaseService: MockDatabaseService = createMockDatabaseService();
        mockDatabaseService.query.mockResolvedValueOnce(testProduct);

        // Act
        const products: Product[] = await productDatabaseService.getAllProducts();

        // Assert
        expect(mockDatabaseService.query).toBeCalledWith(
            expect.anything(),
            "SELECT * FROM product"
        );
        expect(products).toEqual(testProduct);
    });
});
