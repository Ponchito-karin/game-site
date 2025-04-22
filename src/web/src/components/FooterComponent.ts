import { html, css } from "@web/helpers/webComponents";

export class FooterComponent extends HTMLElement {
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
        :host {
          display: block;
        }
      
        .site-footer {
          background-color: #191A23;
          color:  rgba(255, 255, 255, 0.6);
          padding: 2.5rem 1rem 2rem;
          text-align: center;
          box-sizing: border-box;
          font-size: 0.95rem;
          box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.2);
        }
      
        .site-footer p {
          margin: 0 0 0.5rem;
          color: rgba(255, 255, 255, 0.85);
          font-size: 1rem;
          font-weight: 400;
        }
      
        .site-footer div {
          margin-top: 0.75rem;
        }
      
        .site-footer a {
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          margin: 0 0.75rem;
          font-weight: 500;
          transition: color 0.3s ease, text-decoration 0.3s ease;
        }
      
        .site-footer a:hover {
          color: #ECAE20;
          text-decoration: underline;
        }
      
        @media (min-width: 768px) {
          .site-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            text-align: left;
            padding: 2rem 3rem;
          }
      
          .site-footer p {
            margin: 0;
          }
      
          .site-footer div {
            margin-top: 0;
          }
        }
      `;

        const htmlElement: HTMLElement = html`
            <footer class="site-footer">
                <p>&copy; ${new Date().getFullYear()} LucaStars Webshop. All rights reserved.</p>
                <div>
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms of Service</a>
                </div>
            </footer>
        `;

        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }
        this.shadowRoot.append(styleElement, htmlElement);
    }
}

window.customElements.define("webshop-footer", FooterComponent);
