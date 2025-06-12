import { html, css } from "@web/helpers/webComponents";
import { UserService } from "@web/services/UserService";
import { ZipcodeService } from "@web/services/ZipcodeService";
import { CountryService } from "@web/services/CountryService";
import { User, ZipcodeApiResponse } from "@shared/types";

interface Country {
    id: number;
    name: string;
    code: string;
}
/**
 * CSS styles applied to the profile component.
 * Provides layout, typography, and form styling for a user profile page.
 */

const styles: string = css`
:host {
    display: block;
    padding: 2rem 1rem;
    box-sizing: border-box;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f5f7fa;
    min-height: 100vh;
}

.profile-container {
    max-width: 880px;
    margin: 0 auto;
    background-color: white;
    border-radius: 1rem;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 2rem;
    transition: all 0.3s ease-in-out;
}

.profile-sidebar {
    background-color: #373E98;
    color: #ECAE20;
    padding: 2rem 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25rem;
}

.profile-sidebar h2 {
    font-size: 1.5rem;
    font-weight: 600;
    text-align: center;
}

.profile-sidebar p {
    font-size: 0.95rem;
    text-align: center;
    color: #dcdcdc;
}

.profile-content {
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
}

.profile-content h1 {
    color: #191A23;
    font-size: 1.75rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    border-bottom: 2px solid #ECAE20;
    padding-bottom: 0.25rem;
    width: fit-content;
}

.profile-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.profile-field label {
    font-size: 1rem;
    font-weight: 600;
    color: #444;
}

.profile-field input,
.profile-field select {
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    border: 1px solid #ccc;
    background-color: #f9f9f9;
    font-size: 1rem;
    color: #333;
    transition: border-color 0.2s ease;
}

.profile-field input:focus,
.profile-field select:focus {
    outline: none;
    border-color: #ECAE20;
    background-color: #ffffff;
}

button {
    align-self: flex-start;
    background-color: #ECAE20;
    color: #191A23;
    border: none;
    padding: 0.75rem 2rem;
    border-radius: 0.5rem;
    font-size: 1rem;
    margin-top: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

button:hover {
    background-color: #c79818;
    transform: translateY(-2px);
}

.message {
    margin-top: 1rem;
    padding: 1rem;
    border-radius: 4px;
    text-align: center;
}

.message.success {
    background-color: #d4edda;
    color: #155724;
    border-color: #c3e6cb;
}

.message.error {
    background-color: #f8d7da;
    color: #721c24;
    border-color: #f5c6cb;
}
`;
/**
 * Custom Web Component that renders the user profile page.
 * This component is responsible for mounting the profile UI
 * and instantiating the UserService to manage user data operations.
 */

export class ProfileComponent extends HTMLElement {
    /**
     * Lifecycle method invoked when the component is attached to the DOM.
     * Initializes the shadow DOM and renders the component layout.
     */
    private shadow: ShadowRoot;
    private userService: UserService;
    private zipcodeService: ZipcodeService;
    private countryService: CountryService;
    private formElement: HTMLFormElement | null = null;
    private messageElement: HTMLDivElement | null = null;
    private countrySelect: HTMLSelectElement | null = null;
    private postcodeInput: HTMLInputElement | null = null;
    private houseNumberInput: HTMLInputElement | null = null;
    private cityInput: HTMLInputElement | null = null;
    private streetNameInput: HTMLInputElement | null = null;
    private debounceTimer: number | undefined;
    private countries: Country[] = [];
    private editMode: boolean = false;
    private submitButton: HTMLButtonElement | null = null;

    public constructor(
        userService?: UserService,
        zipcodeService?: ZipcodeService,
        countryService?: CountryService
    ) {
        super();
        this.shadow = this.attachShadow({ mode: "open" });
        this.userService = userService ?? new UserService();
        this.zipcodeService = zipcodeService ?? new ZipcodeService();
        this.countryService = countryService ?? new CountryService();
    }

    public async connectedCallback(): Promise<void> {
        this.renderLoading();
        await this.fetchCountries();
        await this.loadUserData();
    }

    private renderLoading(): void {
        this.shadow.innerHTML = `<style>${styles}</style><p>Profile is loading...</p>`;
    }

    private async fetchCountries(): Promise<void> {
        try {
            this.countries = await this.countryService.getAllCountries();
        }
        catch (error: unknown) {
            const message: string = error instanceof Error ? error.message : "Unknown error";
            this.showMessage(`Failed to load countries: ${message}`, "error");
        }
    }

    private async loadUserData(): Promise<void> {
        try {
            const user: User = await this.userService.loadProfile();
            this.render(user);
            this.getFormElementReferences();
            this.populateCountrySelect(user.countryName);
            this.setupEventListeners();
            this.populateAddressFields(user);
        }
        catch (error: unknown) {
            const message: string = error instanceof Error ? error.message : "Unknown error";
            this.shadow.innerHTML = `<style>${styles}</style><div class="message error">Failed to load profile: ${message}</div>`;
        }
        this.setEditMode(false);
    }

    /**
     * Renders the profile component layout including styles and container element.
     * Delegates user profile logic to the UserService, passing the container as target.
     */

    private render(user: User): void {
        const element: HTMLElement = html`
            <div>
                <style>${styles}</style>
                <div class="profile-container">
                    <div class="profile-sidebar">
                        <h2>${user.firstName} ${user.lastName}</h2>
                        <p>${user.email}</p>
                    </div>
                    <div class="profile-content">
                        <h1>Profile</h1>
                        <div class="message" hidden></div>
                        <form id="profileForm">
                            <div class="profile-field">
                                <label for="firstName">First Name:</label>
                                <input type="text" id="firstName" name="firstName" value="${user.firstName}" required>
                            </div>
                            <div class="profile-field">
                                <label for="lastName">Last Name:</label>
                                <input type="text" id="lastName" name="lastName" value="${user.lastName}" required>
                            </div>
                            <div class="profile-field">
                                <label for="email">Email:</label>
                                <input type="email" id="email" name="email" value="${user.email}" required>
                            </div>
                            <div class="profile-field">
                                <label for="countryName">Country:</label>
                                <select id="countryName" name="countryName" required></select>
                            </div>
                            <div class="profile-field">
                                <label for="postcode">Postcode:</label>
                                <input type="text" id="postcode" name="postcode" value="${user.postcode}" required>
                            </div>
                            <div class="profile-field">
                                <label for="street_number">House Number:</label>
                                <input type="text" id="street_number" name="street_number" value="${user.street_number || ""}" required>
                            </div>
                            <div class="profile-field">
                                <label for="city">City:</label>
                                <input type="text" id="city" name="city" value="${user.city}" required readonly>
                            </div>
                            <div class="profile-field">
                                <label for="street_name">Street Name:</label>
                                <input type="text" id="street_name" name="street_name" value="${user.street_name}" required readonly>
                            </div>
                            <button id="editSaveButton" type="submit">${this.editMode ? "Save" : "Edit"}</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
        // Clear existing shadow DOM content and append the new, full profile HTML.
        this.shadow.innerHTML = "";
        this.shadow.appendChild(element);
    }

    private getFormElementReferences(): void {
        this.formElement = this.shadow.querySelector("#profileForm");
        this.messageElement = this.shadow.querySelector(".message");
        this.countrySelect = this.shadow.querySelector("#countryName");
        this.postcodeInput = this.shadow.querySelector("#postcode");
        this.houseNumberInput = this.shadow.querySelector("#street_number");
        this.cityInput = this.shadow.querySelector("#city");
        this.streetNameInput = this.shadow.querySelector("#street_name");
        this.submitButton = this.shadow.querySelector("#editSaveButton");
    }

    private populateAddressFields(user: User): void {
        if (this.postcodeInput) this.postcodeInput.value = user.postcode || "";
        if (this.houseNumberInput) this.houseNumberInput.value = user.street_number.toString() || "";
        if (this.cityInput) this.cityInput.value = user.city || "";
        if (this.streetNameInput) this.streetNameInput.value = user.street_name || "";
    }

    private populateCountrySelect(selectedCode: string): void {
        if (!this.countrySelect) return;

        this.countrySelect.innerHTML = "";

        const defaultOption: HTMLOptionElement = document.createElement("option");
        defaultOption.textContent = "Select a country";
        defaultOption.disabled = true;
        defaultOption.selected = !selectedCode;
        this.countrySelect.appendChild(defaultOption);

        this.countries.forEach(country => {
            const option: HTMLOptionElement = document.createElement("option");
            option.value = country.code;
            option.textContent = country.name;
            option.selected = country.code === selectedCode;
            this.countrySelect?.appendChild(option);
        });
    }

    private setupEventListeners(): void {
        this.formElement?.addEventListener("submit", async event => {
            event.preventDefault();
            if (!this.editMode) {
                this.setEditMode(true);
            }
            else {
                await this.handleProfileUpdate(event);
            }
        });
        this.countrySelect?.addEventListener("change", this.handleAddressLookup.bind(this));
        this.postcodeInput?.addEventListener("input", this.handleAddressLookup.bind(this));
        this.postcodeInput?.addEventListener("blur", this.handleAddressLookup.bind(this));
        this.houseNumberInput?.addEventListener("input", this.handleAddressLookup.bind(this));
        this.houseNumberInput?.addEventListener("blur", this.handleAddressLookup.bind(this));
    }

    private setEditMode(isEditable: boolean): void {
        this.editMode = isEditable;
        const inputs: NodeListOf<Element> | undefined = this.formElement?.querySelectorAll("input, select");
        inputs?.forEach(element => {
            if (element instanceof HTMLInputElement) {
                if (element.name === "city" || element.name === "street_name") {
                    element.readOnly = true;
                }
                else {
                    element.readOnly = !isEditable;
                }
                element.disabled = false;
            }
            else if (element instanceof HTMLSelectElement) {
                element.disabled = !isEditable;
            }
        });
        if (this.submitButton) {
            this.submitButton.textContent = isEditable ? "Save" : "Edit";
        }
    }

    private handleAddressLookup(): void {
        if (this.debounceTimer) clearTimeout(this.debounceTimer);

        this.debounceTimer = window.setTimeout(async () => {
            const countryCode: string = this.countrySelect?.value.trim() || "";
            const postalCode: string = this.postcodeInput?.value.trim() || "";
            const houseNumber: string = this.houseNumberInput?.value.trim() || "";

            if (!countryCode || !postalCode || !houseNumber) return;

            try {
                const addressDetails: ZipcodeApiResponse | null = await this.zipcodeService.getAddressDetails({
                    countryCode,
                    postalCode,
                    houseNumber,
                });

                if (addressDetails) {
                    this.cityInput!.value = addressDetails.city;
                    this.streetNameInput!.value = addressDetails.street;
                }
            }
            catch (error: unknown) {
                console.error(error);
            }
        }, 500);
    }

    private async handleProfileUpdate(event: Event): Promise<void> {
        event.preventDefault();
        if (!this.formElement) return;

        const formData: FormData = new FormData(this.formElement);
        const firstName: string = (formData.get("firstName") as string).trim();
        const lastName: string = (formData.get("lastName") as string).trim();
        const streetNumber: string = (formData.get("street_number") as string).trim();
        const nameRegex: RegExp = /^[A-Za-zÀ-ÿ' -]+$/u;

        if (!nameRegex.test(firstName)) {
            this.showMessage("First name may only contain letters", "error");
            return;
        }

        if (!nameRegex.test(lastName)) {
            this.showMessage("Last name may only contain letters and spaces", "error");
            return;
        }

        if (!streetNumber || !/^[0-9]{1,4}-?[a-zA-Z]{0,2}$/.test(streetNumber)) {
            this.showMessage("Invalid house number format.", "error");
            return;
        }

        const updatedUser: Partial<User> = {
            firstName,
            lastName,
            email: formData.get("email") as string,
            countryName: formData.get("countryName") as string,
            postcode: formData.get("postcode") as string,
            street_number: streetNumber,
            city: formData.get("city") as string,
            street_name: formData.get("street_name") as string,
        };

        try {
            await this.userService.handleUpdateUser(updatedUser);
            this.setEditMode(false);
            this.showMessage("Profile updated successfully.", "success");
        }
        catch (error: unknown) {
            const message: string = error instanceof Error ? error.message : "Unknown error";
            this.showMessage(`Update failed: ${message}`, "error");
        }
    }

    private showMessage(message: string, type: "success" | "error"): void {
        if (!this.messageElement) return;
        this.messageElement.textContent = message;
        this.messageElement.className = `message ${type}`;
        this.messageElement.hidden = !message;
    }
}
// Define the custom element for the browser.
window.customElements.define("webshop-profile", ProfileComponent);
