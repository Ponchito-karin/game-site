import { RegisterRequest, RegisterResponse } from "@shared/types";

/**
 * Service for communicating with the registration API endpoints.
 */
export class RegisterService {
    /**
     * Sends a registration request to the API.
     * @param registrationData The registration data.
     * @returns A promise resolving to the API response.
     */
    public async register(registrationData: RegisterRequest): Promise<RegisterResponse> {
        const response: Response = await fetch(`${VITE_API_URL}register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(registrationData),
            credentials: "include",
        });

        const data: RegisterResponse = await response.json() as unknown as RegisterResponse;

        // Handle non-2xx responses
        if (!response.ok) {
            console.error("Registration API error:", data.message);
            return data; // Return the error response from the API
        }

        return data; // Return the success response
    }

    public catch(error: { message: unknown }): { success: boolean; message: string } {
        console.error("Network or unexpected error during registration:", error);
        // Return a generic error response in case of network issues or parsing errors
        return {
            success: false,
            message: `An error occurred during registration: ${error instanceof Error ? error.message : JSON.stringify(error)}`,
        };
    }
}
