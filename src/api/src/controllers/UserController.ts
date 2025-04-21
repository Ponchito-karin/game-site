import { Request, Response } from "express";
import { User } from "@shared/types";
import { ProfileService } from "@api/services/ProfileService";
import { IProfileService } from "@api/interfaces/IProfileService";

/**
 * Controller to handle user profile operations.
 */
export class UserController {
    private readonly _profileService: IProfileService;

    // Constructor to initialize the ProfileService
    public constructor() {
        this._profileService = new ProfileService();
    }

    /**
     * Get the user by ID
     * @param req - The request object containing the userId in session.
     * @param res - The response object to send the user data.
     */
    public async getUserById(req: Request, res: Response): Promise<void> {
        const userId: number | undefined = req.userId;

        if (!userId) {
            res.status(401).json({ error: "No user found in session" });
            return;
        }

        try {
            const user: User = await this._profileService.getUserProfile(userId.toString());
            res.json(user);
        }
        catch (error) {
            console.error("Error fetching user:", error);
            res.status(500).json({ error: "Failed to fetch user" });
        }
    }

    /**
     * Update the user profile
     * @param req - The request object containing the userId in session and the updated data in the body.
     * @param res - The response object to send the updated user data.
     */
    public async updateUser(req: Request, res: Response): Promise<void> {
        const userId: number | undefined = req.userId;

        if (!userId) {
            res.status(401).json({ error: "No user found in session" });
            return;
        }

        const updateData: Partial<User> = req.body as Partial<User>;

        try {
            const updatedUser: User = await this._profileService.updateUserProfile(userId.toString(), updateData);
            res.json(updatedUser);
        }
        catch (error) {
            console.error("Error updating user:", error);
            res.status(500).json({ error: "Failed to update user" });
        }
    }
}
