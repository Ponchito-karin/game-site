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
        catch (error) {
            console.error("internal error retrieving user:", error);
            this._profileView.innerHTML = "<p>Internal error loading data</p>";
        }
    }

    public renderUserProfile(user: User): void {
        this._profileView.innerHTML = `
        <div class="profile-field">
            <label>Name:</label>
            <p>${user.firstName} ${user.lastName}</p>
        </div>
        <div class="profile-field">
            <label>E-mailadres:</label>
            <p>${user.email}</p>
        </div>
        ${user.countryName
            ? `
        <div class="profile-field">
            <label>Country:</label>
            <p>${user.countryName}</p>
        </div>`
            : ""}
    `;
    }
}
