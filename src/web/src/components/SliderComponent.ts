import { html, css } from "@web/helpers/webComponents";
import { ProductService } from "@web/services/ProductService";
import { Product } from "@shared/types";

export class SliderComponent extends HTMLElement {
    // Slider properties
    private sliderContainer: HTMLElement | null = null;
    private slides: NodeListOf<HTMLElement> | null = null;
    private prevButton: HTMLButtonElement | null = null;
    private nextButton: HTMLButtonElement | null = null;
    private currentSlideIndex: number = 0;
    private slidesPerPage: number = 1;

    private resizeListener: (() => void) | null = null;
    private prevButtonListener: (() => void) | null = null;
    private nextButtonListener: (() => void) | null = null;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render(); // Render the basic slider structure (container, controls)

        document.addEventListener("product-added", event => {
            this.handleProductAdded(event as CustomEvent<{ title: string }>);
        });
        // Load and render products asynchronously
        // Use requestAnimationFrame to ensure shadow DOM is ready before querying elements
        requestAnimationFrame(() => {
            void this.loadAndRenderProducts(); // Call the method
            this.addResizeListener(); // Add resize listener after initial setup
        });
    }

    private handleProductAdded(event: CustomEvent<{ title: string }>): void {
        const { title } = event.detail;
        this.showFeedback(`Product ${title} is added to your cart`);
    }

    public showFeedback(message: string): void {
        if (!this.shadowRoot) return;

        const feedback: HTMLElement = this.shadowRoot.querySelector(".feedback") as HTMLElement;
        if (feedback instanceof HTMLElement) {
            feedback.textContent = message;
            feedback.classList.add("show");

            // Verberg na 3 seconden
            setTimeout(() => {
                feedback.classList.remove("show");
            }, 3000);
        }
    }

    public disconnectedCallback(): void {
        console.log("[SliderComponent] DisconnectedCallback: Cleaning up listeners");
        if (this.resizeListener) {
            window.removeEventListener("resize", this.resizeListener);
        }
        if (this.prevButton && this.prevButtonListener) {
            this.prevButton.removeEventListener("click", this.prevButtonListener);
        }
        if (this.nextButton && this.nextButtonListener) {
            this.nextButton.removeEventListener("click", this.nextButtonListener);
        }
        this.shadowRoot?.querySelectorAll(".order-button").forEach(_button => {

        });
        // Clear element references
        this.sliderContainer = null;
        this.slides = null; // Clear the NodeList
        this.prevButton = null;
        this.nextButton = null;
        this.resizeListener = null;
        this.prevButtonListener = null;
        this.nextButtonListener = null;
    }

    // async method to fetch and render the products
    private async loadAndRenderProducts(): Promise<void> {
        console.log("[SliderComponent] Loading and rendering products...");
        if (!this.shadowRoot) {
            console.error("[SliderComponent] Shadow root not attached!");
            return;
        }

        const productViewElement: HTMLElement = document.createElement("div");
        const productService: ProductService = new ProductService(productViewElement);
        const allProducts: Product[] | undefined = await productService.fetchProducts();

        if (!allProducts || allProducts.length === 0) {
            console.warn("[SliderComponent] No products fetched or list is empty. Hiding slider.");
            // Optionally hide the entire slider if no products are available
            const sliderElement: Element | null = this.shadowRoot.querySelector(".product-slider");
            if (sliderElement) {
                (sliderElement as HTMLElement).style.display = "none";
            }
            return;
        }

        // Get the last 8 products
        const productsToDisplay: Product[] = allProducts.slice(Math.max(0, allProducts.length - 8));
        console.log(`[SliderComponent] Displaying ${productsToDisplay.length} latest products.`);

        // Get the container for slides in the shadow DOM
        this.sliderContainer = this.shadowRoot.querySelector(".slides-container");
        if (!this.sliderContainer) {
            console.error("[SliderComponent] Slider container (.slides-container) not found in shadow DOM!");
            const sliderElement: Element | null = this.shadowRoot.querySelector(".product-slider");
            if (sliderElement) {
                (sliderElement as HTMLElement).style.display = "none";
            }
            return;
        }

        // Clear any existing hardcoded slides
        this.sliderContainer.innerHTML = "";

        // Render the fetched products dynamically
        productsToDisplay.forEach(product => {
            const shortDescriptionProduct: string = productService.shortDescriptionProduct(product.description_html, 2); // Use the service helper
            const productSlideHtml: HTMLElement = html`
                 <div class="slide clickable" data-sku="${product.sku}">
                     <img class="product-image" src="${product.thumbnail}" alt="${product.title}" />
                     <h3>${product.title}</h3>
                     <p>${shortDescriptionProduct}</p>
                     <div class="price-button"> <span class="price">€${product.price}</span> <button class="order-button" data-sku="${product.sku}">Put in cart</button> </div>
                 </div>
             `;

            if (productSlideHtml instanceof HTMLElement) {
                this.sliderContainer!.appendChild(productSlideHtml);
                // Optionally add a click listener to the buy button here
                const orderButton: HTMLButtonElement = productSlideHtml.querySelector(".order-button") as HTMLButtonElement;
                orderButton.addEventListener("click", async event => {
                    event.stopPropagation();
                    const button: HTMLButtonElement = event.currentTarget as HTMLButtonElement;
                    const productSku: string | null = button.getAttribute("data-sku");

                    if (productSku) {
                        console.log("Product sku:", productSku);

                        // Verstuur sku naar backend:
                        try {
                            console.log("Verstuur naar backend:", productSku);
                            const response: Response = await fetch(`${VITE_API_URL}cart/add`, {
                                method: "POST",
                                credentials: "include",
                                headers: {
                                    "Content-Type": "application/json",
                                },
                                body: JSON.stringify({ sku: productSku }),
                            });

                            if (!response.ok) {
                                console.error("Fout bij toevoegen aan winkelwagen:", await response.text());
                            }
                            if (response.ok) {
                                const productevent: CustomEvent<{
                                    title: string;
                                }> = new CustomEvent("product-added", {
                                    detail: { title: product.title },
                                });
                                document.dispatchEvent(productevent);
                            }
                        }
                        catch (error) {
                            console.error("Netwerkfout bij toevoegen aan winkelwagen:", error);
                        }
                    }
                });
            }
            else {
                console.error("html helper did not return an HTMLElement.");
            }

            const clickableElement: HTMLElement | null = this.sliderContainer!.querySelector(`[data-sku="${product.sku}"]`);
            clickableElement?.addEventListener("click", () => {
                window.location.href = `/product-detail-page.html?sku=${product.sku}`;
            });
        });

        // After rendering the slides, update the NodeList and setup the slider
        this.slides = this.shadowRoot.querySelectorAll(".slide");
        this.setupSlider(); // Now call setupSlider to initialize mechanics
        console.log("[SliderComponent] Products rendered and slider setup complete.");
    }

    private render(): void {
        if (!this.shadowRoot) {
            console.error("[SliderComponent] Shadow root not attached!");
            return;
        }

        // Create style element
        const styleElement: HTMLStyleElement = document.createElement("style");
        styleElement.textContent = css`
        .product-slider {
            position: relative;
            width: 100%;
            overflow: hidden;
            background-color: #f0f2f5;
            padding: 2rem 0;
            box-sizing: border-box;
        }

        .slider-wrapper {
             width: 100%;
            overflow: hidden;
        }

        .slides-container {
            display: flex;
            transition: transform 0.5s ease-in-out;
            gap: 2rem;
            padding: 0 1rem;
        }

        .slide {
            flex-shrink: 0;
            box-sizing: border-box;
            padding: 2rem;
            background: #fff;
            border-radius: 1rem;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.08);
            text-align: left;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 280px;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            width: 50%;
            cursor: pointer;
        }

        .product-image {
        width: 100%;
        height: 300px;
        border-radius: 1rem;
        border: 2px solid #ECAE20;
        }

        .slide:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
        }

        .slide h3 {
            margin-top: 0;
            margin-bottom: 0.5rem;
            color: #373E98;
            font-size: 1.25rem;
        }

        .slide p {
            flex-grow: 1;
            margin: 0.5rem 0 1.5rem;
            color: #444;
        }

         .price-button {
             display: flex;
             justify-content: space-between;
             align-items: center;
             margin-top: auto;
             width: 100%;
         }

         .price {
             font-weight: bold;
             color: #ECAE20;
             font-size: 1.2rem;
         }

         /* Base style for buttons inside slide */
        .slide button {
            background: linear-gradient(135deg, #FBB040, #e89d0f);
            color: #191A23;
            border: none;
            padding: 0.75rem 1.25rem;
            cursor: pointer;
            border-radius: 6px;
            font-weight: bold;
            font-size: 0.95rem;
            transition: all 0.3s ease;
        }
         button.next-button {
            margin-right: 35px;
         }

         .order-button:hover {
             background: linear-gradient(135deg, #e89d0f, #FBB040); /* Reverse gradient on hover */
             opacity: 0.9;
             transform: scale(1.03);
         }

        .slider-controls {
            position: absolute;
            top: 50%;
            width: 100%;
            display: flex;
            justify-content: space-between;
            transform: translateY(-50%);
            padding: 0 1rem;
            z-index: 2;
        }

        .slider-controls button {
            background-color: rgba(0, 0, 0, 0.3);
            color: #fff;
            border: none;
            border-radius: 50%;
            width: 44px;
            height: 44px;
            font-size: 1.4rem;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }

        .slider-controls button:hover {
            background-color: rgba(0, 0, 0, 0.6);
        }

        .slider-controls button:disabled {
            opacity: 0.4;
            cursor: not-allowed;
        }

        .feedback {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background-color: #4BB543;
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: bold;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
            z-index: 1000;
        }

        .feedback.show {
            opacity: 1;
        }   

        /* Responsive Layout */
        @media (min-width: 992px) {
            .slide {
                min-width: calc((100% / 3) - (2rem * 2 / 3));
            }
        }

        @media (min-width: 768px) and (max-width: 991px) {
            .slide {
                min-width: calc((100% / 2) - (2rem / 2));
            }
        }

        @media (max-width: 767px) {
            .slide {
                min-width: 100%;
            }
        }
        `;

        // Define the basic HTML structure using the html helper
        const htmlElement: HTMLElement = html`
            <div class="product-slider">
                <div class="slider-wrapper">
                    <div class="slides-container">
                         </div>
                </div>
                <div class="slider-controls">
                    <button class="prev-button" aria-label="Previous Slide">&#10094;</button>
                    <button class="next-button" aria-label="Next Slide">&#10095;</button>
                </div>
                <div class="feedback">Item toegevoegd aan winkelmand!</div>
            </div>
        `;

        // Clear existing content
        while (this.shadowRoot.firstChild) {
            this.shadowRoot.removeChild(this.shadowRoot.firstChild);
        }

        // Append style and HTML elements
        this.shadowRoot.append(styleElement, htmlElement);
    }

    private getSlidesPerPage(): number {
        const width: number = window.innerWidth;
        if (width >= 992) {
            return 3;
        }
        else if (width >= 768) {
            return 2;
        }
        else {
            return 1;
        }
    }

    private updateSliderPosition(): void {
        // Re-query slides here in case they were dynamically added/removed
        this.slides = this.shadowRoot!.querySelectorAll(".slide");

        if (!this.sliderContainer || !this.slides.length) {
            console.warn("[SliderComponent] updateSliderPosition: Slider elements or slides missing.");
            const controls: HTMLElement | null = this.shadowRoot?.querySelector(".slider-controls") as HTMLElement | null;
            if (controls) controls.style.display = "none";
            return;
        }

        const totalSlides: number = this.slides.length;
        this.slidesPerPage = this.getSlidesPerPage();

        // If total slides are less than or equal to slides per page, reset index and hide controls
        if (totalSlides <= this.slidesPerPage) {
            this.currentSlideIndex = 0; // Always show the first slide
            const controls: HTMLElement | null = this.shadowRoot?.querySelector(".slider-controls") as HTMLElement | null;
            if (controls) controls.style.display = "none";
        }
        else {
            const maxIndex: number = totalSlides - this.slidesPerPage;
            // Clamp currentSlideIndex to prevent showing empty space at the end
            this.currentSlideIndex = Math.max(0, Math.min(this.currentSlideIndex, maxIndex));
            // console.log(`[Slider] Clamped index: ${this.currentSlideIndex}, maxIndex: ${maxIndex}`);
        }

        const slidesContainerStyle: CSSStyleDeclaration = getComputedStyle(this.sliderContainer);
        const gap: number = parseFloat(slidesContainerStyle.gap || "0px");

        const slideWidth: number = this.slides[0].offsetWidth || 0;
        if (slideWidth === 0) {
            console.warn("[SliderComponent] updateSliderPosition: Slide width is 0. Cannot calculate transform.");
            return;
        }

        const totalShift: number = this.currentSlideIndex * (slideWidth + gap);
        console.log(`[SliderComponent] Update: Index=${this.currentSlideIndex}, PerPage=${this.slidesPerPage}, TotalSlides=${totalSlides}, SlideWidth=${slideWidth}, Gap=${gap}, TotalShift=${totalShift}`);

        this.sliderContainer.style.transform = `translateX(-${totalShift}px)`;

        // Update button states
        if (this.prevButton && this.nextButton) {
            this.prevButton.disabled = this.currentSlideIndex <= 0;
            const lastPossibleIndex: number = totalSlides - this.slidesPerPage;
            this.nextButton.disabled = this.currentSlideIndex >= lastPossibleIndex;
        }
    }

    private setupSlider(): void {
        console.log("[SliderComponent] Setting up slider...");
        if (!this.shadowRoot) {
            console.error("[SliderComponent] Shadow root not found during setup!");
            // Hide the entire slider if shadow root is missing
            return;
        }

        // Get references to slider elements AFTER slides have been added
        this.sliderContainer = this.shadowRoot.querySelector(".slides-container");
        this.slides = this.shadowRoot.querySelectorAll(".slide"); // Query for the dynamically added slides
        this.prevButton = this.shadowRoot.querySelector(".prev-button");
        this.nextButton = this.shadowRoot.querySelector(".next-button");

        if (!this.sliderContainer || this.slides.length === 0 || !this.prevButton || !this.nextButton) {
            console.warn("[SliderComponent] Slider elements not found or no slides after rendering products. Hiding slider controls.");
            const controls: HTMLElement | null = this.shadowRoot.querySelector(".slider-controls");
            if (controls) controls.style.display = "none";
            return;
        }

        console.log(`[SliderComponent] Found ${this.slides.length} slides after loading products.`);

        // Add event listeners for navigation buttons
        if (this.prevButtonListener) { // Check for any existing listener
            this.prevButton.removeEventListener("click", this.prevButtonListener);
        }
        if (this.nextButtonListener) {
            this.nextButton.removeEventListener("click", this.nextButtonListener);
        }

        this.prevButtonListener = () => {
            const slidesToMove: number = this.getSlidesPerPage();
            // console.log(`[SliderComponent] Prev button clicked. Current index: ${this.currentSlideIndex}, slidesToMove: ${slidesToMove}`);
            // Move back by slidesToMove, but not past the first slide (index 0)
            this.currentSlideIndex = Math.max(0, this.currentSlideIndex - slidesToMove);
            console.log(`[SliderComponent] New index (Prev): ${this.currentSlideIndex}`);
            this.updateSliderPosition();
        };

        this.nextButtonListener = () => {
            const slidesToMove: number = this.getSlidesPerPage();
            const totalSlides: number = this.slides!.length;
            const maxIndex: number = totalSlides - this.slidesPerPage;

            let nextIndex: number = this.currentSlideIndex + slidesToMove;

            if (nextIndex > maxIndex) {
                nextIndex = maxIndex; // Snap to the last possible index
            }

            if (this.currentSlideIndex < maxIndex) {
                this.currentSlideIndex = nextIndex;
                console.log(`[SliderComponent] New index (Next): ${this.currentSlideIndex}`);
                this.updateSliderPosition();
            }
            else {
                console.log("[SliderComponent] Already at the end.");
            }
        };

        this.prevButton.addEventListener("click", this.prevButtonListener);
        this.nextButton.addEventListener("click", this.nextButtonListener);

        // Initialize slider position and button states
        this.updateSliderPosition();
        console.log("[SliderComponent] Setup complete.");
    }

    // Add resize listener to handle responsiveness
    private addResizeListener(): void {
        if (this.resizeListener) {
            window.removeEventListener("resize", this.resizeListener);
        }

        this.resizeListener = () => {
            console.log("[SliderComponent] Window resized. Updating slider position.");
            // Reset currentSlideIndex on resize - important if number of slides per page changes
            this.currentSlideIndex = 0;
            this.updateSliderPosition();
        };
        window.addEventListener("resize", this.resizeListener);
    }
}

// Define the custom element for the slider
window.customElements.define("webshop-slider", SliderComponent);
