import type { ZipcodeApiRequest, ZipcodeApiResponse } from "@shared/types";

@Interface
export abstract class IZipcodeService {
    /**
     * Fetches address details from an external zipcode API.
     * @param requestData The country code, postal code, and house number.
     * @returns A promise resolving to the address details or null if not found/error.
     */
    public abstract getAddressDetails(requestData: ZipcodeApiRequest): Promise<ZipcodeApiResponse | null>;
}
