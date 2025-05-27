import { ICountryService } from "@api/interfaces/ICountryService";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection, RowDataPacket } from "mysql2/promise";
import { Country } from "@shared/types";

// Defines the CountryService class, which implements the ICountryService interface.
// This class is responsible for fetching country data from the database.
export class CountryService implements ICountryService {
    // Declares a private and readonly instance of the DatabaseService.
    // This service will be used to interact with the database.
    private readonly _databaseService: DatabaseService = new DatabaseService();

    /**
   * Asynchronously retrieves all countries from the database.
   * This method implements the 'getAllCountries' method defined in the ICountryService interface.
   * @returns A Promise that resolves to an array of Country objects. Returns an empty array if an error occurs.
   */
    public async getAllCountries(): Promise<Country[]> {
        let connection: PoolConnection | undefined; // Declares a variable to hold the database connection.
        try {
            // Attempts to open a new database connection from the pool.
            connection = await this._databaseService.openConnection();

            // Executes a SQL query to select 'id', 'name', and 'code' from the 'countries' table.
            // The result is expected to be an array of RowDataPacket objects.
            const rows: RowDataPacket[] = await this._databaseService.query<
                RowDataPacket[]
            >(connection, "SELECT id, name, code FROM countries");

            // Logs the fetched rows to the console for debugging purposes,
            console.log("CountryService fetched rows from DB:", rows);

            // Casts the retrieved rows (which are RowDataPacket[]) to the 'Country[]' type.
            // directly map to the properties of the 'Country' type.
            return rows as Country[];
        }
        catch (error) {
            // Catches any errors that during the database operation.
            // Logs the error to the console for debugging.
            console.error("Error fetching countries from database:", error);
            // Returns an empty array to indicate that no countries could be fetched due to an error.
            return [];
        }
        finally {
            // This block ensures that the database connection is always released
            if (connection) {
                connection.release(); // Releases the connection back to the database connection pool.
            }
        }
    }
}
