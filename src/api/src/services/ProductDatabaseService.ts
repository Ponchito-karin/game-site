import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { Product } from "@shared/types";

/**
 * Service to communicate with the database
 */
export class ProductDatabaseService {
    /** Service to create connections and query's */
    private _database = new DatabaseService();

    /**
     * Retrieves all products from database.
     *
     * @async
     * @returns A promise that wil get the products and sets it in an array
     */
    public async getAllProducts(): Promise<Product[]> {
        const connection: PoolConnection = await this._database.openConnection();
        try {
            const products: Product[] = await this._database.query<Product[]>(connection, "SELECT * FROM product");
            return products;
        }
        finally {
            connection.release();
        }
    }

    public async updateProduct(product: Product): Promise<void> {
        const connection: PoolConnection = await this._database.openConnection();
        try {
            await this._database.query(
                connection,
                "UPDATE product SET price = ? WHERE sku = ?",
                product.price, product.sku
            );
        }
        finally {
            connection.release();
        }
    }
}
