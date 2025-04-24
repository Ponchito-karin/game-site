import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { Product } from "@shared/types";

export class ProductDatabaseService {
    private _database = new DatabaseService();

    public async getAllProducts(): Promise<Product[]> {
        const connection: PoolConnection = await this._database.openConnection();
        try {
            const products: Product[] = await this._database.query<Product[]>(connection, "SELECT * FROM product");
            console.log("Opgehaalde producten uit Database:", products);
            return products;
        }
        finally {
            connection.release();
        }
    }
}
