import { html, css } from "@web/helpers/webComponents";

export class NavigationComponent extends HTMLElement {
    private navElement: HTMLElement | null = null;
    private toggleButton: HTMLButtonElement | null = null;
    private _hasSession: boolean = false;

    public connectedCallback(): void {
        // Check session status before rendering
        this._checkSessionStatus();

        this.attachShadow({ mode: "open" });
        this.render();
        this.setupEventListeners(); // Setup event listeners after rendering
    }

    private _checkSessionStatus(): void {
        // Check if the 'session' cookie exists
        const cookies: string[] = document.cookie.split(";");
        this._hasSession = cookies.some(cookie => cookie.trim().startsWith("session="));
        console.log("Session status checked:", this._hasSession);
    }

    private _logout(): void {
        console.log("Attempting to log out...");
        // Set the session cookie to expire immediately
        document.cookie = "session=; Max-Age=0; path=/";
        console.log("Session cookie deleted.");
        // Redirect to the homepage page after logout
        window.location.href = "/index.html";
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
          gap: 1rem;
        }

        .header-left {
          flex-grow: 1;
        }

        /* Container for mobile cart and menu toggle */
        .header-right-icons {
            display: flex;
            align-items: center;
            gap: 1rem; 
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
          transition: color 0.3s ease;
        }

        .menu-toggle:hover,
        .menu-toggle.is-active {
          color: #ECAE20;
        }

        /* Styles for the cart icon */
        .cart-icon {
            display: flex; 
            align-items: center;
            justify-content: center;
            text-decoration: none; 
            color: #191A23; 
            padding: 0.5rem; 
            transition: color 0.3s ease;
        }

        .cart-icon:hover {
            color: #373E98; 
        }

        .cart-icon svg {
            width: 24px; 
            height: 24px;
            display: block;
        }

        .profile-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        color: #191A23;
        padding: 0.5rem;
        transition: color 0.3s ease;
        }

        .profile-icon:hover {
            color: #373E98;
        }

        .profile-icon svg {
            width: 24px;
            height: 24px;
            display: block;
            stroke-width: 2; 
            margin: 0 auto;
        }

        .profile-wrapper {
  position: relative;
  display: inline-block;
}

.profile-dropdown {
  display: none;
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  background-color: #ffffff;
  min-width: 120px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  z-index: 99;
  padding: 0.5rem;
  border-radius: 6px;
}


.profile-wrapper:hover .profile-dropdown {
  display: block;
}

.logout-button-dropdown {
  width: 100%;
  background-color: #373E98;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  text-align: left;
  cursor: pointer;
  border-radius: 4px;
  font-size: 0.9rem;
}

.logout-button-dropdown:hover {
  background-color: #2a317a;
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
          align-items: center; 
          gap: 1rem;
        }

        /* Responsive styles */
        @media (min-width: 768px) {
          .site-header {
            flex-wrap: nowrap;
            padding: 1rem 3rem;
          }

          .header-top {
              width: auto;
              gap: 2rem; 
          }

          .header-right-icons {
            display: none;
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

        .auth-buttons-desktop button.primary,
        .auth-buttons-mobile button.primary {
          background-color: #ECAE20;
          color: #191A23;
        }

        .auth-buttons-desktop button.primary:hover,
        .auth-buttons-mobile button.primary:hover {
          background-color: #d49a1c;
        }
        `;

        const htmlContent: HTMLElement = html`
            <header class="site-header">
                <div class="header-top">
                    <div class="header-left">
                        <img src="../assets/css/images/logo.png" alt="Webshop Logo" style="cursor: pointer;" class="logo" onclick="window.location.href='/index'">
                    </div>
                    <div class="header-right-icons">
                        ${this._hasSession
                            ? html`
                                <div class="profile-wrapper">
                                    <a href="/profile.html" class="profile-icon" aria-label="Profile Page">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 24 24" class="feather feather-user-circle">
                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14.2a8.2 8.2 0 0 1-6.8-3.6c.03-2.27 4.53-3.5 6.8-3.5s6.77 1.23 6.8 3.5a8.2 8.2 0 0 1-6.8 3.6z"/>
                                        </svg>
                                    </a>
                                <div class="profile-dropdown">
                                    <button class="logout-button-dropdown">Logout</button>
                                </div>
                    </div>                                
                            </a>
                            <a href="/shoppingCart.html" class="cart-icon cart-icon-mobile" aria-label="Shopping Cart">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-shopping-cart"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            </a>
                        `
                        : ""}
                        <button class="menu-toggle" aria-label="Toggle navigation">
                            &#9776;
                        </button>
                    </div>
                </div>
                <nav class="header-nav">
                    <ul>
                        <li><a href="/index.html">Home</a></li>
                        <li><a href="/product-page.html">Games</a></li>
                    </ul>
                    ${this._hasSession
                        ? html`
                            <div class="auth-buttons-mobile">
                                <button class="logout-button primary">Logout</button>
                            </div>
                          `
                        : html`
                            <div class="auth-buttons-mobile">
                                <a href="/login.html"><button>Login</button></a>
                                <a href="/register.html"><button class="primary">Sign Up</button></a>
                            </div>
                          `}
                </nav>
                ${this._hasSession
                    ? html`
                        <div class="auth-buttons-desktop">
                          <div class="profile-wrapper">
                            <a href="/profile.html" class="profile-icon" aria-label="Profile Page">
                              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 24 24" class="feather feather-user-circle">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14.2a8.2 8.2 0 0 1-6.8-3.6c.03-2.27 4.53-3.5 6.8-3.5s6.77 1.23 6.8 3.5a8.2 8.2 0 0 1-6.8 3.6z"/>
                              </svg>
                            </a>
                            <div class="profile-dropdown">
                              <button class="logout-button-dropdown">Logout</button>
                            </div>
                          </div>
                            <a href="/shoppingCart.html" class="cart-icon cart-icon-desktop" aria-label="Shopping Cart">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-shopping-cart"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            </a>
                            <button class="logout-button primary">Logout</button>
                        </div>
                      `
                    : html`
                        <div class="auth-buttons-desktop">
                            <a href="/login.html"><button>Login</button></a>
                            <a href="/register.html"><button class="primary">Sign Up</button></a>
                            <a href="/shoppingCart.html" class="cart-icon cart-icon-desktop" aria-label="Shopping Cart">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-shopping-cart"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            </a>
                        </div>
                      `}
            </header>
        `;

        // Clear existing content
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        // Append style and HTML elements
        this.shadowRoot.append(styleElement, htmlContent);

        // Get references after elements are added to the DOM
        this.navElement = this.shadowRoot.querySelector(".header-nav");
        this.toggleButton = this.shadowRoot.querySelector(".menu-toggle");
    }

    private setupEventListeners(): void {
        if (!this.shadowRoot) return;

        const logoutButtons: NodeListOf<Element> = this.shadowRoot.querySelectorAll(".logout-button, .logout-button-dropdown");
        logoutButtons.forEach(btn => {
            btn.addEventListener("click", () => this._logout());
        });

        // Andere event listeners zoals menu toggle
        this.toggleButton = this.shadowRoot.querySelector(".menu-toggle");
        if (this.toggleButton) {
            this.toggleButton.addEventListener("click", () => {
                this.navElement = this.shadowRoot?.querySelector(".header-nav") as HTMLElement | null;
                this.navElement?.classList.toggle("is-open");
                this.toggleButton?.classList.toggle("is-active");
            });
        }
    }
}

window.customElements.define("webshop-navigation", NavigationComponent);
