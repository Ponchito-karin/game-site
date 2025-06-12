import { IZipcodeService } from "@api/interfaces/IZipcodeService";
import { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";

const EXTERNAL_ZIPCODE_API_URL: string = "https://zipcode.api.lucastars.hbo-ict.cloud/zipcode";
const EXTERNAL_ZIPCODE_API_AUTH_TOKEN: string = "AAA";

// Defines the ZipcodeService class, which implements the IZipcodeService interface.
// This service is responsible for interacting with zipcode API to fetch address details.
export class ZipcodeService implements IZipcodeService {
    /**
   * Asynchronously retrieves address details from zipcode API based on the provided request data.
   * @param requestData An object containing the data required by the zipcode API (e.g., zipcode, house number).
   * @returns A Promise that resolves to a ZipcodeApiResponse object if the request is successful,
   * otherwise returns null if an error or the API returns a non-OK response.
   */
    public async getAddressDetails(requestData: ZipcodeApiRequest): Promise<ZipcodeApiResponse | null> {
        try {
            // Sends a POST request to the zipcode API.
            // Sets the necessary headers, including Content-Type, Accept, and Authorization with a Bearer token.
            // The request body is the `requestData` object as JSON.
            const response: Response = await fetch(EXTERNAL_ZIPCODE_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": `Bearer ${EXTERNAL_ZIPCODE_API_AUTH_TOKEN}`,
                },
                body: JSON.stringify(requestData),
            });

            // Checks if the HTTP response was not successful
            if (!response.ok) {
                // Attempts to parse the error body from the response as JSON.If parsing fails, defaults to a generic "Unknown error" message.
                const errorBody: unknown = await response.json().catch(() => ({ message: "Unknown error" }));
                // Logs the error status and body to the console for debugging.
                console.error(`Error from external Zipcode API (${response.status}):`, errorBody);
                // Returns null to indicate that the API call failed.
                return null;
            }

            // Parses the successful response body as JSON.
            const dataRaw: unknown = await response.json();
            //  the API's successful response structure matches `ZipcodeApiResponse`.
            const data: ZipcodeApiResponse = dataRaw as ZipcodeApiResponse;
            // Returns the successfully retrieved address details.
            return data;
        }
        catch (error) {
            // Catches any errors or issues that prevent connection to the API.
            // Logs the error to the console.
            console.error("Failed to connect to external Zipcode API:", error);
            // Returns null to indicate a failure in connecting to or receiving a response from the API.
            return null;
        }
    }
}
