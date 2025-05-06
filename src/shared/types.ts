/**
 * Represents a session
 */
export type SessionResponse = {
    /** ID of the session */
    sessionId: string;
};

/**
 * Represents a welcome message
 */
export type WelcomeResponse = {
    /** Contents of the welcome message */
    message: string;
};

/**
 * Represents a secret message
 */
export type SecretResponse = {
    /** ID of the session */
    sessionId: string;
    /** ID of the user */
    userId: string;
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

export interface Product {
    SKU: string;
    title: string;
    thumbnail: string;
    images: string[];
    description_md: string;
    description_html: string;
    url: string;
    authors: string[];
    tags: string[];
    price: number;
    Reviews?: [];
}

export interface Reviews {
    Author: string;
    ReviewMarkdown: string;
    ReviewHtml: string;
    Recommended: boolean;
    Created: number;
}

export type User = {
    customerId: number;
    firstName: string;
    lastName: string;
    email: string;
    countryName: string;
};

export type UpdateUserBody = {
    firstName: string;
    lastName: string;
    email: string;
    countryName: string;
};
