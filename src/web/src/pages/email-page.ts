import { WebshopEmailComponent } from "@web/components/EmailComponent";
import type { User, Orders, Product } from "@shared/types";

const mockUser: User = {
    customerId: 14,
    firstName: "Judith",
    lastName: "Tester",
    email: "judith.rodriguez.martin@hva.nl",
    countryName: "Spain",
    postcode: "1012BA",
    city: "Madrid",
    street_name: "Hama",
    street_number: "66",
};

const mockProducts: Product[] = [
    {
        sku: 1,
        title: "The detective",
        price: 19.99,
        thumbnail: "https://img.freepik.com/free-vector/detective-board-illustration_23-2148539787.jpg",
        images: [],
        description_md: "A thrilling mystery.",
        description_html: "<p>A thrilling mystery about a private investigator in New York.</p>",
        url: "",
        authors: [],
        tags: [],
    },
    {
        sku: 2,
        title: "The mental hospital",
        price: 19.99,
        thumbnail: "https://images.pexels.com/photos/7515597/pexels-photo-7515597.jpeg?auto=compress&cs=tinysrgb&h=300",
        images: [],
        description_md: "Psychological horror.",
        description_html: "<p>An eerie exploration into the unknown inside a forgotten asylum.</p>",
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
