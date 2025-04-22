import "@web/components/NavigationComponent";
import "@web/components/ProfileComponent";
import { html } from "@web/helpers/webComponents";

export class ProfilePageComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        const element: HTMLElement = html`
            <div>
                <webshop-navigation></webshop-navigation>

                <div>
                    <h1>
                        Profile page
                    </h1>

                    <webshop-profile></webshop-profile>
                </div>
            </div>
        `;

        this.shadowRoot.firstChild?.remove();
        this.shadowRoot.append(element);
    }
}

window.customElements.define("webshop-page-profile", ProfilePageComponent);
