import { IZipcodeService } from "@api/interfaces/IZipcodeService";
import { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";
// This should come from your environment variables, e.g., process.env.ZIPCODE_API_URL
const EXTERNAL_ZIPCODE_API_URL: string = "https://zipcode.api.lucastars.hbo-ict.cloud/zipcode";
// This should come from your environment variables, e.g., process.env.ZIPCODE_API_TOKEN
const EXTERNAL_ZIPCODE_API_AUTH_TOKEN: string = "AAA";

export class ZipcodeService implements IZipcodeService {
    public async getAddressDetails(requestData: ZipcodeApiRequest): Promise<ZipcodeApiResponse | null> {
        try {
            const response: Response = await fetch(EXTERNAL_ZIPCODE_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": `Bearer ${EXTERNAL_ZIPCODE_API_AUTH_TOKEN}`,
                },
                body: JSON.stringify(requestData),
            });

            if (!response.ok) {
                const errorBody: unknown = await response.json().catch(() => ({ message: "Unknown error" }));
                console.error(`Error from external Zipcode API (${response.status}):`, errorBody);
                return null;
            }

            const dataRaw: unknown = await response.json();
            // Optionally, add runtime validation here
            const data: ZipcodeApiResponse = dataRaw as ZipcodeApiResponse;
            return data;
        }
        catch (error) {
            console.error("Failed to connect to external Zipcode API:", error);
            return null;
        }
    }
}
