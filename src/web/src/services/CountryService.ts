import { Country } from "@shared/types";

// Defines the CountryService class, responsible for interacting with the backend to retrieve country-related data.
export class CountryService {
    /**
   * Asynchronously fetches all countries from the backend API.
   * @returns A Promise that resolves to an array of Country objects if successful.
   * Returns an empty array if there's an error during the fetch operation.
   */
    public async getAllCountries(): Promise<Country[]> {
        try {
            //  request to the '/countries' endpoint of the API.
            const response: Response = await fetch(`${VITE_API_URL}countries`);

            // Checks if the HTTP response was not successful
            if (!response.ok) {
                // Logs an error message to the console if the fetch fails.
                console.error(
          `Failed to fetch countries: ${response.status} ${response.statusText}`
                );
                return []; // Returns an empty array to indicate failure.
            }

            // Parses the JSON body of the successful response.
            const data: unknown = await response.json();
            // the API's response structure matches the 'Country' type.
            const countries: Country[] = data as Country[];
            return countries; // Returns the fetched countries.
        }
        catch (error) {
            // Catches any errors or unexpected errors.
            console.error("Network or unexpected error fetching countries:", error);
            return []; // Returns an empty array in case of an exception.
        }
    }
}
