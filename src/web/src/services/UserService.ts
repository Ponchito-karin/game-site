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
            this.showError("There is an error trying to load profile.");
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
        this.clearError();

        const sessionCheck: Response = await fetch(`${VITE_API_URL}session`, {
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        });

        if (!sessionCheck.ok) {
            this.showError("No found active sessions. Login to see your profile.");
            this._profileView.innerHTML = "<p>Login to see your profile.</p>";
            throw new Error("No active session.");
        }

        const response: Response = await fetch(`${VITE_API_URL}user`, {
            credentials: "include",
        });

        if (!response.ok) {
            this.showError("Cannot retrieve user's personal data.");
            this._profileView.innerHTML = "<p>Cannot retrieve user's personal data</p>";
            throw new Error("Error retrieving user's info.");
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
    <div id="errorMessage"></div>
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
        this.clearError();

        const form: HTMLFormElement = event.target as HTMLFormElement;
        const formData: FormData = new FormData(form);

        const firstName: string = formData.get("firstName")?.toString().trim() ?? "";
        const lastName: string = formData.get("lastName")?.toString().trim() ?? "";
        const email: string = formData.get("email")?.toString().trim() ?? "";
        const postcode: string = formData.get("postcode")?.toString().trim() ?? "";
        const city: string = formData.get("city")?.toString().trim() ?? "";
        const street_name: string = formData.get("street_name")?.toString().trim() ?? "";
        const street_number: string = formData.get("street_number")?.toString().trim() ?? "";
        const countryName: string = formData.get("country")?.toString().trim() ?? "";

        const nameRegex: RegExp = /^[A-Za-zÀ-ÿ' ]+$/;
        const numberRegex: RegExp = /^[0-9]+$/;

        if (!nameRegex.test(firstName)) {
            this.showError("First name cannot contain numbers or special characters.");
            return;
        }
        if (!nameRegex.test(lastName)) {
            this.showError("Last name cannot contain numbers or special characters.");
            return;
        }
        if (!nameRegex.test(street_name)) {
            this.showError("Street name cannot contain numbers or special characters.");
            return;
        }
        if (!numberRegex.test(street_number)) {
            this.showError("Street number must contain digits only.");
            return;
        }
        if (!nameRegex.test(countryName)) {
            this.showError("Country name cannot contain numbers or special characters.");
            return;
        }
        if (!nameRegex.test(city)) {
            this.showError("City name cannot contain numbers or special characters.");
            return;
        }

        const updatedUser: {
            firstName: string;
            lastName: string;
            email: string;
            postcode: string;
            city: string;
            street_name: string;
            street_number: string;
            countryName: string;
        } = {
            firstName,
            lastName,
            email,
            postcode,
            city,
            street_name,
            street_number,
            countryName,
        };

        try {
            const response: Response = await fetch(`${VITE_API_URL}user`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(updatedUser),
            });

            if (!response.ok) {
                this.showError("Email address is already in used");
                return;
            }

            const responseData: { user: User } = await response.json() as { user: User };
            this.renderUserProfile(responseData.user);
        }
        catch (error: unknown) {
            console.error("Error during profile update:", error);
            this.showError("There is an error when trying to update user's profile.");
        }
    }

    private showError(message: string): void {
        const errorDiv: Element | null = this._profileView.querySelector("#errorMessage");
        if (errorDiv) {
            errorDiv.innerHTML = `<p class="error-message">${message}</p>`;
        }
    }

    private clearError(): void {
        const errorDiv: Element | null = this._profileView.querySelector("#errorMessage");
        if (errorDiv) {
            errorDiv.innerHTML = "";
        }
    }
}
