import { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";

export class ZipcodeService {
    /**
     * Sends a request to your backend's zipcode API endpoint to get address details.
     * @param requestData The country code, postal code, and house number.
     * @returns A promise resolving to the address details or null if an error occurs.
     */
    public async getAddressDetails(requestData: ZipcodeApiRequest): Promise<ZipcodeApiResponse | null> {
        try {
            const response: Response = await fetch(`${VITE_API_URL}zipcode`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData),
                credentials: "include",
            });

            if (!response.ok) {
                console.error(`Failed to fetch address details from backend: ${response.status} ${response.statusText}`);
                const errorData: Record<string, unknown> = await (response.json().catch(() => ({ message: "Unknown error from backend" })) as Promise<unknown>) as Record<string, unknown>;
                console.error("Backend error details:", errorData);
                return null;
            }

            const data: ZipcodeApiResponse = await response.json() as ZipcodeApiResponse;
            return data;
        }
        catch (error: unknown) {
            console.error("Network or unexpected error calling backend zipcode API:", error);
            return null;
        }
    }
}
