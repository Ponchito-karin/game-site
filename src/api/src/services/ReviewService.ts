import { IReviewService } from "@api/interfaces/IReviewService";
import { Reviews } from "@shared/types";
import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";

export class ReviewService implements IReviewService {
    /** Service to create connections and query's */
    private _database = new DatabaseService();

    public async getReviewOfProduct(sku: string): Promise<Reviews[]> {
        const connection: PoolConnection = await this._database.openConnection();
        try {
            const reviewOfProduct: Reviews[] = await this._database.query<Reviews[]>(
                connection,
                "SELECT sku, author, review_html, recommended, created FROM review WHERE sku = ?",
                sku
            );

            return reviewOfProduct;
        }
        catch (error) {
            console.error("Gefaald om reviews van de games op te halen");
            throw error;
        }
        finally {
            connection.release();
        }
    }
}
