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
    font-size: 2rem;
    margin-bottom: 2rem;
}

.profile-container {
    background-color: #373E98;
    border: 4px solid #ECAE20;
    padding: 2rem 2.5rem;
    color: white;
    margin: 2rem auto;
    display: flex;
    flex-direction: column;
    min-height: 56vh;
    gap: 2rem;
    border-radius: 1rem;
    width: 100%;
    max-width: 500px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    box-sizing: border-box;
}

#userProfileDisplay p,
.profile-field {
    margin: 0.5rem 0;
    font-size: 1.05rem;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    padding-bottom: 0.25rem;
}

#userProfileDisplay strong,
.profile-field label {
    flex: 1;
    font-weight: bold;
    color: white;
    text-align: left;
    font-size: 1.05rem;
}

#userProfileDisplay p span,
.profile-field input {
    flex: 2;
    text-align: right;
    font-size: 1.05rem;
    color: white;
    background-color: transparent;
    border: none;
    outline: none;
    padding: 0;
    font-weight: 500;
}

#updateUserForm {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

button {
    align-self: center;
    background-color: #ECAE20;
    color: #191A23;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.3s ease;
    margin-top: 1rem;
}

button:hover {
    background-color: #b07d05;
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
