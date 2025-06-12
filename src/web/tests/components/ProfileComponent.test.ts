import { describe, it, expect, vi, beforeEach, afterEach, Mock } from "vitest";
import { ProfileComponent } from "@web/components/ProfileComponent";

const mockUserServiceInstance: {
    loadProfile: Mock;
} = {
    loadProfile: vi.fn().mockResolvedValue({
        firstName: "test",
        lastName: "user",
        email: "test@example.com",
        postcode: "1234AB",
        street_number: 10,
        city: "TestCity",
        street_name: "TestStreet",
        countryName: "NL",
    }),
};

const mockZipcodeServiceInstance: {
    getAddressDetails: Mock;
} = {
    getAddressDetails: vi.fn().mockResolvedValue({
        city: "TestCity",
        street: "TestStreet",
    }),
};

const mockCountryServiceInstance: {
    getAllCountries: Mock;
} = {
    getAllCountries: vi.fn().mockResolvedValue([
        { id: 1, name: "Netherlands", code: "NL" },
    ]),
};

vi.mock("@web/services/UserService", () => ({
    UserService: vi.fn(() => mockUserServiceInstance),
}));

vi.mock("@web/services/ZipcodeService", () => ({
    ZipcodeService: vi.fn(() => mockZipcodeServiceInstance),
}));

vi.mock("@web/services/CountryService", () => ({
    CountryService: vi.fn(() => mockCountryServiceInstance),
}));

describe("<webshop-profile>", () => {
    let component: ProfileComponent;

    beforeEach(async () => {
        if (!customElements.get("webshop-profile")) {
            customElements.define("webshop-profile", ProfileComponent);
        }

        component = new ProfileComponent();
        document.body.appendChild(component);

        await new Promise(resolve => setTimeout(resolve, 0));
    });

    afterEach(() => {
        document.body.removeChild(component);
        vi.clearAllMocks();
    });

    it("should render the profile header and load user data into the form", () => {
        const shadow: ShadowRoot = component.shadowRoot!;
        expect(shadow.querySelector("h1")?.textContent).toBe("Profile");
        // Assertions.
        expect((shadow.querySelector("#firstName") as HTMLInputElement).value).toBe("test");
        expect((shadow.querySelector("#lastName") as HTMLInputElement).value).toBe("user");
        expect((shadow.querySelector("#email") as HTMLInputElement).value).toBe("test@example.com");
        expect((shadow.querySelector("#postcode") as HTMLInputElement).value).toBe("1234AB");
        expect((shadow.querySelector("#street_number") as HTMLInputElement).value).toBe("10");
        expect((shadow.querySelector("#city") as HTMLInputElement).value).toBe("TestCity");
        expect((shadow.querySelector("#street_name") as HTMLInputElement).value).toBe("TestStreet");

        expect(mockUserServiceInstance.loadProfile).toHaveBeenCalledTimes(1);
        expect(mockCountryServiceInstance.getAllCountries).toHaveBeenCalled();
    });
});
