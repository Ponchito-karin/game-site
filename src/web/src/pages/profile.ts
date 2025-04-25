import "@web/components/NavigationComponent";
import "@web/components/ProfileComponent";
import "@web/components/FooterComponent";
import { css, html } from "@web/helpers/webComponents";

export class ProfilePageComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }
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

        this.shadowRoot.firstChild?.remove();
        this.shadowRoot.append(element);
    }
}

window.customElements.define("webshop-page-profile", ProfilePageComponent);
