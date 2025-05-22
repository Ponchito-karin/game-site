import { html, css } from "@web/helpers/webComponents";
import { RegisterService } from "@web/services/RegisterService";
import { ZipcodeService } from "@web/services/ZipcodeService"; // <--- Ensure this imports the *frontend* ZipcodeService
import { RegisterRequest, RegisterResponse, ZipcodeApiResponse } from "@shared/types";
interface ZipcodeApiRequest {
    countryCode: string;
    postalCode: string;
    houseNumber: string;
};
export class RegistrationFormComponent extends HTMLElement {
    private readonly _registerService: RegisterService = new RegisterService();
    private readonly _zipcodeService: ZipcodeService = new ZipcodeService(); // <--- Frontend ZipcodeService instance

    private formElement: HTMLFormElement | null = null;
    private messageElement: HTMLDivElement | null = null;
    // Input references
    private countryNameInput: HTMLInputElement | null = null;
    private postcodeInput: HTMLInputElement | null = null;
    private houseNumberInput: HTMLInputElement | null = null; // Renamed for clarity in form, maps to street_number
    private cityInput: HTMLInputElement | null = null;
    private streetNameInput: HTMLInputElement | null = null; // maps to street
    private stateInput: HTMLInputElement | null = null;

    private debounceTimer: number | undefined;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
        this.getFormElementReferences(); // Get references AFTER render
        this.setupEventListeners();
    }

    private render(): void {
        if (!this.shadowRoot) return;

        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
            /* ... (your existing CSS) ... */
            .registration-form-container {
                max-width: 500px;
                margin: 2rem auto;
                padding: 2rem;
                background-color: #f9f9f9;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }

            h2 {
                text-align: center;
                color: #333;
                margin-bottom: 1.5rem;
            }

            .form-group {
                margin-bottom: 1rem;
            }

            label {
                display: block;
                margin-bottom: 0.5rem;
                font-weight: bold;
                color: #555;
            }

            input[type="text"],
            input[type="email"],
            input[type="password"] {
                width: 100%;
                padding: 0.8rem;
                border: 1px solid #ccc;
                border-radius: 4px;
                box-sizing: border-box;
            }

            button {
                width: 100%;
                padding: 1rem;
                background-color: #373E98;
                color: white;
                border: none;
                border-radius: 4px;
                font-size: 1.1rem;
                cursor: pointer;
                transition: background-color 0.3s ease;
            }

            button:hover {
                background-color: #2a317a;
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

        const htmlElement: HTMLElement = html`
            <div class="registration-form-container">
                <h2>Create an Account</h2>
                <div class="message" hidden></div>
                <form>
                    <div class="form-group">
                        <label for="firstName">First Name:</label>
                        <input type="text" id="firstName" name="firstName" required>
                    </div>
                    <div class="form-group">
                        <label for="lastName">Last Name:</label>
                        <input type="text" id="lastName" name="lastName" required>
                    </div>
                    <div class="form-group">
                        <label for="email">Email:</label>
                        <input type="email" id="email" name="email" required>
                    </div>
                    <div class="form-group">
                        <label for="password">Password:</label>
                        <input type="password" id="password" name="password" required minlength="8">
                    </div>
                    <div class="form-group">
                        <label for="countryName">Country Code (e.g., nl):</label>
                        <input type="text" id="countryName" name="countryName" required value="nl">
                    </div>
                    <div class="form-group">
                        <label for="postcode">Postcode:</label>
                        <input type="text" id="postcode" name="postcode" required>
                    </div>
                    <div class="form-group">
                        <label for="street_number">House Number:</label>
                        <input type="text" id="street_number" name="street_number" required>
                    </div>
                    <div class="form-group">
                        <label for="city">City:</label>
                        <input type="text" id="city" name="city" required readonly> </div>
                    <div class="form-group">
                        <label for="street_name">Street Name:</label>
                        <input type="text" id="street_name" name="street_name" required readonly> </div>
                    <div class="form-group">
                        <label for="state">State:</label>
                        <input type="text" id="state" name="state" readonly> </div>
                    <button type="submit">Register</button>
                </form>
            </div>
        `;

        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        this.shadowRoot.append(styleElement, htmlElement);
    }

    private getFormElementReferences(): void {
        if (!this.shadowRoot) return;

        this.formElement = this.shadowRoot.querySelector("form");
        this.messageElement = this.shadowRoot.querySelector(".message");
        this.countryNameInput = this.shadowRoot.querySelector("#countryName");
        this.postcodeInput = this.shadowRoot.querySelector("#postcode");
        this.houseNumberInput = this.shadowRoot.querySelector("#street_number");
        this.cityInput = this.shadowRoot.querySelector("#city");
        this.streetNameInput = this.shadowRoot.querySelector("#street_name");
        this.stateInput = this.shadowRoot.querySelector("#state");
    }

    private setupEventListeners(): void {
        if (this.formElement) {
            this.formElement.addEventListener("submit", this.handleRegistration.bind(this));
        }

        if (this.postcodeInput) {
            this.postcodeInput.addEventListener("input", this.handleAddressLookup.bind(this));
            this.postcodeInput.addEventListener("blur", this.handleAddressLookup.bind(this)); // Trigger on blur as well
        }
        if (this.houseNumberInput) {
            this.houseNumberInput.addEventListener("input", this.handleAddressLookup.bind(this));
            this.houseNumberInput.addEventListener("blur", this.handleAddressLookup.bind(this)); // Trigger on blur as well
        }
        // Also listen to countryCode input, if it changes
        if (this.countryNameInput) {
            this.countryNameInput.addEventListener("input", this.handleAddressLookup.bind(this));
            this.countryNameInput.addEventListener("blur", this.handleAddressLookup.bind(this));
        }
    }

    private handleAddressLookup(): void {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }

        this.debounceTimer = window.setTimeout(async () => {
            const countryCode: string = this.countryNameInput?.value.trim() || "";
            const postalCode: string = this.postcodeInput?.value.trim() || "";
            const houseNumber: string = this.houseNumberInput?.value.trim() || "";

            // Only attempt lookup if all required fields for lookup are present
            if (countryCode && postalCode && houseNumber) {
                const requestData: ZipcodeApiRequest = {
                    countryCode,
                    postalCode,
                    houseNumber,
                };

                // Clear previous messages before lookup
                this.showMessage("", "success"); // Or hide altogether
                this.messageElement!.hidden = true;

                const addressDetails: ZipcodeApiResponse | null = await this._zipcodeService.getAddressDetails(requestData);

                if (addressDetails) {
                    if (this.cityInput) this.cityInput.value = addressDetails.city;
                    if (this.streetNameInput) this.streetNameInput.value = addressDetails.street;
                    if (this.stateInput) this.stateInput.value = typeof addressDetails.state === "string" ? addressDetails.state : "";
                }
                else {
                    // Clear fields if lookup failed or returned no data
                    if (this.cityInput) this.cityInput.value = "";
                    if (this.streetNameInput) this.streetNameInput.value = "";
                    if (this.stateInput) this.stateInput.value = "";
                    this.showMessage("Could not find address details. Please check the input.", "error");
                }
            }
            else {
                // If fields are incomplete, clear the autofilled ones to avoid confusion
                if (this.cityInput) this.cityInput.value = "";
                if (this.streetNameInput) this.streetNameInput.value = "";
                if (this.stateInput) this.stateInput.value = "";
                this.messageElement!.hidden = true; // Hide message if fields are just incomplete
            }
        }, 500); // Debounce for 500ms
    }

    private async handleRegistration(event: Event): Promise<void> {
        event.preventDefault();

        if (!this.formElement || !this.messageElement) {
            return;
        }

        this.messageElement.textContent = "";
        this.messageElement.hidden = true;
        this.messageElement.classList.remove("success", "error");

        const formData: FormData = new FormData(this.formElement);
        const registrationData: Partial<RegisterRequest> = {};
        let isValid: boolean = true;

        for (const [key, value] of Array.from(formData as unknown as Iterable<[string, FormDataEntryValue]>)) {
            // Note: 'state' is now an optional field for registration. Also city, street_name are auto-filled now
            // We should ensure they are not empty if they are 'required' fields
            if (typeof value !== "string" || value.trim() === "") {
                // Explicitly check essential fields that *must* be filled by the user or auto-fill
                const requiredFields: (keyof RegisterRequest)[] = [
                    "firstName", "lastName", "email", "password", "countryName",
                    "postcode", "street_number", "city", "street_name", // state is optional
                ];

                if (requiredFields.includes(key as keyof RegisterRequest)) {
                    this.showMessage(`Please fill in the '${key}' field.`, "error");
                    isValid = false;
                    break;
                }
            }
            if (typeof value === "string") {
                registrationData[key as keyof RegisterRequest] = value.trim();
            }
            // Skip non-string values (e.g., File) to avoid type errors
        }

        if (!isValid) {
            return;
        }

        if (!/\S+@\S+\.\S+/.test(registrationData.email || "")) {
            this.showMessage("Please enter a valid email address.", "error");
            return;
        }

        if ((registrationData.password || "").length < 8) {
            this.showMessage("Password must be at least 8 characters long.", "error");
            return;
        }

        const completeRegistrationData: RegisterRequest = registrationData as RegisterRequest;

        try {
            const response: RegisterResponse = await this._registerService.register(completeRegistrationData);

            if (response.success) {
                this.showMessage(response.message || "Registration successful!", "success");
                this.formElement.reset();
                window.location.href = "/";
            }
            else {
                this.showMessage(response.message || "Registration failed.", "error");
            }
        }
        catch (error) {
            this.showMessage(`An error occurred: ${error instanceof Error ? error.message : "Unknown error"}`, "error");
        }
    }

    private showMessage(message: string, type: "success" | "error"): void {
        if (this.messageElement) {
            this.messageElement.textContent = message;
            this.messageElement.className = `message ${type}`;
            this.messageElement.hidden = false;
        }
    }
}

window.customElements.define("webshop-registration-form", RegistrationFormComponent);
