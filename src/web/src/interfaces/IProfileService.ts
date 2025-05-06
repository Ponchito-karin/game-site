import { User } from "@shared/types";

/**
 * Interface that defines the contract for a frontend profile service.
 *
 * This service is responsible for retrieving, rendering, and updating
 * user profile data within a web component or other UI logic.
 */
export abstract class IProfileService {
    /**
     * Loads the profile data of the currently authenticated user.
     *
     * @returns A Promise that resolves to a {@link User} object containing user data.
     */
    public abstract loadProfile(): Promise<User>;

    /**
     * Renders the given user profile data in the UI.
     *
     * @param user - A {@link User} object containing the user's profile data to display.
     */
    public abstract renderUserProfile(user: User): void;

    /**
     * Handles the update event for user profile changes, such as form submission.
     *
     * @param event - The {@link Event} object triggered by the user action.
     * @returns A Promise that resolves once the update process is complete.
     */
    public abstract handleUpdateUser(event: Event): Promise<void>;
}
