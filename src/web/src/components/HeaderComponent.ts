import { html, css } from "@web/helpers/webComponents";

export class HeaderComponent extends HTMLElement {
    private navElement: HTMLElement | null = null;
    private toggleButton: HTMLButtonElement | null = null;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
        this.setupEventListeners(); // Setup event listeners after rendering
    }

    private render(): void {
        if (!this.shadowRoot) {
            return;
        }

        // Create style element and set its textContent using the css helper
        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
        :host {
          display: block;
        }
      
        .site-header {
          background-color: #ffffff;
          color: #191A23;
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
          transition: box-shadow 0.3s ease;
        }
      
        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
      
        .header-left {
          flex-grow: 1;
        }
      
        .logo {
          height: 75px;
          vertical-align: middle;
        }
      
        .menu-toggle {
          display: block;
          background: none;
          border: none;
          font-size: 2rem;
          color: #191A23;
          cursor: pointer;
          padding: 0.5rem;
          margin-left: 1rem;
          transition: color 0.3s ease;
        }
      
        .menu-toggle:hover,
        .menu-toggle.is-active {
          color: #ECAE20;
        }
      
        .header-nav {
          display: none;
          width: 100%;
          text-align: center;
          padding-top: 1rem;
          border-top: 1px solid rgba(25, 26, 35, 0.1);
          margin-top: 1rem;
        }
      
        .header-nav.is-open {
          display: block;
        }
      
        .header-nav ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
      
        .header-nav li {
          margin-bottom: 1rem;
        }
      
        .header-nav a {
          text-decoration: none;
          color: #191A23;
          font-weight: 500;
          font-size: 1.1rem;
          padding: 0.5rem 1.2rem;
          border-radius: 6px;
          transition: all 0.3s ease;
        }
      
        .header-nav a:hover {
          color: #373E98;
          background-color: rgba(55, 62, 152, 0.1);
        }
      
        .auth-buttons-mobile {
          display: flex;
          justify-content: center;
          gap: 0.8rem;
          margin-top: 1rem;
        }
      
        .auth-buttons-desktop {
          display: none;
        }
      
        /* Desktop styles */
        @media (min-width: 768px) {
          .site-header {
            flex-wrap: nowrap;
            padding: 1rem 3rem;
          }
      
          .header-top {
            width: auto;
          }
      
          .menu-toggle {
            display: none;
          }
      
          .header-nav {
            display: flex !important;
            width: auto;
            padding: 0;
            margin-top: 0;
            border-top: none;
            justify-content: center;
            flex-grow: 1;
          }
      
          .header-nav ul {
            display: flex;
            gap: 2rem;
          }
      
          .header-nav li {
            margin-bottom: 0;
          }
      
          .auth-buttons-mobile {
            display: none;
          }
      
          .auth-buttons-desktop {
            display: flex;
            gap: 1rem;
            margin-left: 2rem;
          }
        }
      
        /* Buttons */
        button {
          padding: 0.7rem 1.5rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 500;
          transition: background-color 0.3s ease, color 0.3s ease;
        }
      
        .auth-buttons-mobile button,
        .auth-buttons-desktop button {
          background-color: #373E98;
          color: #ffffff;
        }
      
        .auth-buttons-mobile button:hover,
        .auth-buttons-desktop button:hover {
          background-color: #2a317a;
        }
      
        .auth-buttons-desktop button:last-child {
          background-color: #ECAE20;
          color: #191A23;
        }
      
        .auth-buttons-desktop button:last-child:hover {
          background-color: #d49a1c;
        }
      `;

        // Define the HTML structure using the html helper
        const htmlElement: HTMLElement = html`
            <header class="site-header">
                <div class="header-top">
                     <div class="header-left">
                          <img src="../assets/css/images/logo.png" alt="Webshop Logo" class="logo">
                     </div>
                     <button class="menu-toggle" aria-label="Toggle navigation">
                         &#9776; </button>
                </div>
                <nav class="header-nav">
                    <ul>
                        <li><a href="/index.html">Home</a></li>
                        <li><a href="/example.html">Example</a></li>
                    </ul>
                     <div class="auth-buttons-mobile">
                          <button>Login</button>
                          <button>Sign Up</button>
                     </div>
                </nav>
                 <div class="auth-buttons-desktop">
                      <button>Login</button>
                      <button>Sign Up</button>
                 </div>
            </header>
        `;

        // Clear existing content
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        // Append style and HTML elements
        this.shadowRoot.append(styleElement, htmlElement); // Append both elements

        // Get references after elements are added to the DOM
        this.navElement = this.shadowRoot.querySelector(".header-nav");
        this.toggleButton = this.shadowRoot.querySelector(".menu-toggle");
    }

    private setupEventListeners(): void {
        if (this.toggleButton && this.navElement) {
            this.toggleButton.addEventListener("click", () => {
                this.navElement?.classList.toggle("is-open");
                this.toggleButton?.classList.toggle("is-active");
            });
        }
    }
}

window.customElements.define("webshop-header", HeaderComponent);
