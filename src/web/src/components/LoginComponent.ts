import { LoginResponse } from "@shared/types";
import { css, html } from "@web/helpers/webComponents";
import { LoginService } from "@web/services/LoginService";

const styles: string = css`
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

.login-form-container {
    max-width: 500px;
    margin: 2rem auto;
    padding: 2rem;
    background-color: #f9f9f9;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}
`;
/**
 * This component is responsible for handling the user login.
 * Renders a form for the user to enter their email and password and redirects to the homepage after a succesful login.
 */
export class LoginComponent extends HTMLElement {
    private _loginService: LoginService = new LoginService();

    /**
     * The "constructor" of a Web Component
     */
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
        this.handleLogin();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }
        const element: HTMLElement = html`
        <div class="login-form-container">
          <style>${styles}</style>
          <h2>Login</h2>
                <div class="form-group">
                    <label for="email">Email adress:</label>
                    <input type="email" id="emailInput" name=""> 
                </div>
                <div class="form-group">
                    <label for="password">Password:</label>
                    <input type="password" id="passwordInput" name=""> 
                </div>
                <div id="error"></div>
                <br>
                <button id="submitLogin">Log in</button>
                </div>
           `;
        this.shadowRoot.append(element);
    }

    /**
        * Handles the login button click event.
        * - Reads input values from the form.
        * - Sends login request via LoginService.
        * - Succesful login: redirects to homepage.
        * - Failed login: shows error message.
        */
    private handleLogin(): void {
        const emailInputElement: HTMLInputElement = this.shadowRoot!.querySelector("#emailInput")!;
        const passwordInputElement: HTMLInputElement = this.shadowRoot!.querySelector("#passwordInput")!;

        const submitLoginButton: HTMLButtonElement = this.shadowRoot!.querySelector("#submitLogin")!;

        submitLoginButton.addEventListener("click", async () => {
            const emailInputValue: string = emailInputElement.value;
            const passwordInputValue: string = passwordInputElement.value;
            try {
                const { userId }: LoginResponse = await this._loginService.getLogin(emailInputValue, passwordInputValue);
                console.log(" Inloggen gelukt! Gebruiker ID:", userId);
                window.location.href = "/index.html";
            }
            catch (error) {
                console.error("Fout bij inloggen:", error);
                const errorElement: HTMLDivElement = this.shadowRoot!.querySelector("#error")!;
                errorElement.textContent = (error as Error).message;
                errorElement.style.color = "red";
            }
            passwordInputElement.value = "";
            emailInputElement.value = "";
        });
    }
}
window.customElements.define("webshop-login", LoginComponent);
