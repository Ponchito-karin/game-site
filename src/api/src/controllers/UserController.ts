import { Request, Response } from "express";
import { UpdateUserBody, User } from "@shared/types";
import { ProfileService } from "@api/services/ProfileService";
import { IProfileService } from "@api/interfaces/IProfileServices";
import { ISessionService } from "@api/interfaces/ISessionService";
import { SessionService } from "@api/services/SessionService";
import { DatabaseService } from "@api/services/DatabaseService";

/**
 * Controller responsible for handling user-related operations,
 * such as getting session data, fetching user profiles, and updating user data.
 */
export class UserController {
    private readonly _profileService: IProfileService;
    private readonly _sessionService: ISessionService = new SessionService();

    /**
     * Starts a new instance of the UserController class.
     * Instantiates the profile service with a database dependency.
     */
    public constructor(
        sessionService: ISessionService = new SessionService(),
        profileService: IProfileService = new ProfileService(new DatabaseService())
    ) {
        this._sessionService = sessionService;
        this._profileService = profileService;
    }

    /**
     * Handles retrieval of session information based on either a cookie or request header.
     * Responds with the session ID and corresponding user ID if available.
     *
     * @param req - Express Request object, containing cookies or headers.
     * @param res - Express Response object to return session data or an error.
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
     * Retrieves a user profile based on a valid session.
     * Validates the session and fetches user data from the profile service.
     *
     * @param req - Express Request object with a valid session.
     * @param res - Express Response object to return user data or error.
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

            const userId: number | undefined = await this._sessionService.getUserIdBySession(sessionId);

            if (typeof userId !== "number") {
                res.status(401).json({ error: "Unauthorized: Invalid session." });
                return;
            }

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

    /**
     * Updates user profile data based on input from the request body.
     * Requires a valid session and validates all required fields before updating.
     *
     * @param req - Express Request object containing the new user data and session info.
     * @param res - Express Response object to confirm success or return an error.
     */
    public async updateUser(req: Request, res: Response): Promise<void> {
        try {
            console.log("Request body:", req.body);
            console.log("Profile service instance:", this._profileService);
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

            const { firstName, lastName, email, postcode, city, street_name, street_number, countryName }: UpdateUserBody = req.body as UpdateUserBody;

            if (!firstName || !lastName || !email || !postcode || !city || !street_name || !street_number || !countryName) {
                res.status(400).json({ error: "Missing required fields." });
                return;
            }

            const updateData: User = {
                customerId: userId,
                firstName: String(firstName),
                lastName: String(lastName),
                email: String(email),
                postcode: String(postcode),
                city: String(city),
                street_name: String(street_name),
                street_number: Number(street_number),
                countryName: String(countryName),
            };

            await this._profileService.updateUserProfile(updateData);

            res.status(200).json({ message: "Profile updated successfully.", user: updateData });
        }
        catch (error: unknown) {
            const err: Error = error instanceof Error ? error : new Error("Unknown error");

            console.error("Failed to update user profile:", err.message, err.stack);
            res.status(500).json({ error: "Internal Server Error while updating profile." });
        }
    }
}
