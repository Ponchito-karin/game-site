import { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";

// Defines the ZipcodeService class to backend service that provides zipcode-based address details.
export class ZipcodeService {
    /**
   * Sends a request to backend's zipcode API endpoint to get address details.
   * @param requestData The country code, postal code, and house number.
   * @returns A promise resolving to the address details (ZipcodeApiResponse)
   * or null if an error occurs during the fetch or parsing.
   */
    public async getAddressDetails(requestData: ZipcodeApiRequest): Promise<ZipcodeApiResponse | null> {
        try {
            // POST request to the backend's '/zipcode' endpoint.
            // The request body contains the `requestData` object serialized as JSON.
            const response: Response = await fetch(`${VITE_API_URL}zipcode`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData),
                credentials: "include",
            });

            // Checks if the HTTP response was not successful.
            if (!response.ok) {
                // Logs a generic error message indicating the failure to fetch address details.
                console.error(
          `Failed to fetch address details from backend: ${response.status} ${response.statusText}`
                );
                // Attempts to parse the error response body as JSON.
                // If parsing fails, it defaults to a "Unknown error from backend" message.
                const errorData: Record<string, unknown> = await (
                    response.json().catch(() => ({ message: "Unknown error from backend" })) as Promise<unknown>
                ) as Record<string, unknown>;
                // Logs detailed error information received from the backend.
                console.error("Backend error details:", errorData);
                return null; // Returns null to indicate that the operation failed.
            }

            // the successful response body as JSON and casts it to ZipcodeApiResponse.
            //  the backend's successful response structure matches the 'ZipcodeApiResponse' type.
            const data: ZipcodeApiResponse = (await response.json()) as ZipcodeApiResponse;
            return data; // Returns the successfully fetched address details.
        }
        catch (error: unknown) {
            // Catches any errors or other unexpected errors during the fetch process.
            console.error("Network or unexpected error calling backend zipcode API:", error);
            return null; // Returns null
        }
    }
}
