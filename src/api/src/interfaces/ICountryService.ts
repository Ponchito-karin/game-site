import type { Country } from "@shared/types";

@Interface
export abstract class ICountryService {
    /**
   * Abstract method declaration for retrieving all countries.
   * @returns A Promise that resolves to an array of Country objects.
   */
    public abstract getAllCountries(): Promise<Country[]>;
}
