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

.profile-field {
    margin-bottom: 1rem;
}

.profile-field label {
    font-weight: bold;
    color: #333;
}

.profile-field p {
    margin: 0.2rem 0 0 0;
    color: #555;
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
