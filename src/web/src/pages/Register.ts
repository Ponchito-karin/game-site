import { html, css } from "@web/helpers/webComponents";
import "@web/components/NavigationComponent";
import "@web/components/FooterComponent";
import "@web/components/RegistrationFormComponent";

export class RegisterPageComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) return;

        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
             .page-container {
                 display: flex;
                 flex-direction: column;
                 min-height: 100vh;
             }
             .main-content {
                 flex-grow: 1;
                 padding: 2rem;
                 box-sizing: border-box;
             }
        `;

        // Structure the page using the html helper and include components
        const htmlElement: HTMLElement = html`
            <div class="page-container">
                <webshop-navigation></webshop-navigation>
                <main class="main-content">
                    <webshop-registration-form></webshop-registration-form>
                </main>
                <webshop-footer></webshop-footer>
            </div>
        `;

        // Clear existing content and append new
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        this.shadowRoot.append(styleElement, htmlElement);
    }
}

// Define the custom element
window.customElements.define("webshop-page-register", RegisterPageComponent);
