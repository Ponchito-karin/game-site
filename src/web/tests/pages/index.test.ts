import { beforeEach, describe, expect, test } from "vitest";
import { IndexPageComponent } from "@web/pages";

beforeEach(() => {
    document.body.innerHTML = "";
});

describe("<webshop-page-index>", () => {
    test("should render index page layout with all expected components", () => {
        // Arrange
        const page: IndexPageComponent = new IndexPageComponent();
        document.body.appendChild(page);

        // Act
        const shadowRoot: ShadowRoot = page.shadowRoot!;
        const nav: Element | null = shadowRoot.querySelector("webshop-navigation");
        const filter: Element | null = shadowRoot.querySelector("webshop-product-filter");
        const intro: Element | null = shadowRoot.querySelector(".intro-section");
        const slider: Element | null = shadowRoot.querySelector("webshop-slider");
        const product: Element | null = shadowRoot.querySelector("webshop-product");
        const footer: Element | null = shadowRoot.querySelector("webshop-footer");

        // Assert
        expect(nav?.tagName.toLowerCase()).toBe("webshop-navigation");
        expect(filter?.tagName.toLowerCase()).toBe("webshop-product-filter");
        expect(slider?.tagName.toLowerCase()).toBe("webshop-slider");
        expect(product?.tagName.toLowerCase()).toBe("webshop-product");
        expect(footer?.tagName.toLowerCase()).toBe("webshop-footer");

        expect(intro).not.toBeNull();
        expect(intro?.querySelector("h2")?.textContent).toContain("Discover Amazing Games");
    });
});
