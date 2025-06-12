export class PaymentMethodService {
    private _view: HTMLElement;
    private _selectedMethod: string = "";

    public constructor(view: HTMLElement) {
        this._view = view;
    }

    public renderPaymentMethods(container: HTMLElement): void {
        container.innerHTML = "";

        const methods: string[] = ["iDEAL", "Creditcard", "PayPal"];

        methods.forEach(method => {
            const wrapper: HTMLDivElement = document.createElement("div");
            wrapper.className = "method-option";
            wrapper.textContent = method;

            wrapper.addEventListener("click", () => {
                // Verwijder 'active' van alle
                const allOptions: NodeListOf<Element> = container.querySelectorAll(".method-option");
                allOptions.forEach(option => option.classList.remove("active"));

                // Voeg 'active' toe aan huidige
                wrapper.classList.add("active");
                this._selectedMethod = method;

                console.log("Geselecteerde methode:", this._selectedMethod);

                this._view.dispatchEvent(
                    new CustomEvent("payment-method-selected", {
                        detail: { method: this._selectedMethod },
                        bubbles: true,
                        composed: true,
                    })
                );
            });

            container.appendChild(wrapper);
        });
    }

    public getSelectedMethod(): string {
        return this._selectedMethod;
    }
}

export class PaymentMethodService {
    private _view: HTMLElement;
    private _selectedMethod: string = "";

    public constructor(view: HTMLElement) {
        this._view = view;
        console.log("PaymentMethodService initialized for", this._view);
    }

    public renderPaymentMethods(container: HTMLElement): void {
        container.innerHTML = "";

        const methods: string[] = ["iDEAL", "Creditcard", "PayPal"];

        methods.forEach(method => {
            const wrapper: HTMLDivElement = document.createElement("div");
            wrapper.className = "method-option";
            wrapper.textContent = method;

            wrapper.addEventListener("click", () => {
                // Verwijder 'active' van alle
                const allOptions: NodeListOf<Element> = container.querySelectorAll(".method-option");
                allOptions.forEach(option => option.classList.remove("active"));

                // Voeg 'active' toe aan huidige
                wrapper.classList.add("active");
                this._selectedMethod = method;

                console.log("Geselecteerde methode:", this._selectedMethod);

                this._view.dispatchEvent(
                    new CustomEvent("payment-method-selected", {
                        detail: { method: this._selectedMethod },
                        bubbles: true,
                        composed: true,
                    })
                );
            });

            container.appendChild(wrapper);
        });
    }

    public getSelectedMethod(): string {
        return this._selectedMethod;
    }
}
