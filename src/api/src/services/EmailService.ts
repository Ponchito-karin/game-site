import { Orders, User } from "@shared/types";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection, RowDataPacket } from "mysql2/promise";

/**
 * Service to handle email-related logic, such as sending order confirmation emails.
 */
export class EmailService {
    private _databaseService: DatabaseService;

    public constructor(databaseService: DatabaseService) {
        this._databaseService = databaseService;
    }

    /**
     * Retrieves the user from the order information.
     * @param orderId - The order ID to fetch the user.
     * @param connection - The database connection object.
     * @returns The user associated with the order.
     */
    public async getOrderDetails(orderDetails: Orders): Promise<User | null> {
        const connection: PoolConnection = await this._databaseService.openConnection();

        try {
            const query: string = `
                SELECT c.firstName, c.lastName, c.email
                FROM orders o
                JOIN customer c ON o.customerId = c.customerId
                WHERE o.orderId = ?
            `;

            const [rows] = await connection.query<RowDataPacket[]>(query, [orderDetails]);

            if (rows.length > 0) {
                const result: User = rows[0] as User;
                return result;
            }

            console.warn("[EmailService] No customer found ");
            return null;
        }
        catch (error) {
            console.error("[EmailService] Failed to fetch customer from order:", error);
            return null;
        }
        finally {
            connection.release();
        }
    }
}
