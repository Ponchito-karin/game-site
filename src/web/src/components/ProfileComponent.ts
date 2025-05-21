import { html, css } from "@web/helpers/webComponents";
import { UserService } from "@web/services/UserService";

/**
 * CSS styles applied to the profile component.
 * Provides layout, typography, and form styling for a user profile page.
 */
const styles: string = css`
h1 {
    text-align: center;
    color: #ECAE20;
    font-size: 1.75rem;
    font-weight: 600;
    margin-bottom: 1rem;
}

.profile-container {
    background-color: #373E98;
    border: 4px solid #ECAE20;
    padding: 2.5rem 2rem;
    color: white;
    margin: 2rem auto;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-height: 56vh;
    border-radius: 0.75rem;
    width: 100%;
    max-width: 480px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    box-sizing: border-box;
}


.profile-field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.profile-field label {
    font-size: 0.95rem;
    font-weight: 600;
    color: #ffffff;
    text-align: left;
}

.profile-field input {
    font-size: 1rem;
    font-weight: 500;
    color: #ffffff;
    background-color: transparent;
    border: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.3);
    padding: 0.4rem 0;
    outline: none;
    transition: all 0.2s ease;
}

button {
    align-self: center;
    background-color: #ECAE20;
    color: #191A23;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 0.375rem;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.3s ease;
    margin-top: 1rem;
}

button:hover {
    background-color: #c49109;
}

.error-message {
    color: #b00020;
    background-color: #ffe0e0;
    padding: 10px;
    border-radius: 5px;
    margin-bottom: 1rem;
    font-weight: bold;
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
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

    /**
     * Renders the profile component layout including styles and container element.
     * Delegates user profile logic to the UserService, passing the container as target.
     */
    public render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const element: HTMLElement = html`
        <div>
            <style>${styles}</style>
            <h1>Profile</h1>
            <div id="profileContainer" class="profile-container">
            </div>
        </div>
        `;

        this.shadowRoot.firstChild?.remove();
        this.shadowRoot.appendChild(element);

        const container: HTMLElement = this.shadowRoot.querySelector("#profileContainer")!;
        new UserService(container);
    }
}

// Define the custom element for the browser
window.customElements.define("webshop-profile", ProfileComponent);
