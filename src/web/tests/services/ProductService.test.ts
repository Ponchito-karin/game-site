import { Product } from "@shared/types";
import { ProductService } from "@web/services/ProductService";
import { beforeEach, describe, expect, test, vi } from "vitest";

beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("ProductService", () => {
    test("renderProductlist should return the games div", async () => {
        // Arrange
        const testProduct: Product = { sku: "0", title: "test", thumbnail: "", images: [""], description_md: "", description_html: "", url: "", authors: [""], tags: [""], price: 9.99 };

        fetchMock.mockResponse(JSON.stringify([testProduct]));

        const container: HTMLElement = document.createElement("div");
        const productService: ProductService = new ProductService(container);

        // Act
        await productService.renderProductList(container);

        // Assert
        expect(container.children.length).toBe(2);
        expect(container.innerHTML).toContain("test");
        expect(container.innerHTML).toContain("");
        expect(container.innerHTML).toContain([""]);
        expect(container.innerHTML).toContain("");
        expect(container.innerHTML).toContain("");
        expect(container.innerHTML).toContain("");
        expect(container.innerHTML).toContain([""]);
        expect(container.innerHTML).toContain([""]);
        expect(container.innerHTML).toContain("€9.99");
    });

    test("fetchProducts should return the games", async () => {
        // Arrange
        const testProduct: Product = { sku: "0", title: "test", thumbnail: "", images: [""], description_md: "", description_html: "", url: "", authors: [""], tags: [""], price: 9.99 };
        fetchMock.mockResponse(request => {
            if (request.url.endsWith("/products")) {
                return {
                    status: 200,
                    body: JSON.stringify([testProduct]),
                };
            }
            throw new Error("Unexpexted URL");
        });

        const container: HTMLElement = document.createElement("div");
        const productService: ProductService = new ProductService(container);

        // Act
        const result: Product[] = await productService.fetchProducts() as Product[];

        // Assert
        expect(result).toStrictEqual([testProduct]);
    });
});
