import { IProfileService } from "@api/interfaces/IProfileServices";
import { User } from "@shared/types";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection } from "mysql2/promise";
import { ResultSetHeader } from "mysql2/promise";

/**
 * Service to handle user profile logic.
 */
export class ProfileService implements IProfileService {
    private _databaseService = new DatabaseService();

    public constructor(databaseService: DatabaseService) {
        this._databaseService = databaseService;
    }

    /**
     * Get the user profile by userId
     * @param userId - The ID of the user whose profile is to be retrieved.
     * @returns The user profile.
     */
    public async getUserProfile(userId: number): Promise<User> {
        const connection: PoolConnection = await this._databaseService.openConnection();
        try {
            const results: User[] = await this._databaseService.query<User[]>(connection, "SELECT customerId, firstName, lastName, email, postcode, city, street_name, street_number, countryName FROM customer WHERE customerId = ?",
                userId
            );
            console.log("Retrieved user from database:", results);

            if (results.length === 0) {
                throw new Error(`User with ID ${userId} not found.`);
            }

            return results[0];
        }
        finally {
            connection.release();
        }
    }

    public async updateUserProfile(updateData: User): Promise<void> {
        const { firstName, lastName, email, postcode, city, street_name, street_number, countryName, customerId } = updateData;
        const connection: PoolConnection = await this._databaseService.openConnection(); // openConnection: Opens a connection to a pre-configured database
        try {
            const updateQuery: string = `
                UPDATE customer
                SET firstName = ?, lastName = ?, email = ?, postcode = ?, city = ?, street_name = ?, street_number = ?, countryName = ?
                WHERE customerId = ?
            `;

            const result: ResultSetHeader = await this._databaseService.query<ResultSetHeader>( // query: Use an existing connection to execute a query
                connection,
                updateQuery,
                firstName, lastName, email, postcode, city, street_name, street_number, countryName, customerId
            );
            console.log("Database update result:", result);

            if (result.affectedRows === 0) {
                throw new Error (`User with Id: ${customerId} not found`);
            }
        }
        finally {
            connection.release();
        }
    }
}
