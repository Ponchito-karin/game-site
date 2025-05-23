import { ProductComponent } from "@web/components/ProductComponent";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { deepQuerySelectorAll } from "../__helpers__/web.helpers";
import { Product } from "@shared/types";
import { waitFor } from "@testing-library/dom";

beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("ProductComponent", () => {
    test("should render product div on page", async () => {
        // Arrange
        const testProduct: Product[] = Array.from({ length: 4 }).map((_, i) => ({
            sku: i.toString(), title: "test", thumbnail: "", images: [""], description_md: "", description_html: "<p>dit is tekst voor de tets. Ik wil graag 4 zinnen maken. dit is de derde zin. Deze zin moet weg.</p>", url: "", authors: [""], tags: [""], price: 9.99,
        }));

        fetchMock.mockResponse(request => {
            if (request.url.includes("/products")) {
                return {
                    status: 200,
                    body: JSON.stringify(testProduct),
                };
            }
            throw new Error("Unexpected URL");
        });

        const component: ProductComponent = new ProductComponent();
        document.body.append(component);

        // Act

        // Assert
        await waitFor(() => {
            const productDivs: HTMLElement[] = deepQuerySelectorAll(component.shadowRoot!, ".product-container");
            expect(productDivs.length).toEqual(4);
        });
    });
});
