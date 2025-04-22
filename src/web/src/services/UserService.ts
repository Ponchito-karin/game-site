import { User } from "@shared/types";
import { IProfileService } from "@web/interfaces/IProfileService";

export class UserService implements IProfileService {
    private static readonly API_URL = `${VITE_API_URL}/api/user`;

    public async getUserById(id: string): Promise<User> {
        const response: Response = await fetch(`${UserService.API_URL}/${id}`, {
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("User not found");
        }

        const user: User = await response.json() as User;
        return user;
    }

    public async updateUser(
        id: string,
        data: Partial<Pick<User, "name" | "email">>
    ): Promise<User> {
        const response: Response = await fetch(`${UserService.API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("Update failed");
        }

        const updatedUser: User = await response.json() as User;
        return updatedUser;
    }
}
