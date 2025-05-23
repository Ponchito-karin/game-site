import { html, css } from "@web/helpers/webComponents";
import { UserService } from "@web/services/UserService";
import { User } from "@shared/types";

/**
 * CSS styles applied to the profile component.
 * Provides layout, typography, and form styling for a user profile page.
 */
const styles: string = css`
:host {
    display: block;
    padding: 2rem 1rem;
    box-sizing: border-box;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f5f7fa;
    min-height: 100vh;
}

.profile-container {
    max-width: 880px;
    margin: 0 auto;
    background-color: white;
    border-radius: 1rem;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 2rem;
    border: 3px solid #ECAE20;
    transition: all 0.3s ease-in-out;
}

.profile-sidebar {
    background-color: #373E98;
    color: white;
    padding: 2rem 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25rem;
}

.profile-sidebar h2 {
    font-size: 1.5rem;
    font-weight: 600;
    text-align: center;
}

.profile-sidebar p {
    font-size: 0.95rem;
    text-align: center;
    color: #dcdcdc;
}

.profile-content {
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
}

.profile-content h1 {
    color: #191A23;
    font-size: 1.75rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    border-bottom: 2px solid #ECAE20;
    padding-bottom: 0.25rem;
    width: fit-content;
}

.profile-field {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.profile-field label {
    font-size: 1rem;
    font-weight: 600;
    color: #444;
}

.profile-field input {
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    border: 1px solid #ccc;
    background-color: #f9f9f9;
    font-size: 1rem;
    color: #333;
    transition: border-color 0.2s ease;
}

.profile-field input:focus {
    outline: none;
    border-color: #ECAE20;
    background-color: #ffffff;
}

button {
    align-self: flex-start;
    background-color: #ECAE20;
    color: #191A23;
    border: none;
    padding: 0.75rem 2rem;
    border-radius: 0.5rem;
    font-size: 1rem;
    margin-top: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

button:hover {
    background-color: #c79818;
    transform: translateY(-2px);
}

.error-message {
    background-color: #ffe0e0;
    color: #b00020;
    padding: 0.75rem 1rem;
    border-left: 4px solid #b00020;
    border-radius: 0.5rem;
    font-weight: 600;
    font-size: 0.95rem;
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
    private shadow: ShadowRoot;

    public constructor() {
        super();
        this.shadow = this.attachShadow({ mode: "open" });
    }

    public connectedCallback(): void {
        this.renderLoading();
        void this.loadUserData();
    }

    private renderLoading(): void {
        this.shadow.innerHTML = `<style>${styles}</style><p>Profile is loading...</p>`;
    }

    private async loadUserData(): Promise<void> {
        try {
            const tempContainer: HTMLDivElement = document.createElement("div");
            const userService: UserService = new UserService(tempContainer);
            const user: User = await userService.loadProfile();

            this.render(user);
        }
        catch (_error) {
            this.shadow.innerHTML = `
                <style>${styles}</style>
                <div class="error-message">Failed trying to load user's profile data.</div>`;
            console.error(`Error loading user data: ${_error}`);
        }
    }

    /**
     * Renders the profile component layout including styles and container element.
     * Delegates user profile logic to the UserService, passing the container as target.
     */
    private render(user: User): void {
        const element: HTMLElement = html`
            <div>
                <style>${styles}</style>
                <div class="profile-container">
                    <div class="profile-sidebar">
                        <h2>${user.firstName} ${user.lastName}</h2>
                        <p>${user.email}</p>
                    </div>
                    <div class="profile-content">
                        <h1>Profielinformatie</h1>
                        <div id="profileContainer"></div>
                    </div>
                </div>
            </div>
        `;

        // Clear existing shadow DOM content and append the new, full profile HTML.
        this.shadow.innerHTML = "";
        this.shadow.appendChild(element);

        const container: HTMLElement | null = this.shadow.querySelector("#profileContainer");

        if (container) {
            new UserService(container);
        }
    }
}

// Define the custom element for the browser.
window.customElements.define("webshop-profile", ProfileComponent);
