/**
 * Represents a session
 */
export type SessionResponse = {
    /** ID of the session */
    sessionId: string;
};

/**
 * Represents the data required for user registration.
 */
export type RegisterRequest = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    countryName: string;
    postcode: string;
    city: string;
    street_name: string;
    street_number: string;
    state?: string;
};

/**
 * Represents the response after a successful registration.
 */
export type RegisterResponse = {
    success: boolean;
    customerId?: number;
    message?: string;
    sessionId?: string;
};

/**
 * Interface of products in database
 */
export interface Product {
    sku: string;
    title: string;
    thumbnail: string;
    images: string[];
    description_md: string;
    description_html: string;
    url: string;
    authors: string[];
    tags: string[];
    price: number;
}

/**
 * Interface of reviews from the games
 */
export interface Reviews {
    sku: string;
    author: string;
    review_html: string;
}

export interface BillingAddress  {
    name: string;
    street: string;
    houseNumber: string;
    postalCode: string;
    email: string;
}

export type User = {
    customerId: number;
    firstName: string;
    lastName: string;
    email: string;
    postcode: string;
    city: string;
    street_name: string;
    street_number: string;
    street_number: string;
    countryName: string;
    state?: string;
};


export type UpdateUserBody = {
    firstName: string;
    lastName: string;
    email: string;
    postcode: string;
    city: string;
    street_name: string;
    street_number: string;
    street_number: string;
    countryName: string;
    state?: string;
};

export type UpdateUserResponse = {
    success: boolean;
    message?: string;
    user?: User; 
};

export interface CartItem {
    sku: string; // Unieke identifier voor het product
    title: string; // Naam van het product
    price: string; // Prijs van het product als string, je kunt ook number gebruiken afhankelijk van je data
    thumbnail: string; // Een array van afbeeldings-URL's van het product
};

export interface PaymentResponse {
  paymentUrl: string;
}
/**
 * Represents the response after a login.
 */
export type LoginResponse = {
    userId: number;
};

/**
 * Interface of ZipcodeApiResponse
 */
export interface ZipcodeApiResponse {
    countryCode: string;
    postalCode: string;
    houseNumber: string;
    street: string;
    city: string;
    state: string;
    [key: string]: unknown;
};
/**
 * Interface of ZipcodeApiRequest
 */
export interface ZipcodeApiRequest {
    countryCode: string;
    postalCode: string;
    houseNumber: string;
};
/**
 * Interface of Country
 */
export interface Country {
    id: number;
    name: string;
    code: string;
};

export interface Orders {
    products: Product[];
    orderId: number;
    customerId: number;
    totalAmount: string;
    orderDate: number;
    discountId: number;
    sku: string;
}
