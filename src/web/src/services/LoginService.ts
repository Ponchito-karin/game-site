/** export class LoginService {
    public async loginRender(): Promise<void> {
        const emailInputElement: HTMLInputElement = this.shadowRoot.querySelector("#emailInput");
        const passwordInputElement: HTMLInputElement = this.shadowRoot.querySelector("#passwordInput");
        const submitLoginButton: HTMLButtonElement = this.shadowRoot.querySelector("#submitLogin");
        submitLoginButton.addEventListener("click", async () => {
            const emailInputValue: string = emailInputElement.value;
            const passwordInputValue: string = passwordInputElement.value;
            passwordInputElement.value = "";
            emailInputElement.value = "";
        });
    }
}
**/
