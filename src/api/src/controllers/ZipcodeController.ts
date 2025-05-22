import { Request, Response } from "express";
import { IZipcodeService } from "@api/interfaces/IZipcodeService";
import { ZipcodeService } from "@api/services/ZipcodeService";
import { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";

/**
 * Controller responsible for handling zipcode API requests.
 */
export class ZipcodeController {
    // Private readonly instance of ZipcodeService to interact with the zipcode logic.
    private readonly _zipcodeService: IZipcodeService = new ZipcodeService();

    /**
     * Handle the lookup address API endpoint.
     * Extracts countryCode, postalCode, and houseNumber from the request body,
     * validates them, and then calls the ZipcodeService to get address details.
     * @param req The Express request object.
     * @param res The Express response object.
     * @returns A Promise that resolves once the response is sent.
     */
    public async lookupAddress(req: Request, res: Response): Promise<void> {
        // Destructure and cast the request body to ZipcodeApiRequest for type safety.
        const { countryCode, postalCode, houseNumber } = req.body as ZipcodeApiRequest;

        // Input validation: Check if all required fields are present.
        if (!countryCode || !postalCode || !houseNumber) {
            // If any required field is missing, send a 400 Bad Request response.
            res.status(400).json({ success: false, message: "Missing required fields: countryCode, postalCode, houseNumber." });
            return; // Stop further execution.
        }

        try {
            // Call the ZipcodeService to fetch address details.
            const addressDetails: ZipcodeApiResponse | null = await this._zipcodeService.getAddressDetails({
                countryCode,
                postalCode,
                houseNumber,
            });

            // Check if address details were found.
            if (addressDetails) {
                // If found, send a 200 OK response with the address details.
                res.status(200).json(addressDetails);
            }
            else {
                // If not found or an error during lookup, send a 404 Not Found response.
                res.status(404).json({ success: false, message: "Address details not found or an error occurred." });
            }
        }
        catch (error) {
            // Catch any unexpected errors during the service call.
            console.error("Error in ZipcodeController lookupAddress:", error);
            // Send a 500 Internal Server Error response.
            res.status(500).json({ success: false, message: "Internal server error during address lookup." });
        }
    }
}
