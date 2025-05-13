import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { Product } from "@shared/types";
import { IProductDatabaseService } from "@api/interfaces/IProductDatabaseService";

/**
 * Service to communicate with the database
 */
export class ProductDatabaseService implements IProductDatabaseService {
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

    public async getProductId(sku: string): Promise<Product> {
        const connection: PoolConnection = await this._database.openConnection();
        try {
            const ProductId: Product[] = await this._database.query<Product[]>(
                connection,
                "SELECT sku FROM product WHERE sku = ?",
                sku
            );

            if (ProductId.length === 0) {
                throw new Error(`Game with ID ${sku} not found.`);
            }

            return ProductId[0];
        }
        finally {
            connection.release();
        }
    }
}
