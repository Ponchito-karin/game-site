import { User } from "@shared/types";
import { IProfileService } from "@web/interfaces/IProfileService";

export class UserService implements IProfileService {
    private _profileView: HTMLElement;

    public constructor(profileView: HTMLElement) {
        this._profileView = profileView;
        void this.loadProfile();
    }

    public async loadProfile(): Promise<void> {
        try {
            const sessionCheck: Response = await fetch(`${VITE_API_URL}session`, {
                credentials: "include",
            });

            if (!sessionCheck.ok) {
                console.warn("No sessions found = profile is not retrieved");
                this._profileView.innerHTML = "<p>Log in to see your profile.</p>";
                return;
            }

            const response: Response = await fetch(`${VITE_API_URL}user`, {
                credentials: "include",
            });

            if (!response.ok) {
                console.error("Error trying to retrieve user's information:", response.status, response.statusText);
                this._profileView.innerHTML = "<p>Error trying to retrieve user's information.</p>";
                return;
            }

            const user: User = await response.json() as User;
            this.renderUserProfile(user);
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.error("internal error retrieving user:", error.message);
            }
            else {
                console.error("internal error retrieving user:", error);
            }
            this._profileView.innerHTML = "<p>Internal error loading data</p>";
        }
    }

    public renderUserProfile(user: User): void {
        this._profileView.innerHTML = `
            <div id="userProfileDisplay">
                <p><strong>First Name:</strong> ${user.firstName}</p>
                <p><strong>Last Name:</strong> ${user.lastName}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Country:</strong> ${user.countryName}</p>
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

    public async handleUpdateUser(event: Event): Promise<void> {
        event.preventDefault();

        const form: HTMLFormElement = event.target as HTMLFormElement;
        const formData: FormData = new FormData(form);

        const updatedUser: {
            firstName: FormDataEntryValue;
            lastName: FormDataEntryValue;
            email: FormDataEntryValue;
            countryName: FormDataEntryValue;
        } = {
            firstName: formData.get("firstName") ?? "",
            lastName: formData.get("lastName") ?? "",
            email: formData.get("email") ?? "",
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

            const user: User = await response.json() as User;
            this.renderUserProfile(user);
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
