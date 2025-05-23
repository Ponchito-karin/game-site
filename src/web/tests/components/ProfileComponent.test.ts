import { describe, it, expect, vi, Mock } from "vitest";
import { ProfileComponent } from "@web/components/ProfileComponent";

// Mock UserService
vi.mock("@web/services/UserService", () => {
    // This object will act as the single mocked instance returned by UserService's constructor.
    const mockServiceInstance: {
        loadProfile: Mock<() => Promise<{
            firstName: string;
            lastName: string;
            email: string;
        }>>;
        containerElement: HTMLElement | null;
    } = {
        // Mock the loadProfile method to always return a resolved promise with consistent user data.
        loadProfile: vi.fn(() => Promise.resolve({
            firstName: "test",
            lastName: "user",
            email: "test@example.com",
        })),
        // This will hold the HTML element that the UserService instance was initialized with.
        containerElement: null as HTMLElement | null,
    };

    // This is the mock for the UserService *constructor*.
    const UserServiceMock: Mock<(container: HTMLElement) => {
        loadProfile: Mock<() => Promise<{
            firstName: string;
            lastName: string;
            email: string;
        }>>;
        containerElement: HTMLElement | null;
    }> = vi.fn((container: HTMLElement) => {
        // Store the container that this specific UserService instance was created with.
        mockServiceInstance.containerElement = container;

        // Simulate the UserService directly populating the innerHTML of its given container.
        container.innerHTML = "<p><strong>Username:</strong><span>testuser</span></p>";

        // Return the consistent mock instance so all calls to methods like `loadProfile`
        return mockServiceInstance;
    });

    return { UserService: UserServiceMock };
});

describe("<webshop-profile>", () => {
    it("should render the profile header and load user data into the container", async () => {
        const component: ProfileComponent = new ProfileComponent();
        document.body.appendChild(component);

        await new Promise(resolve => setTimeout(resolve, 0));

        // Query elements from the Shadow DOM.
        const shadow: ShadowRoot = component.shadowRoot!;
        const heading: HTMLHeadingElement | null = shadow.querySelector("h1");
        const container: Element | null = shadow.querySelector("#profileContainer");

        // Assertions.
        expect(heading?.textContent).toBe("Profielinformatie");
        expect(container?.innerHTML).toContain("testuser");

        // Clean up the DOM after the test.
        document.body.removeChild(component);
    });
});
