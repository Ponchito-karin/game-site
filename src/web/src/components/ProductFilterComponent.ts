import { html, css } from "@web/helpers/webComponents";

export class ProductFilterComponent extends HTMLElement {
    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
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
      
        .filter-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 1.5rem;
          padding: 1.5rem 2rem;
          background-color: #ECAE20;
          border-bottom: 2px solid #ECAE20;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          border-radius: 12px;
          margin: 2rem;
        }
      
        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-width: 200px;
          flex: 1;
        }
      
        .filter-group label {
          font-weight: 600;
          font-size: 0.95rem;
          color: #191A23;
        }
      
        .filter-row select,
        .filter-row input[type="text"] {
          padding: 0.6rem 0.75rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
          background-color:  #f5f5f5;
          color: #191A23;
          transition: border 0.3s ease, box-shadow 0.3s ease;
        }
      
        .filter-row select:focus,
        .filter-row input[type="text"]:focus {
          border-color: #373E98;
          outline: none;
          box-shadow: 0 0 0 3px rgba(55, 62, 152, 0.15);
          background-color: #fff;
        }
      
        .filter-row input[type="text"]::placeholder {
          color: #aaa;
        }
      
        /* Hover effect */
        .filter-row select:hover,
        .filter-row input[type="text"]:hover {
          background-color: #fff;
        }
      
        /* Responsive Styling */
        @media (max-width: 768px) {
          .filter-row {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
      
          .filter-group {
            width: 100%;
          }
      
          .filter-row select,
          .filter-row input[type="text"] {
            width: 100%;
            box-sizing: border-box;
          }
        }
      `;

        // Define the HTML structure using the html helper
        const htmlElement: HTMLElement = html`
            <div class="filter-row">
                <div class="filter-group">
                    <label for="category-select">Category:</label>
                    <select id="category-select">
                        <option value="">All Categories</option>
                        <option value="Categories 1">Categories 1</option>
                        <option value="Categories 2">Categories 2</option>
                        <option value="Categories 3">Categories 3</option>
                        </select>
                </div>

                <div class="filter-group">
                    <label for="search-input">Search:</label>
                    <input type="text" id="search-input" placeholder="Search products...">
                </div>

                <div class="filter-group">
                    <label for="filter-select">Filter:</label>
                    <select id="filter-select">
                        <option value="">No Filter</option>
                        <option value="price-low-high">Price: Low to High</option>
                        <option value="price-high-low">Price: High to Low</option>
                        <option value="newest">Newest Arrivals</option>
                        </select>
                </div>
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

// Define the custom element
window.customElements.define("webshop-product-filter", ProductFilterComponent);
