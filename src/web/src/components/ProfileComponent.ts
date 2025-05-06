import { html, css } from "@web/helpers/webComponents";
import { UserService } from "@web/services/UserService";

/**
 * CSS styles applied to the profile component.
 * Provides layout, typography, and form styling for a user profile page.
 */
const styles: string = css`
h1 {
    text-align: center;
    color: #373E98;
}


.main-content {
    flex-grow: 1; 
    padding: 0 2rem 2rem 2rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.profile-container {
    background-color: #f5f5f5;
    padding: 2.5rem;
    margin: 2rem auto;
    display: flex;
    min-height: 56vh;
    flex-direction: column;
    align-items: flex-start;
    border-radius: 1rem;
    width: 450px;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    font-family: Arial, sans-serif;
    box-sizing: border-box;
}

.profile-container h2 {
    color: #373E98;
    margin-bottom: 1rem;
    font-size: 1.5rem;
}

#updateUserForm {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.profile-field {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    margin-bottom: 1rem;
}

.profile-field p {
    margin-top: 0.5rem;
    color: #555;
}

.profile-field label {
    font-weight: bold;
    color: #333;
    margin-bottom: 0.25rem;
}

.profile-field input {
    width: 100%;
    padding: 0.5rem;
    border-radius: 0.25rem;
    border: 1px solid #ccc;
    font-size: 1rem;
}

button {
    background-color: #373E98;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    cursor: pointer;
    font-size: 1rem;
    transition: background-color 0.3s ease;
    margin-top: 1rem;
}

button:hover {
    background-color: #2c317a;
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
            <h1>My profile</h1>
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
