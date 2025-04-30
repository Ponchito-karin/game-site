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
     * Retrieve session information based on session ID.
     */
    public async getSession(req: Request, res: Response): Promise<void> {
        try {
            const cookieSessionId: string | undefined = typeof req.cookies.session === "string" ? req.cookies.session : undefined;
            const headerSessionId: string | undefined = typeof req.headers["session-id"] === "string" ? req.headers["session-id"] : undefined;
            const sessionId: string | undefined = cookieSessionId || headerSessionId;

            if (!sessionId) {
                res.status(401).json({ error: "Unauthorized: No session found." });
                return;
            }

            const userId: number | undefined = await this._sessionService.getUserIdBySession(sessionId);

            if (typeof userId !== "number") {
                res.status(401).json({ error: "Unauthorized: Invalid session." });
                return;
            }

            res.status(200).json({
                success: true,
                message: "Session retrieved successfully.",
                session: {
                    sessionId,
                    userId,
                },
            });
        }
        catch (error) {
            console.error("[UserController] Failed to fetch session:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error while fetching session.",
            });
        }
    }

    /**
     * Get the user by ID
     * @param req - The request object containing the userId in session.
     * @param res - The response object to send the user data.
     */
    public async getUserById(req: Request, res: Response): Promise<void> {
        try {
            const cookieSessionId: string | undefined = typeof req.cookies.session === "string" ? req.cookies.session : undefined;
            const headerSessionId: string | undefined = typeof req.headers["session-id"] === "string" ? req.headers["session-id"] : undefined;
            const sessionId: string | undefined = cookieSessionId || headerSessionId;

            if (!sessionId) {
                res.status(401).json({ error: "Unauthorized: No session found." });
                return;
            }

            // Call getUserIdBySession to get the userId based on the sessionId
            const userId: number | undefined = await this._sessionService.getUserIdBySession(sessionId);

            if (typeof userId !== "number") {
                res.status(401).json({ error: "Unauthorized: Invalid session." });
                return;
            }

            // Fetch user profile using userId
            const user: User = await this._profileService.getUserProfile(userId);

            res.status(200).json({
                success: true,
                customerId: user.customerId,
                message: "User profile retrieved successfully.",
                user,
            });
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
            const cookieSessionId: string | undefined = typeof req.cookies.session === "string" ? req.cookies.session : undefined;
            const headerSessionId: string | undefined = typeof req.headers["session-id"] === "string" ? req.headers["session-id"] : undefined;
            const sessionId: string | undefined = cookieSessionId || headerSessionId;

            if (!sessionId) {
                res.status(401).json({ error: "Unauthorized: No session found." });
                return;
            }

            const userId: number | undefined = await this._sessionService.getUserIdBySession(sessionId);

            if (typeof userId !== "number") {
                res.status(401).json({ error: "Unauthorized: Invalid session." });
                return;
            }

            // Set the userId on the req object
            req.userId = userId;

            const updateData: User = {
                ...req.body,
                customerId: userId,
            } as User;

            await this._profileService.updateUserProfile(updateData);
            res.status(200).json({ message: "User profile updated successfully." });
        }
        catch (error) {
            console.error("Error updating user:", error);
            res.status(500).json({ error: "Failed to update user" });
        }
    }
}
