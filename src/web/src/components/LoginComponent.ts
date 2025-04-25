import { html } from "@web/helpers/webComponents";

export class LoginComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }
        const element: HTMLElement = html`
        <div>
          <h2>Login</h2>
                <label for="email">email adress:</label>
                <input type="email" id="emailInput" name=""> 
                <label for="password">password:</label>
                <input type="password" id="passwordInput" name=""> 
                <button id="submitLogin">Log in</button>
                <div id="error"></div>
                </div>
           `;
        this.shadowRoot.append(element);
        const emailInputElement: HTMLInputElement = this.shadowRoot.querySelector("#emailInput")!;
        const passwordInputElement: HTMLInputElement = this.shadowRoot.querySelector("#passwordInput")!;
        const submitLoginButton: HTMLButtonElement = this.shadowRoot.querySelector("#submitLogin")!;
        submitLoginButton.addEventListener("click", async () => {
            const emailInputValue: string = emailInputElement.value;
            const passwordInputValue: string = passwordInputElement.value;
            const response: Response = await fetch("http://localhost:3001/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: emailInputValue,
                    password: passwordInputValue,
                }),
            });
            if (response.ok) {
                const data: { userId: number } = await response.json() as { userId: number };
                console.log(" Inloggen gelukt! Gebruiker ID:", data.userId);
                window.location.href = "/index.html";
            }
            else {
                const error: { error: string } = await response.json() as { error: string };
                console.error(" Fout bij inloggen:", error.error);
                const errorElement: HTMLDivElement = this.shadowRoot!.querySelector("#error")!;
                errorElement.textContent = error.error;
                errorElement.style.color = "red";
            }
            passwordInputElement.value = "";
            emailInputElement.value = "";
        });
    }
}
window.customElements.define("webshop-login", LoginComponent);
