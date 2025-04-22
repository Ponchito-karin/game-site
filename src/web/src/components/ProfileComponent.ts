import { html } from "@web/helpers/webComponents";
import { User } from "@shared/types";
import { WebshopEvent } from "@web/enums/WebshopEvent";
import { UserService } from "../services/UserService";
import { WebshopEventService } from "@web/services/WebshopEventService";

/**
 * ProfileComponent for editing and saving user profile data
 */
export class ProfileComponent extends HTMLElement {
    private _user: User | null = null;
    private _editing = false;
    private _webshopEventService: WebshopEventService = new WebshopEventService();
    private _userService: UserService = new UserService();

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.loadUser().catch((error: unknown) => {
            if (error instanceof Error) {
                console.error("Error loading user data:", error.message);
            }
            else {
                console.error("An unknown error occurred during loading user data");
            }
            this.showError("Failed to fetch user data");
        });
    }

    private async loadUser(): Promise<void> {
        await new Promise(resolve => setTimeout(resolve, 0));

        this._user = {
            id: "123",
            name: "John Doe",
            email: "john@example.com",
        };

        this.render();
    }

    private handleEdit(): void {
        this._editing = true;
        this.render();
    }

    private handleChange(e: Event): void {
        const target: HTMLInputElement = e.target as HTMLInputElement;
        if (this._user) {
            this._user = { ...this._user, [target.name]: target.value };
        }
    }

    private async handleSave(): Promise<void> {
        if (!this._user) return;

        try {
            await this._userService.updateUser(this._user.id, {
                name: this._user.name,
                email: this._user.email,
            });

            this._webshopEventService.dispatchEvent(WebshopEvent.Profile, this._user);

            this._editing = false;
            this.render();
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.error("Error saving user data:", error.message);
            }
            else {
                console.error("An unknown error occurred during saving user data");
            }
            this.showError("Failed to save user data");
        }
    }

    private showError(message: string): void {
        if (this.shadowRoot) {
            const errorElement: HTMLParagraphElement = document.createElement("p");
            errorElement.textContent = message;
            errorElement.style.color = "red";
            this.shadowRoot.appendChild(errorElement);
        }
    }

    private render(): void {
        if (!this.shadowRoot) return;

        this.shadowRoot.innerHTML = "";

        if (!this._user) {
            this.shadowRoot.appendChild(html`<p>Loading user data...</p>`);
            return;
        }

        const element: HTMLElement = html`
            <div>
                <div id="result"></div>

                <div>
                    <label for="name">Name</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        .value=${this._user.name}
                        ?disabled=${!this._editing}
                        @input=${(e: Event) => this.handleChange(e)}
                    />

                    <label for="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        .value=${this._user.email}
                        ?disabled=${!this._editing}
                        @input=${(e: Event) => this.handleChange(e)}
                    />
                </div>

                <div>
                    ${this._editing
                        ? html`<button @click=${() => this.handleSave()}>Save</button>`
                        : html`<button @click=${() => this.handleEdit()}>Edit</button>`
                    }
                </div>
            </div>
        `;

        this.shadowRoot.appendChild(element);
    }
}

window.customElements.define("webshop-profile", ProfileComponent);
