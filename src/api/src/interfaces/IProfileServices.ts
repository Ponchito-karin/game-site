import { User } from "@shared/types";

@Interface

/* interface for the ProfileService.
 * Defines the contract for retrieving and updating user profile data.
 */
export abstract class IProfileService {
    /**
     * Retrieves a user profile based on the given user ID.
     *
     * @param userId - The unique identifier of the user.
     * @returns A promise that resolves with the user profile.
     */
    public abstract getUserProfile(userId: number): Promise<User>;

    /**
     * Updates a user profile with the provided data.
     *
     * @param updateData - The updated user data to persist.
     * @returns A promise that resolves once the update is completed.
     */
    public abstract updateUserProfile(updateData: User): Promise<void>;
}
