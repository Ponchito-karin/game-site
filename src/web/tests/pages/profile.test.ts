import { beforeEach, describe, expect, test } from "vitest";
import { ProfilePageComponent } from "@web/pages/profile";

class MockNavigationComponent extends HTMLElement {}
class MockProfileComponent extends HTMLElement {}
class MockFooterComponent extends HTMLElement {}

beforeEach(() => {
    if (!customElements.get("webshop-navigation")) {
        customElements.define("webshop-navigation", MockNavigationComponent);
    }
    if (!customElements.get("webshop-profile")) {
        customElements.define("webshop-profile", MockProfileComponent);
    }
    if (!customElements.get("webshop-footer")) {
        customElements.define("webshop-footer", MockFooterComponent);
    }

    // Reset de DOM
    document.body.innerHTML = "";
});

describe("<webshop-page-profile>", () => {
    test("should render profile page layout with navigation, profile, and footer", () => {
        // Arrange
        const page: ProfilePageComponent = new ProfilePageComponent();
        document.body.append(page);

        // Act
        const shadow: ShadowRoot = page.shadowRoot!;
        const nav: Element | null = shadow.querySelector("webshop-navigation");
        const profile: Element | null = shadow.querySelector("webshop-profile");
        const footer: Element | null = shadow.querySelector("webshop-footer");
        const layout: Element | null = shadow.querySelector(".page-container");

        // Assert
        expect(layout).not.toBeNull();
        expect(nav?.tagName.toLowerCase()).toBe("webshop-navigation");
        expect(profile?.tagName.toLowerCase()).toBe("webshop-profile");
        expect(footer?.tagName.toLowerCase()).toBe("webshop-footer");
    });
});
