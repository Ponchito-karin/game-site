import { ProductController } from "@api/controllers/ProductController";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockRequest, createMockResponse, MockRequest, MockResponse } from "../__helpers__/express.helpers";
import { Product } from "@shared/types";
import { ProductDatabaseService } from "@api/services/ProductDatabaseService";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("ProductController", () => {
    test("ProductController succeeds", async () => {
        // Arrange
        const testProduct: Product[] = [
            { sku: "g", title: "test", thumbnail: "", images: [""], description_md: "", description_html: "", url: "", authors: [""], tags: [""], price: 9.99 },
        ];
        vi.spyOn(ProductDatabaseService.prototype, "getAllProducts").mockResolvedValue(testProduct);
        const productController: ProductController = new ProductController();
        const request: MockRequest = createMockRequest();
        const response: MockResponse = createMockResponse();

        // Act
        await productController.getProducts(request, response);

        // Assert
        expect(response._getStatusCode()).toBe(200);

        const returned: Product[] = response._getJSONData() as Product[];
        expect(returned).toEqual(testProduct);
    });

    test("ProductController failes", async () => {
        // Arrange
        vi.spyOn(ProductDatabaseService.prototype, "getAllProducts").mockRejectedValue(new Error("Database down"));
        const productController: ProductController = new ProductController();
        const request: MockRequest = createMockRequest();
        const response: MockResponse = createMockResponse();

        // Act
        await productController.getProducts(request, response);

        // Assert
        expect(response._getStatusCode()).toBe(500);

        const body: { error: string } = response._getJSONData() as { error: string };
        expect(body).toHaveProperty("error");
    });
});
