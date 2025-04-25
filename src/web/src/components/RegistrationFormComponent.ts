import { html, css } from "@web/helpers/webComponents";
import { RegisterService } from "@web/services/RegisterService";
import { RegisterRequest, RegisterResponse } from "@shared/types";

export class RegistrationFormComponent extends HTMLElement {
    private readonly _registerService: RegisterService = new RegisterService();

    private formElement: HTMLFormElement | null = null;
    private messageElement: HTMLDivElement | null = null;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
        this.setupEventListeners();
    }

    private render(): void {
        if (!this.shadowRoot) return;

        const styleElement: HTMLStyleElement = document.createElement("style");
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

        // Using the html helper to create the form structure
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
                        <label for="countryName">Country:</label>
                        <input type="text" id="countryName" name="countryName" required>
                    </div>
                     <div class="form-group">
                        <label for="postcode">Postcode:</label>
                        <input type="text" id="postcode" name="postcode" required>
                    </div>
                     <div class="form-group">
                        <label for="city">City:</label>
                        <input type="text" id="city" name="city" required>
                    </div>
                    <div class="form-group">
                        <label for="street_name">Street Name:</label>
                        <input type="text" id="street_name" name="street_name" required>
                    </div>
                     <div class="form-group">
                        <label for="street_number">Street Number:</label>
                        <input type="text" id="street_number" name="street_number" required>
                    </div>
                    <button type="submit">Register</button>
                </form>
            </div>
        `;

        // Clear existing content and append new
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        this.shadowRoot.append(styleElement, htmlElement);

        // Get references after appending to shadow DOM
        this.formElement = this.shadowRoot.querySelector("form");
        this.messageElement = this.shadowRoot.querySelector(".message");
    }

    private setupEventListeners(): void {
        if (this.formElement) {
            this.formElement.addEventListener("submit", this.handleRegistration.bind(this));
        }
    }

    private async handleRegistration(event: Event): Promise<void> {
        event.preventDefault(); // Prevent default form submission

        if (!this.formElement || !this.messageElement) {
            return;
        }

        this.messageElement.textContent = ""; // Clear previous messages
        this.messageElement.hidden = true;
        this.messageElement.classList.remove("success", "error");

        // Basic Validation (add more comprehensive validation)
        const formData: FormData = new FormData(this.formElement);
        const registrationData: Partial<RegisterRequest> = {};
        let isValid: boolean = true;

        // Simple check for required fields
        for (const [key, value] of Array.from(formData as unknown as Iterable<[string, FormDataEntryValue]>)) {
            if (typeof value !== "string" || value.trim() === "") {
                this.showMessage("Please fill in all fields.", "error");
                isValid = false;
                break;
            }
            // Cast to string is safe here as we check for string type
            registrationData[key as keyof RegisterRequest] = value.trim(); // Refined typing
        }

        if (!isValid) {
            return;
        }

        // More specific validation (email format, password strength)
        if (!/\S+@\S+\.\S+/.test(registrationData.email || "")) {
            this.showMessage("Please enter a valid email address.", "error");
            return;
        }

        if ((registrationData.password || "").length < 8) {
            this.showMessage("Password must be at least 8 characters long.", "error");
            return;
        }

        // Type assertion after validation confirms presence of required fields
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

// Define the custom element
window.customElements.define("webshop-registration-form", RegistrationFormComponent);
