import { Product, Reviews } from "@shared/types";
import { ProductDetailComponent } from "@web/components/ProductDetailComponent";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { waitFor } from "@testing-library/dom";
import "vitest-fetch-mock";
import { deepQuerySelectorAll } from "../__helpers__/web.helpers";

beforeEach(() => {
    vi.clearAllMocks();
    fetchMock.resetMocks();
    window.history.pushState({}, "", "?sku=0");
});

describe("ProductDetailComponent", () => {
    test("ProductDetailComponent succeeds", async () => {
        // Arange
        const testProduct: Product[] = [{
            sku: "0", title: "test", thumbnail: "", images: [""], description_md: "", description_html: "<p>dit is tekst voor de tets. Ik wil graag 4 zinnen maken. dit is de derde zin. Deze zin moet weg.</p>", url: "", authors: [""], tags: [""], price: 9.99,
        }];
        const testReview: Reviews[] = [{
            sku: "0", author: "mick", review_html: "Werkt dite?",
        }];

        fetchMock.mockResponse(request => {
            if (request.url.includes("/products")) {
                return {
                    status: 200,
                    body: JSON.stringify(testProduct),
                };
            }

            if (request.url.includes("/reviews")) {
                return {
                    status: 200,
                    body: JSON.stringify(testReview),
                };
            }
            throw new Error("Unexpected URL");
        });

        const component: ProductDetailComponent = new ProductDetailComponent();
        document.body.appendChild(component);

        // Act + Assert
        await waitFor(() => {
            const shadow: ShadowRoot = component.shadowRoot!;
            const reviewElements: HTMLElement[] = deepQuerySelectorAll(shadow, ".single-review");
            expect(reviewElements).toHaveLength(testReview.length);

            const detailDiv: HTMLHeadingElement | null = shadow.querySelector(".detail-container");
            expect(detailDiv).toHaveLength(1);
        });
    });
});
