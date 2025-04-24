import { RegisterRequest } from "@shared/types";

@Interface
export abstract class IRegisterService {
    /**
     * Registers a new customer.
     * @param registrationData The data for the new customer.
     * @returns A promise resolving to the success status and optionally the new customer ID.
     */
    public abstract register(registrationData: RegisterRequest): Promise<{ success: boolean; customerId?: number; message?: string }>;
}
