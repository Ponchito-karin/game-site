import { Request, Response } from "express";
import { ICountryService } from "@api/interfaces/ICountryService";
import { CountryService } from "@api/services/CountryService";
import { Country } from "@shared/types";

export class CountryController {
    // Declares a private and readonly instance of ICountryService interface. making the controller more flexible and testable.
    private readonly _countryService: ICountryService = new CountryService();

    /**
   * Handles the request to get all countries.
   * @param res The Express Response object used to send back the HTTP response.
   * @returns A Promise that resolves when the response has been sent.
   */
    public async getCountries(_req: Request, res: Response): Promise<void> {
        try {
            // Calls the 'getAllCountries' method on the country service to fetch all countries.
            const countries: Country[] = await this._countryService.getAllCountries();
            // If successful, sends a 200 OK status with the fetched countries as a JSON array.
            res.status(200).json(countries);
        }
        catch (error) {
            // If an error occurs during the process, log the error
            console.error("Error in CountryController getCountries:", error);
            // Sends a 500 Internal Server Error status with a standardized error message.
            res
                .status(500)
                .json({ success: false, message: "Internal server error fetching countries." });
        }
    }
}
