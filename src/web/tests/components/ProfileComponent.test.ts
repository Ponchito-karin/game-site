import { describe, it, expect, vi, beforeEach } from "vitest";
import { ProfileComponent } from "@web/components/ProfileComponent";
// Mock UserService
vi.mock("@web/services/UserService", () => {
    return {
        UserService: vi.fn().mockImplementation((container: HTMLElement) => {
            container.innerHTML = "<p><strong>Username:</strong><span>testuser</span></p>";
        }),
    };
});

describe("<webshop-profile>", () => {
    beforeEach(() => {
        if (!customElements.get("webshop-profile")) {
            customElements.define("webshop-profile", ProfileComponent);
        }
    });

    it("should render the profile header and load user data into the container", () => {
        const component: ProfileComponent = new ProfileComponent();
        document.body.appendChild(component);

        const shadow: ShadowRoot = component.shadowRoot!;
        const heading: HTMLHeadingElement | null = shadow.querySelector("h1");
        const container: Element | null = shadow.querySelector("#profileContainer");

        expect(heading?.textContent).toBe("Profile");
        expect(container?.innerHTML).toContain("testuser");

        document.body.removeChild(component);
    });
});
