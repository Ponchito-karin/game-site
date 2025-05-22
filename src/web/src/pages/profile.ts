import "@web/components/NavigationComponent";
import "@web/components/ProfileComponent";
import "@web/components/FooterComponent";
import { css, html } from "@web/helpers/webComponents";

/**
 * Web component representing the profile page layout.
 *
 * This component is responsible for rendering the profile view,
 * including navigation, profile content, and footer.
 */
export class ProfilePageComponent extends HTMLElement {
    /**
     * Lifecycle method called when the component is inserted into the DOM.
     * Initializes the shadow DOM and renders the component.
     */
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
    }

    /**
     * Renders the structure and styling of the profile page component
     * into the shadow DOM, including the navigation bar, profile view,
     * and footer section.
     */
    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        this.shadowRoot.innerHTML = "";

        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
            .page-container {
                display: flex;
                flex-direction: column;
                min-height: 100vh;
            }
            .main-content {
                flex-grow: 1;
                padding: 0 2rem 2rem 2rem;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 2rem;
            }
        `;

        const element: HTMLElement = html`
            <div class="page-container">
                <webshop-navigation></webshop-navigation>
                <main class="main-content">
                    <div>
                        <webshop-profile></webshop-profile>
                    </div>
                </main>
                <webshop-footer></webshop-footer>
            </div>
        `;

        this.shadowRoot.appendChild(styleElement);
        this.shadowRoot.appendChild(element);
    }
}

// Define the custom element for use in HTML.
window.customElements.define("webshop-page-profile", ProfilePageComponent);
