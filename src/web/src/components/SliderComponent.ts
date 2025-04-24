import { html, css } from "@web/helpers/webComponents";

export class SliderComponent extends HTMLElement {
    // Slider properties
    private sliderContainer: HTMLElement | null = null;
    private slides: NodeListOf<HTMLElement> | null = null;
    private prevButton: HTMLButtonElement | null = null;
    private nextButton: HTMLButtonElement | null = null;
    private currentSlideIndex: number = 0; // Index of the first visible slide
    private slidesPerPage: number = 1; // How many slides are visible at once (will be calculated)

    // Keep track of event listeners to remove them later if needed
    private resizeListener: (() => void) | null = null;
    private prevButtonListener: (() => void) | null = null;
    private nextButtonListener: (() => void) | null = null;

    public connectedCallback(): void {
        this.attachShadow({ mode: "open" });
        this.render();
        // Delay setupSlider slightly to ensure elements are fully rendered and have dimensions
        requestAnimationFrame(() => {
            this.setupSlider();
            this.addResizeListener(); // Add resize listener after setup
        });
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
        // Clear element references
        this.sliderContainer = null;
        this.slides = null;
        this.prevButton = null;
        this.nextButton = null;
        this.resizeListener = null;
        this.prevButtonListener = null;
        this.nextButtonListener = null;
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
        .slide button:hover {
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
        // Define the HTML structure using the html helper
        const htmlElement: HTMLElement = html`
            <div class="product-slider">
                <div class="slider-wrapper">
                     <div class="slides-container">
                         <div class="slide"><h3>Product 1</h3><p>Description of product 1.</p><button>View Details</button></div>
                         <div class="slide"><h3>Product 2</h3><p>Description of product 2.</p><button>View Details</button></div>
                         <div class="slide"><h3>Product 3</h3><p>Description of product 3.</p><button>View Details</button></div>
                         <div class="slide"><h3>Product 4</h3><p>Description of product 4.</p><button>View Details</button></div>
                         <div class="slide"><h3>Product 5</h3><p>Description of product 5.</p><button>View Details</button></div>
                         <div class="slide"><h3>Product 6</h3><p>Description of product 6.</p><button>View Details</button></div>
                          <div class="slide"><h3>Product 7</h3><p>Description of product 7.</p><button>View Details</button></div>
                         </div>
                </div>
                <div class="slider-controls">
                    <button class="prev-button" aria-label="Previous Slide">&#10094;</button> <button class="next-button" aria-label="Next Slide">&#10095;</button> </div>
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
        // Determine how many slides to show based on current container width or window width
        // Using window.innerWidth for simplicity to match CSS media queries
        const width: number = window.innerWidth;
        if (width >= 992) {
            return 3; // 3 slides on large screens
        }
        else if (width >= 768) {
            return 2; // 2 slides on medium screens
        }
        else {
            return 1; // 1 slide on small screens
        }
    }

    private updateSliderPosition(): void {
        if (!this.sliderContainer || !this.slides || this.slides.length === 0) {
            return;
        }

        const totalSlides: number = this.slides.length;
        this.slidesPerPage = this.getSlidesPerPage(); // Recalculate slides per page on every update

        // Handle case where total slides are less than or equal to slides per page
        if (totalSlides <= this.slidesPerPage) {
            this.currentSlideIndex = 0; // Always show the first slide
        }
        else {
            // Clamp currentSlideIndex to prevent showing empty space at the end
            // The last valid starting index is totalSlides - slidesPerPage
            const maxIndex: number = totalSlides - this.slidesPerPage;
            this.currentSlideIndex = Math.max(0, Math.min(this.currentSlideIndex, maxIndex));
            // console.log(`[Slider] Clamped index: ${this.currentSlideIndex}, maxIndex: ${maxIndex}`);
        }

        // Calculate the pixel offset for the transform
        // Getting the computed gap style from the element
        const slidesContainerStyle: CSSStyleDeclaration = getComputedStyle(this.sliderContainer);
        // Use a fallback '0px' and ensure parsing to number
        const gap: number = parseFloat(slidesContainerStyle.gap || "0px");

        // Get the width of a single slide AFTER CSS min-width and flex has been applied
        const slideWidth: number = this.slides[0].offsetWidth || 0;

        const totalShift: number = this.currentSlideIndex * (slideWidth + gap);
        console.log(`[SliderComponent] Update: Index=${this.currentSlideIndex}, PerPage=${this.slidesPerPage}, SlideWidth=${slideWidth}, Gap=${gap}, TotalShift=${totalShift}`);

        this.sliderContainer.style.transform = `translateX(-${totalShift}px)`;

        // Update button states
        if (this.prevButton && this.nextButton) {
            const totalPossibleIndexes: number = totalSlides - this.slidesPerPage;

            // Disable 'Prev' button if we are at the very first slide(s)
            this.prevButton.disabled = this.currentSlideIndex <= 0;

            // Disable 'Next' button if we are at the last possible starting index
            this.nextButton.disabled = this.currentSlideIndex >= totalPossibleIndexes;

            // Hide controls entirely if total slides <= slides per page
            const controls: HTMLElement | null = this.shadowRoot?.querySelector(".slider-controls") as HTMLElement | null;
            if (controls) {
                if (totalSlides <= this.slidesPerPage) {
                    controls.style.display = "none";
                }
                else {
                    controls.style.display = "flex"; // Or block, depending on control layout
                }
            }
        }
    }

    private setupSlider(): void {
        console.log("[SliderComponent] Setting up slider...");
        if (!this.shadowRoot) {
            console.error("[SliderComponent] Shadow root not found during setup!");
            return;
        }

        // Get references to slider elements
        this.sliderContainer = this.shadowRoot.querySelector(".slides-container");
        this.slides = this.shadowRoot.querySelectorAll(".slide");
        this.prevButton = this.shadowRoot.querySelector(".prev-button");
        this.nextButton = this.shadowRoot.querySelector(".next-button");

        if (!this.sliderContainer || this.slides.length === 0 || !this.prevButton || !this.nextButton) {
            console.warn("[SliderComponent] Slider elements not found or no slides. Hiding slider.");
            // Hide the entire slider if elements are missing
            const sliderElement: HTMLElement | null = this.shadowRoot.querySelector(".product-slider");
            if (sliderElement) sliderElement.style.display = "none";
            return;
        }

        console.log(`[SliderComponent] Found ${this.slides.length} slides.`);

        // Add event listeners for navigation buttons
        // Store listeners to remove them later if needed
        // Remove previous listeners if they exist (important for resize handling if setup is re-called)
        if (this.prevButtonListener && this.nextButtonListener) {
            this.prevButton.removeEventListener("click", this.prevButtonListener);
            this.nextButton.removeEventListener("click", this.nextButtonListener);
        }

        this.prevButtonListener = () => {
            const slidesToMove: number = this.getSlidesPerPage();
            console.log(`[SliderComponent] Prev button clicked. Current index: ${this.currentSlideIndex}, slidesToMove: ${slidesToMove}`);
            if (this.currentSlideIndex > 0) {
                // Move back by slidesToMove, but not past the first slide (index 0)
                this.currentSlideIndex = Math.max(0, this.currentSlideIndex - slidesToMove);
                console.log(`[SliderComponent] New index (Prev): ${this.currentSlideIndex}`);
                this.updateSliderPosition();
            }
            else {
                console.log("[SliderComponent] Already at the beginning.");
            }
        };

        this.nextButtonListener = () => {
            const slidesToMove: number = this.getSlidesPerPage();
            const totalSlides: number = this.slides!.length;
            const maxIndex: number = totalSlides - slidesToMove; // The largest valid starting index
            console.log(`[SliderComponent] Next button clicked. Current index: ${this.currentSlideIndex}, slidesToMove: ${slidesToMove}, maxIndex: ${maxIndex}`);

            // Check if we can move forward by slidesToMove
            if (this.currentSlideIndex + slidesToMove < totalSlides) {
                this.currentSlideIndex += slidesToMove;
                console.log(`[SliderComponent] New index (Next - full step): ${this.currentSlideIndex}`);
            }
            else if (this.currentSlideIndex < maxIndex) {
                // If a full step goes past the end, snap to the last valid index
                this.currentSlideIndex = maxIndex;
                console.log(`[SliderComponent] New index (Next - snap to end): ${this.currentSlideIndex}`);
            }
            else {
                console.log("[SliderComponent] Already at the end.");
            }
            this.updateSliderPosition();
        };

        this.prevButton.addEventListener("click", this.prevButtonListener);
        this.nextButton.addEventListener("click", this.nextButtonListener);

        // Initialize slider position and button states
        this.updateSliderPosition();
        console.log("[SliderComponent] Setup complete.");
    }

    // Add resize listener to handle responsiveness
    private addResizeListener(): void {
        // Remove previous listener if it exists
        if (this.resizeListener) {
            window.removeEventListener("resize", this.resizeListener);
        }

        this.resizeListener = () => {
            // Recalculate slides per page and update position when window resizes
            console.log("[SliderComponent] Window resized. Updating slider position.");
            this.updateSliderPosition();
        };
        window.addEventListener("resize", this.resizeListener);
    }
}

// Define the custom element for the slider
window.customElements.define("webshop-slider", SliderComponent);
