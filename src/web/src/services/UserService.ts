import { User, UpdateUserResponse } from "@shared/types";

declare const VITE_API_URL: string;

/**
 * Service responsible for managing user profile operations on the client side.
 *
 * Implements methods to load and update the user's profile.
 */
export class UserService {
    /**
     * Fetches the user's session and profile data from the backend.
     *
     * @returns A promise that resolves with the loaded user data.
     * @throws {Error} If session is missing or profile request fails.
     */
    public async loadProfile(): Promise<User> {
        const sessionCheck: Response = await fetch(`${VITE_API_URL}session`, {
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        });

        if (!sessionCheck.ok) {
            throw new Error("No active sessions found. Login to see your profile.");
        }

        const response: Response = await fetch(`${VITE_API_URL}user`, {
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("Cannot retrieve user's personal data.");
        }

        const responseData: { user: User } = await response.json() as { user: User };
        const user: User = responseData.user;

        return user;
    }

    /**
     * Handles the submission of the profile update data.
     *
     * Sends a PUT request to the backend to update the user's profile.
     *
     * @param updatedUser - The partial user data to update.
     * @returns A promise that resolves with an UpdateUserResponse indicating success or failure.
     */
    public async handleUpdateUser(updatedUser: Partial<User>): Promise<UpdateUserResponse> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}user`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(updatedUser),
            });

            const responseData: { success: boolean; message?: string; user?: User } = await response.json() as {
                success: boolean;
                message?: string;
                user?: User;
            };

            if (!response.ok) {
                return {
                    success: false,
                    message: responseData.message || "Failed to update profile. Please try again.",
                };
            }

            return {
                success: true,
                message: responseData.message || "Profile updated successfully!",
                user: responseData.user,
            };
        }
        catch (error: unknown) {
            console.error("Error during profile update:", error);
            const errorMessage: string = error instanceof Error ? error.message : "Unknown error occurred during update.";
            return {
                success: false,
                message: `An unexpected error occurred: ${errorMessage}`,
            };
        }
    }
}
