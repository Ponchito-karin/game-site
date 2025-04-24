import { RegisterRequest } from "@shared/types";
import { IRegisterService } from "@api/interfaces/IRegisterService";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

// Define a type for the expected structure of the email check query result.
type EmailCheckResultRow = {
    count: number;
};

// Service class responsible for authentication logic, including registration.
// It implements the IRegisterService interface.
export class RegisterService implements IRegisterService {
    // Instantiate the database service dependency.
    private readonly _databaseService: DatabaseService = new DatabaseService();

    /**
     * Registers a new customer in the database.
     * Handles validation, checks for existing users, and inserts new user data.
     * @param registrationData The data for the new customer.
     * @returns A promise resolving to the success status and optionally the new customer ID and message.
     */
    public async register(registrationData: RegisterRequest): Promise<{ success: boolean; customerId?: number; message?: string }> {
        // Destructure necessary fields from the registration data.
        const { firstName, lastName, email, password, countryName, postcode, city, street_name, street_number } = registrationData;

        // Basic Server-Side Validation: Check if all required fields are present.
        if (!firstName || !lastName || !email || !password || !countryName || !postcode || !city || !street_name || !street_number) {
            return { success: false, message: "All fields are required." };
        }

        // Basic Email format validation.
        if (!/\S+@\S+\.\S+/.test(email)) {
            return { success: false, message: "Invalid email format." };
        }

        // Variable to hold the database connection.
        let connection: PoolConnection | undefined;

        try {
            // Open a database connection from the pool.
            connection = await this._databaseService.openConnection();

            // Query the database to check if an account with the given email already exists.
            const [emailCheckResult] = await this._databaseService.query<RowDataPacket[]>(
                connection,
                "SELECT COUNT(*) as count FROM customer WHERE email = ?",
                email
            );

            // Safely access the count from the query result, defaulting to 0 if the result structure is unexpected.
            const resultRow: EmailCheckResultRow = (Array.isArray(emailCheckResult) && emailCheckResult.length > 0 && typeof emailCheckResult[0] === "object" && emailCheckResult[0] !== null && "count" in emailCheckResult[0])
                ? (emailCheckResult[0] as EmailCheckResultRow) // Cast and access the first row if valid
                : { count: 0 }; // Default to count 0

            // If the count is greater than 0, the email already exists.
            if (resultRow.count > 0) {
                return { success: false, message: "Email already exists." };
            }

            const plainTextPassword: string = password;

            // Insert the new customer details into the database.
            const result: ResultSetHeader = await this._databaseService.query<ResultSetHeader>(
                connection,
                `
                INSERT INTO customer (firstName, lastName, email, password, countryName, postcode, city, street_name, street_number)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `,
                firstName,
                lastName,
                email,
                plainTextPassword,
                countryName,
                postcode,
                city,
                street_name,
                street_number
            );

            // Check if the insertion was successful (exactly one row affected).
            if (result.affectedRows === 1) {
                // Registration successful: Return success status, the newly inserted customer ID, and a success message.
                return { success: true, customerId: result.insertId, message: "Registration successful!" };
            }
            else {
                // Handle cases where insertion somehow didn't affect exactly one row.
                return { success: false, message: "Registration failed: Database insertion error." };
            }
        }
        catch (e: unknown) {
            // Catch and log any errors that occur during the process.
            console.error("Error during registration:", e);
            // Return a failure status with an appropriate error message.
            if (e instanceof Error) {
                return { success: false, message: `Registration failed: ${e.message}` };
            }
            return { success: false, message: "Registration failed: An unknown error occurred." };
        }
        finally {
            // Ensure the database connection is released back to the pool, even if errors occurred.
            if (connection) {
                connection.release();
            }
        }
    }
}
