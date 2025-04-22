import { IProfileService } from "@api/interfaces/IProfileServices";
import { User } from "@shared/types";

/**
 * Service to handle user profile logic.
 */
export class ProfileService implements IProfileService {
    /**
     * Get the user profile by userId
     * @param userId - The ID of the user whose profile is to be retrieved.
     * @returns The user profile.
     */
    public async getUserProfile(userId: string): Promise<User> {
        const response: Response = await fetch(`/api/user/${userId}`);

        if (!response.ok) {
            throw new Error("User profile not found");
        }

        const user: User = await response.json() as User;
        return user;
    }

    /**
     * Update the user profile.
     * @param userId - The ID of the user whose profile is to be updated.
     * @param data - The data to be updated (e.g., name, email, etc.).
     * @returns The updated user profile.
     */
    public async updateUserProfile(userId: string, data: Partial<User>): Promise<User> {
        const response: Response = await fetch(`/api/user/${userId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!response.ok) throw new Error("Failed to update user profile");
        const user: User = await response.json() as User;
        return user;
    }
}
