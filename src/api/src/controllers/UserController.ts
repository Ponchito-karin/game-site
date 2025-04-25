import { Request, Response } from "express";
import { User } from "@shared/types";
import { ProfileService } from "@api/services/ProfileService";
import { IProfileService } from "@api/interfaces/IProfileServices";
import { ISessionService } from "@api/interfaces/ISessionService";
import { SessionService } from "@api/services/SessionService";
/**
 * Controller to handle user profile operations.
 */
export class UserController {
    private readonly _profileService: IProfileService;
    private readonly _sessionService: ISessionService = new SessionService();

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
        try {
            const userId: number | undefined = req.userId;

            if (typeof userId !== "number") {
                res.status(401).json({ error: "Unauthorized: User not authenticated." });
                return;
            }

            const user: User = await this._profileService.getUserProfile(userId);
            const sessionId: string | undefined = await this._sessionService.createSession(userId);

            if (sessionId) {
                res
                    .cookie("session", sessionId)
                    .status(200)
                    .json({
                        success: true,
                        customerId: user.customerId,
                        message: "User profile retrieved successfully.",
                        user,
                    });
            }
            else {
                res.status(500).json({
                    success: false,
                    message: "Failed to create session.",
                });
            }
        }
        catch (error) {
            console.error("[UserController] Failed to fetch user:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error while fetching user profile.",
            });
        }
    }

    public async updateUser(req: Request, res: Response): Promise<void> {
        try {
            const userId: number | undefined = req.userId;

            if (!userId) {
                res.status(401).json({ error: "User not found in session" });
                return;
            }

            const updateData: User = {
                ...req.body,
                customerId: userId,
            } as User;

            await this._profileService.updateUserProfile(updateData);
            res.status(200).json({ message: "User profile updated successfully." });
        }
        catch (error) {
            console.error("Error updating user:", error);
            res.status(500).json({ error: "Fail to update user" });
        }
    }
}
