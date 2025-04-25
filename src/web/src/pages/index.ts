import "@web/components/SliderComponent";
import "@web/components/NavigationComponent";
import "@web/components/FooterComponent";
import "@web/components/ProductFilterComponent";
import "@web/components/WelcomeComponent";
import "@web/components/LoginComponent";
import { WebshopEvent } from "@web/enums/WebshopEvent";
import { html, css } from "@web/helpers/webComponents";

import { WebshopEventService } from "@web/services/WebshopEventService";

export class IndexPageComponent extends HTMLElement {
    private _webshopEventService: WebshopEventService = new WebshopEventService();

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });

        // NOTE: This is just an example event, remove it!
        this._webshopEventService.addEventListener<string>(WebshopEvent.Welcome, message => {
            console.log(`Welcome event triggered: ${message}`);
        });

        this.render();
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        // Create style element for page layout and intro section styles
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
             @media (max-width: 768px) {
                 .main-content {
                     padding: 0 1rem 1rem 1rem;
                     gap: 1.5rem;
                 }
             }

            /* --- Styles for the Intro Section --- */
            .intro-section {
                background-color: #373E98;
                color: white;
                padding: 4rem 2rem;
                text-align: center;
                box-sizing: border-box;
                border-radius: 12px;
            }

            .intro-section h2 {
                color: #ECAE20;
                margin-top: 0;
                font-size: 2.5rem;
                margin-bottom: 1rem;
            }

            .intro-section p {
                font-size: 1.2rem;
                line-height: 1.6;
                max-width: 800px;
                margin: 0 auto 2rem auto;
            }

            .intro-section button {
                background-color: #ECAE20;
                color: #191A23;
                border: none;
                padding: 1rem 2rem;
                cursor: pointer;
                border-radius: 5px;
                font-size: 1.1rem;
                font-weight: bold;
                transition: background-color 0.3s ease, transform 0.1s ease;
            }

            .intro-section button:hover {
                background-color: #d49b1e;
                transform: translateY(-2px);
            }

             .intro-section button:active {
                 transform: translateY(0);
             }

            /* Responsive Styles*/
            @media (max-width: 768px) {
                .intro-section {
                    padding: 3rem 1rem;
                }

                .intro-section h2 {
                    font-size: 2rem;
                }

                .intro-section p {
                    font-size: 1rem;
                     margin: 0 auto 1.5rem auto;
                }

                 .intro-section button {
                     padding: 0.8rem 1.5rem;
                     font-size: 1rem;
                 }
            }
        `;

        // Structure the page with header, filter row, intro section, slider component and footer
        const htmlElement: HTMLElement = html`
            <div class="page-container">
                <webshop-navigation></webshop-navigation>
                <webshop-product-filter></webshop-product-filter>
                <main class="main-content">
                    <div class="intro-section">
                        <h2>Discover Amazing Games!</h2>
                        <p>
                        Welcome to the LucaStars Webshop!
                        Discover a world of exciting games tailored to your interests. Browse through our categories or use the search bar to quickly find exactly what you're looking for.
                        </p>
                        <button>Shop Now</button>
                    </div>
                    <webshop-slider></webshop-slider>
                    <!-- <webshop-welcome></webshop-welcome> -->
                    <webshop-product></webshop-product>
                    <webshop-product></webshop-product>
                    </main>
                <webshop-footer></webshop-footer>
                
            </div>
        `;

        // Clear existing content
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        // Append style and HTML elements
        this.shadowRoot.append(styleElement, htmlElement);
    }
}

window.customElements.define("webshop-page-index", IndexPageComponent);
