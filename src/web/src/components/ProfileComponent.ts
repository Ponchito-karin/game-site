import { html, css } from "@web/helpers/webComponents";
import { UserService } from "@web/services/UserService";

const styles: string = css`
h1 {
    text-align: center;
    color: #373E98;
}

.profile-container {
    background-color: #f5f5f5;
    padding: 2rem;
    margin: 2rem auto;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    border-radius: 1rem;
    width: 400px;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    font-family: Arial, sans-serif;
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

export class ProfileComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        this.render();
    }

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

window.customElements.define("webshop-profile", ProfileComponent);
