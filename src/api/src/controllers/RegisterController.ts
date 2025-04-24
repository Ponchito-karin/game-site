import { Request, Response } from "express";
import { IRegisterService } from "@api/interfaces/IRegisterService";
import { RegisterService } from "@api/services/RegisterService";
import { ISessionService } from "@api/interfaces/ISessionService";
import { SessionService } from "@api/services/SessionService";
import { RegisterRequest, RegisterResponse } from "@shared/types";

// Controller for handling authentication-related requests registration.
export class RegisterController {
    // Instantiate the authentication service dependency.
    private readonly _RegisterService: IRegisterService = new RegisterService();
    // Instantiate the session service dependency for managing user sessions.
    private readonly _sessionService: ISessionService = new SessionService();

    // Handles user registration requests.
    public async register(req: Request, res: Response): Promise<void> {
        // Extract registration data from the request body.
        const registrationData: RegisterRequest = req.body as RegisterRequest;

        // Call the auth service to perform the registration logic.
        const result: {
            success: boolean;
            customerId?: number;
            message?: string;
        } = await this._RegisterService.register(registrationData);

        // Check if registration was successful and a customer ID was returned.
        if (result.success && result.customerId) {
            // If successful, create a session for the new customer.
            const sessionId: string | undefined = await this._sessionService.createSession(result.customerId);

            // Check if a session ID was successfully generated.
            if (sessionId) {
                // On success with session: Set session cookie, send 201 status, and success JSON response.
                res
                    .cookie("session", sessionId)
                    .status(201) // Indicate resource creation success
                    .json({ // Respond with success details
                        success: true,
                        customerId: result.customerId,
                        message: result.message,
                    });
                return; // End the request handling
            }
        }

        // Handle failure cases: either registration failed or session creation failed.
        // Status 400 for registration failure, 500 for session creation failure after successful registration.
        res.status(result.success ? 500 : 400).json({
            success: false,
            message: result.message || "Registration failed.", // Provide specific error message
        } as RegisterResponse);
    }
}
