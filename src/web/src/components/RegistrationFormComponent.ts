import { css } from "@web/helpers/webComponents";
import { RegisterService } from "@web/services/RegisterService";
import { ZipcodeService } from "@web/services/ZipcodeService";
import { CountryService } from "@web/services/CountryService";
import { RegisterRequest, RegisterResponse, ZipcodeApiResponse, ZipcodeApiRequest } from "@shared/types";
interface Country {
    id: number;
    name: string;
    code: string;
}
// Defines the RegistrationFormComponent, a custom web component for user registration.
// This component handles form rendering, data submission,
export class RegistrationFormComponent extends HTMLElement {
    // Initializes service instances for registration, zipcode lookup, and country data.
    private readonly _registerService: RegisterService = new RegisterService();
    private readonly _zipcodeService: ZipcodeService = new ZipcodeService();
    private readonly _countryService: CountryService = new CountryService();

    // References to various HTML elements within the component's shadow DOM.
    private formElement: HTMLFormElement | null = null;
    private messageElement: HTMLDivElement | null = null;
    private countrySelect: HTMLSelectElement | null = null;
    private postcodeInput: HTMLInputElement | null = null;
    private houseNumberInput: HTMLInputElement | null = null;
    private cityInput: HTMLInputElement | null = null;
    private streetNameInput: HTMLInputElement | null = null;
    private stateInput: HTMLInputElement | null = null;

    // Debounce timer for address lookup to prevent  API calls.
    private debounceTimer: number | undefined;
    // Array to store the list of countries fetched from the backend.
    private countries: Country[] = [];

    /**
   * Lifecycle callback fired when the element is inserted into the DOM.
   * It initializes the shadow DOM, fetches countries, renders the form,
   * gets element references, populates the country select, and sets up event listeners.
   */
    public async connectedCallback(): Promise<void> {
        this.attachShadow({ mode: "open" }); // Attaches a shadow DOM to the component.
        await this.fetchCountries(); // Fetches the list of countries.
        this.render(); // Renders the component's HTML and CSS.
        this.getFormElementReferences(); // Gets references to form input elements.
        this.populateCountrySelect(); // Populates the country dropdown with fetched data.
        this.setupEventListeners(); // Sets up event listeners for form interactions.
    }

    /**
   * Fetches the list of countries from the CountryService.
   * Stores the fetched countries in the `countries` array.
   * Displays an error message if fetching fails.
   */
    private async fetchCountries(): Promise<void> {
        try {
            this.countries = await this._countryService.getAllCountries() as Country[]; // Fetches and casts to Country[].
            console.log("Fetched countries:", this.countries); // Logs fetched countries for debugging.
        }
        catch (error) {
            console.error("Error fetching countries in RegistrationFormComponent:", error); // Logs error.
            this.showMessage("Failed to load countries. Please try again.", "error"); // Shows error.
            this.countries = []; // Clears countries array on error.
        }
    }

    /**
   * Renders the HTML structure and applies CSS to the component's shadow DOM.
   * It creates the form with input fields for registration details.
   */
    private render(): void {
        if (!this.shadowRoot) return; // Ensures shadowRoot exists before rendering.

        const styleElement: HTMLStyleElement = document.createElement("style");
        // CSS styles for the registration form.
        styleElement.textContent = css`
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
            input[type="password"],
            select {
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

        // Defines the HTML content for the registration form.
        const htmlContent: string = `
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
                        <label for="countryName">Country:</label>
                        <select id="countryName" name="countryName" required>
                            </select>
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
                        <input type="text" id="city" name="city" required readonly>
                    </div>
                    <div class="form-group">
                        <label for="street_name">Street Name:</label>
                        <input type="text" id="street_name" name="street_name" required readonly>
                    </div>
                    <div class="form-group">
                        <label for="state">State:</label>
                        <input type="text" id="state" name="state" readonly>
                    </div>
                    <button type="submit">Register</button>
                </form>
            </div>
        `;

        // Clears existing content in the shadow DOM to prevent duplicates on re-render.
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        this.shadowRoot.append(styleElement); // Appends the style element.
        this.shadowRoot.innerHTML += htmlContent; // Appends the HTML content.
    }

    /**
   * Retrieves references to various form elements within the shadow DOM
   * and assigns them to class properties for easier access.
   */
    private getFormElementReferences(): void {
        if (!this.shadowRoot) return; // Ensures shadowRoot exists.

        this.formElement = this.shadowRoot.querySelector("form");
        this.messageElement = this.shadowRoot.querySelector(".message");
        this.countrySelect = this.shadowRoot.querySelector("#countryName");
        this.postcodeInput = this.shadowRoot.querySelector("#postcode");
        this.houseNumberInput = this.shadowRoot.querySelector("#street_number");
        this.cityInput = this.shadowRoot.querySelector("#city");
        this.streetNameInput = this.shadowRoot.querySelector("#street_name");
        this.stateInput = this.shadowRoot.querySelector("#state");
    }

    /**
   * Populates the country select dropdown with data fetched from the backend.
   * Sets a default "Select a country" option and pre-selects "NL" if available.
   */
    private populateCountrySelect(): void {
        if (!this.countrySelect) {
            console.warn("Country select element not found during population.");
            return;
        }

        this.countrySelect.innerHTML = ""; // Clears existing options.

        // Creates and appends a default disabled and selected option.
        const defaultOption: HTMLOptionElement = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select a country";
        defaultOption.disabled = true;
        defaultOption.selected = true;
        this.countrySelect.appendChild(defaultOption);

        // loop through the fetched countries and adds them as options to the select dropdown.
        this.countries.forEach((country: Country) => {
            const option: HTMLOptionElement = document.createElement("option");
            option.value = country.code; // Option value is the country code.
            option.textContent = country.name; // Option text is the country name.
            if (country.code === "NL") {
                option.selected = true; // Pre-selects "NL" if it's in the list.
            }
            this.countrySelect?.appendChild(option); // Appends the option.
        });

        // Ensures the default option remains selected if no other country is pre-selected.
        if (!this.countrySelect.value) {
            defaultOption.selected = true;
        }
    }

    /**
   * Sets up event listeners for form submission and input changes related to address lookup.
   */
    private setupEventListeners(): void {
    // Listens for form submission.
        if (this.formElement) {
            this.formElement.addEventListener("submit", this.handleRegistration.bind(this));
        }

        // Listens for changes on the country select, postcode, and house number inputs.
        // Uses 'input' for immediate feedback and 'blur' for when the user leaves the field.
        if (this.countrySelect) {
            this.countrySelect.addEventListener("change", this.handleAddressLookup.bind(this));
        }
        if (this.postcodeInput) {
            this.postcodeInput.addEventListener("input", this.handleAddressLookup.bind(this));
            this.postcodeInput.addEventListener("blur", this.handleAddressLookup.bind(this));
        }
        if (this.houseNumberInput) {
            this.houseNumberInput.addEventListener("input", this.handleAddressLookup.bind(this));
            this.houseNumberInput.addEventListener("blur", this.handleAddressLookup.bind(this));
        }
    }

    /**
   * Handles the address lookup logic. It debounces the API call to avoid
   * It fetches address details from the ZipcodeService
   */
    private handleAddressLookup(): void {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer); // Clears previous debounce timer.
        }

        // Sets a new debounce timer. The lookup will execute after 500ms of no further input.
        this.debounceTimer = window.setTimeout(async () => {
            // Gets the trimmed values from the relevant input fields.
            const countryCode: string = this.countrySelect?.value.trim() || "";
            const postalCode: string = this.postcodeInput?.value.trim() || "";
            const houseNumber: string = this.houseNumberInput?.value.trim() || "";

            // Proceeds with lookup only if all required address fields are present.
            if (countryCode && postalCode && houseNumber) {
                const requestData: ZipcodeApiRequest = {
                    countryCode,
                    postalCode,
                    houseNumber,
                };

                this.showMessage("", "success"); // Clears any previous messages.
                if (this.messageElement) this.messageElement.hidden = true; // Hides message element.

                // Calls the zipcode service to get address details.
                const addressDetails: ZipcodeApiResponse | null = await this._zipcodeService.getAddressDetails(requestData);

                // Populates the address fields if details are found.
                if (addressDetails) {
                    if (this.cityInput) this.cityInput.value = addressDetails.city;
                    if (this.streetNameInput) this.streetNameInput.value = addressDetails.street;
                    // Handles cases where state might not be a string or null or undefined).
                    if (this.stateInput) this.stateInput.value = typeof addressDetails.state === "string" ? addressDetails.state : "";
                }
                else {
                    // Clears address fields and shows an error message if details are not found.
                    if (this.cityInput) this.cityInput.value = "";
                    if (this.streetNameInput) this.streetNameInput.value = "";
                    if (this.stateInput) this.stateInput.value = "";
                    this.showMessage("Could not find address details. Please check the country, postcode, and house number.", "error");
                }
            }
            else {
                // Clears address fields if not all required inputs are filled.
                if (this.cityInput) this.cityInput.value = "";
                if (this.streetNameInput) this.streetNameInput.value = "";
                if (this.stateInput) this.stateInput.value = "";
                if (this.messageElement) this.messageElement.hidden = true; // Hides message.
            }
        }, 500); // Debounce time of 500 milliseconds.
    }

    /**
   * Handles the form submission for user registration.
   * Prevents default form submission, validates input, and sends data to the RegisterService.
   * Displays success or error messages and redirects on successful registration.
   * @param event The submit event.
   */
    private async handleRegistration(event: Event): Promise<void> {
        event.preventDefault(); // Prevents the default form submission behavior.

        if (!this.formElement || !this.messageElement) {
            return; // Exits if form elements are not found.
        }

        // Resets message element state.
        this.messageElement.textContent = "";
        this.messageElement.hidden = true;
        this.messageElement.classList.remove("success", "error");

        const formData: FormData = new FormData(this.formElement); // Gets form data.
        const registrationData: Partial<RegisterRequest> = {}; // Initializes registration data.
        let isValid: boolean = true; // Flag for form validation.

        // loop through form data to populate registrationData and perform basic validation.
        for (const [key, value] of Array.from(formData as unknown as Iterable<[string, FormDataEntryValue]>)) {
            if (typeof value !== "string" || value.trim() === "") {
                // Defines required fields for validation.
                const requiredFields: (keyof RegisterRequest)[] = [
                    "firstName", "lastName", "email", "password", "countryName",
                    "postcode", "street_number", "city", "street_name",
                ];

                // Checks if a required field is empty.
                if (requiredFields.includes(key as keyof RegisterRequest)) {
                    this.showMessage(`Please fill in the '${key}' field.`, "error");
                    isValid = false;
                    break; // Stops validation on the first empty required field.
                }
            }
            if (typeof value === "string") {
                registrationData[key as keyof RegisterRequest] = value.trim(); // Trims string values.
            }
        }

        if (!isValid) {
            return; // Stops if initial validation fails.
        }

        // Validates email format using a regular expression.
        if (!/\S+@\S+\.\S+/.test(registrationData.email || "")) {
            this.showMessage("Please enter a valid email address.", "error");
            return;
        }

        // Validates password length.
        if ((registrationData.password || "").length < 8) {
            this.showMessage("Password must be at least 8 characters long.", "error");
            return;
        }

        // Casts the partial data to the complete RegisterRequest type.
        const completeRegistrationData: RegisterRequest = registrationData as RegisterRequest;

        try {
            // Calls the register service to submit the registration data.
            const response: RegisterResponse = await this._registerService.register(completeRegistrationData);

            if (response.success) {
                // Displays success message and redirects after a delay.
                this.showMessage(response.message || "Registration successful! Redirecting...", "success");
                this.formElement.reset(); // Resets the form fields.
                setTimeout(() => {
                    window.location.href = "/"; // Redirects to the homepage.
                }, 1500);
            }
            else {
                // Displays error message from the backend.
                this.showMessage(response.message || "Registration failed. Please try again.", "error");
            }
        }
        catch (error) {
            // Catches and displays unexpected errors during the registration process.
            this.showMessage(`An unexpected error occurred: ${error instanceof Error ? error.message : "Unknown error"}`, "error");
        }
    }

    /**
   * Displays a message to the user within the message element.
   * @param message The message text to display.
   * @param type The type of message ("success" or "error") for styling.
   */
    private showMessage(message: string, type: "success" | "error"): void {
        if (this.messageElement) {
            this.messageElement.textContent = message; // Sets message text.
            this.messageElement.className = `message ${type}`; // Applies success/error styling.
            this.messageElement.hidden = false; // Makes message element visible.
        }
    }
}

// Defines the custom element 'webshop-registration-form'
window.customElements.define("webshop-registration-form", RegistrationFormComponent);
