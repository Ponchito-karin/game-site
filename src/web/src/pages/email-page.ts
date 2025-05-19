import { WebshopEmailComponent } from "@web/components/EmailComponent";
import type { User, Orders, Product } from "@shared/types";

const mockUser: User = {
    customerId: 14,
    firstName: "Judith",
    lastName: "Tester",
    email: "judith.rodriguez.martin@hva.com",
    countryName: "",
};

const mockProducts: Product[] = [
    {
        sku: "p1", title: "The detective", price: 19.99,
        thumbnail: "",
        images: [],
        description_md: "",
        description_html: "",
        url: "",
        authors: [],
        tags: [],
    },
    {
        sku: "p2", title: "The mental hospital", price: 19.99,
        thumbnail: "",
        images: [],
        description_md: "",
        description_html: "",
        url: "",
        authors: [],
        tags: [],
    },
];

const mockOrder: Orders = {
    orderId: 123,
    sku: "ORDER2025-TEST001",
    products: mockProducts,
    totalAmount: "39.98",
    customerId: 14,
    orderDate: 0,
    discountId: 0,
};

window.addEventListener("DOMContentLoaded", async () => {
    const emailElement: WebshopEmailComponent = document.querySelector("webshop-email") as WebshopEmailComponent;

    if (emailElement instanceof WebshopEmailComponent) {
        await emailElement.sendConfirmation(mockUser, mockOrder);
        console.log("Email test triggered");
    }
    else {
        console.error("<webshop-email> component not found");
    }
});
