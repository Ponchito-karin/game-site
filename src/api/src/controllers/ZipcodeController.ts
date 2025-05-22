import { Request, Response } from "express";
import { IZipcodeService } from "@api/interfaces/IZipcodeService";
import { ZipcodeService } from "@api/services/ZipcodeService";
import { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";

export class ZipcodeController {
    private readonly _zipcodeService: IZipcodeService = new ZipcodeService();

    public async lookupAddress(req: Request, res: Response): Promise<void> {
        const { countryCode, postalCode, houseNumber } = req.body as ZipcodeApiRequest;

        if (!countryCode || !postalCode || !houseNumber) {
            res.status(400).json({ success: false, message: "Missing required fields: countryCode, postalCode, houseNumber." });
            return;
        }

        try {
            const addressDetails: ZipcodeApiResponse | null = await this._zipcodeService.getAddressDetails({
                countryCode,
                postalCode,
                houseNumber,
            });

            if (addressDetails) {
                res.status(200).json(addressDetails); // Send back the details
            }
            else {
                res.status(404).json({ success: false, message: "Address details not found or an error occurred." });
            }
        }
        catch (error) {
            console.error("Error in ZipcodeController lookupAddress:", error);
            res.status(500).json({ success: false, message: "Internal server error during address lookup." });
        }
    }
}
