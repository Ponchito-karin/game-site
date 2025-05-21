import { User } from "@shared/types";
import { IProfileService } from "@web/interfaces/IProfileService";

/**
 * Service responsible for managing user profile operations on the client side.
 *
 * Implements methods to load, render, and update the user's profile.
 */
export class UserService implements IProfileService {
    private _profileView: HTMLElement;

    /**
     * Constructs the UserService and immediately attempts to load the user profile.
     *
     * @param profileView - The DOM element where the profile should be rendered.
     */
    public constructor(profileView: HTMLElement) {
        this._profileView = profileView;
        this.loadProfile().catch((_error: unknown) => {
            console.error("error");
        });
    }

    /**
     * Fetches the user's session and profile data from the backend.
     *
     * If the session is missing or the profile request fails, it updates the DOM accordingly.
     * On success, it renders the profile in the view.
     *
     * @returns A promise that resolves with the loaded user data.
     */
    public async loadProfile(): Promise<User> {
        const sessionCheck: Response = await fetch(`${VITE_API_URL}session`, {
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        });

        if (!sessionCheck.ok) {
            console.warn("No sessions found = profile is not retrieved");
            this._profileView.innerHTML = "<p>Log in to see your profile.</p>";
        }

        const response: Response = await fetch(`${VITE_API_URL}user`, {
            credentials: "include",
        });

        if (!response.ok) {
            console.error("Error trying to retrieve user's information:", response.status, response.statusText);
            this._profileView.innerHTML = "<p>Login to see your profile's information.</p>";
        }

        const responseData: { user: User } = await response.json() as { user: User };
        const user: User = responseData.user;

        this.renderUserProfile(user);
        return user;
    }

    /**
     * Renders the user profile details and an editable form in the provided view container.
     *
     * @param user - The user data to display.
     */
    public renderUserProfile(user: User): void {
        this._profileView.innerHTML = ` 
    <div id="userProfileDisplay">
        <p><strong>First Name:</strong> <span>${user.firstName}</span></p>
        <p><strong>Last Name:</strong> <span>${user.lastName}</span></p>
        <p><strong>E-mailadres:</strong> <span>${user.email}</span></p>
        <p><strong>Postoce:</strong> <span>${user.postcode}</span></p>
        <p><strong>City:</strong> <span>${user.city}</span></p>
        <p><strong>Street name:</strong> <span>${user.street_name}</span></p>
        <p><strong>Street Number:</strong> <span>${user.street_number}</span></p>
        <p><strong>Country:</strong> <span>${user.countryName}</span></p>

        <button id="editProfileBtn">Edit</button>
    </div>
    <form id="updateUserForm" style="display: none;">
        <div class="profile-field">
            <label for="firstName">First Name:</label>
            <input type="text" id="firstName" name="firstName" value="${user.firstName}" />
        </div>
        <div class="profile-field">
            <label for="lastName">Last Name:</label>
            <input type="text" id="lastName" name="lastName" value="${user.lastName}" />
        </div>
        <div class="profile-field">
            <label for="email">E-mailadres:</label>
            <input type="email" id="email" name="email" value="${user.email}" />
        </div>
        <div class="profile-field">
            <label for="postcode">Postcode:</label>
            <input type="text" id="postcode" name="postcode" value="${user.postcode}" />
        </div>
         <div class="profile-field">
            <label for="city">City:</label>
            <input type="text" id="city" name="city" value="${user.city}" />
        </div>
         <div class="profile-field">
            <label for="street_name">Street name:</label>
            <input type="text" id="street_name" name="street_name" value="${user.street_name}" />
        </div>
         <div class="profile-field">
            <label for="street_number">Street number:</label>
            <input type="text" id="street_number" name="street_number" value="${user.street_number}" />
        </div>
         <div class="profile-field">
            <label for="country">Country:</label>
            <input type="text" id="country" name="country" value="${user.countryName}" />
        </div>
        <button type="submit">Save</button>
    </form>
`;

        const editButton: HTMLButtonElement = this._profileView.querySelector("#editProfileBtn") as HTMLButtonElement;
        const form: HTMLFormElement = this._profileView.querySelector("#updateUserForm") as HTMLFormElement;

        editButton.addEventListener("click", () => {
            const profileDisplay: HTMLElement = this._profileView.querySelector("#userProfileDisplay") as HTMLElement;
            profileDisplay.style.display = "none";
            form.style.display = "block";
        });

        form.addEventListener("submit", this.handleUpdateUser.bind(this));
    }

    /**
     * Handles the submission of the profile update form.
     *
     * Sends a PUT request to the backend to update the user's profile,
     * and re-renders the view with the updated data upon success.
     *
     * @param event - The form submission event.
     */
    public async handleUpdateUser(event: Event): Promise<void> {
        event.preventDefault();

        const form: HTMLFormElement = event.target as HTMLFormElement;
        const formData: FormData = new FormData(form);

        const updatedUser: {
            firstName: FormDataEntryValue;
            lastName: FormDataEntryValue;
            email: FormDataEntryValue;
            postcode: FormDataEntryValue;
            city: FormDataEntryValue;
            street_name: FormDataEntryValue;
            street_number: FormDataEntryValue;
            countryName: FormDataEntryValue;
        } = {
            firstName: formData.get("firstName") ?? "",
            lastName: formData.get("lastName") ?? "",
            email: formData.get("email") ?? "",
            postcode: formData.get("postcode") ?? "",
            city: formData.get("city") ?? "",
            street_name: formData.get("street_name") ?? "",
            street_number: formData.get("street_number") ?? "",
            countryName: formData.get("country") ?? "",
        };

        try {
            const response: Response = await fetch(`${VITE_API_URL}user`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(updatedUser),
            });

            if (!response.ok) {
                console.error("Failed to update user:", response.statusText);
                alert("Failed to update profile.");
                return;
            }

            const responseData: { user: User } = await response.json() as { user: User };
            const user: User = responseData.user;
            this.renderUserProfile(user);
            console.log("Updated user data:", updatedUser);
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.error("Error updating user:", error.message);
            }
            else {
                console.error("Error updating user:", error);
            }
            alert("Something went wrong while updating your profile.");
        }
    }
}
