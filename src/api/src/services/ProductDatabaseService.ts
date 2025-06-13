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
     * Import alt the games form LucaStars API into database
     */
    public async importAllGames(): Promise<number> {
        const response: Response = await fetch("https://lucastars.hbo-ict.cloud/api/games/json");
        if (!response.ok) {
            throw new Error(`Fetch failed: ${response.status} ${response.statusText}`);
        }
        const games: Product[] = await response.json() as Product[];

        const connection: PoolConnection = await this._database.openConnection();
        try {
            await connection.beginTransaction();

            for (const game of games) {
                await this._database.query(
                    connection,
                    `INSERT INTO games
                        (sku, title, thumbnail, images, description_md, description_html, url, authors, tags)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                        title            = VALUES(title),
                        thumbnail        = VALUES(thumbnail),
                        images           = VALUES(images),
                        description_md   = VALUES(description_md),
                        description_html = VALUES(description_html),
                        url              = VALUES(url),
                        authors          = VALUES(authors),
                        tags             = VALUES(tags)`
                    ,
                    game.sku,
                    game.title,
                    game.thumbnail,
                    JSON.stringify(game.images),
                    game.description_md,
                    game.description_html,
                    game.url,
                    JSON.stringify(game.authors),
                    JSON.stringify(game.tags)
                );
            }
            await connection.commit();
            return games.length;
        }
        catch (error) {
            await connection.rollback();
            console.error("Import failed:", error);
            throw new Error("Import failed");
        }
        finally {
            connection.release();
        }
    }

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
