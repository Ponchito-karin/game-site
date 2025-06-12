// src/services/ShoppingCartDatabaseService.ts

import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { Product, CartItem } from "@shared/types";
import { IShoppingCartDatabaseService } from "@api/interfaces/IShoppingcartDatabaserService"; // Pad aanpassen indien nodig

export class ShoppingCartDatabaseService implements IShoppingCartDatabaseService {
    private _db: DatabaseService;

    public constructor(databaseService?: DatabaseService) {
        this._db = databaseService ?? new DatabaseService();
    }

    public async getProductBySKU(sku: string): Promise<Product | undefined> {
        const connection: PoolConnection = await this._db.openConnection();
        try {
            const results: Product[] = await this._db.query<Product[]>(
                connection,
                "SELECT * FROM product WHERE sku = ?",
                sku
            );
            return results.length > 0 ? results[0] : undefined;
        }
        finally {
            connection.release();
        }
    }

    public async addItemToCart(sessionId: string, sku: string): Promise<void> {
        const connection: PoolConnection = await this._db.openConnection();
        try {
            const product: Product | undefined = await this.getProductBySKU(sku);
            if (!product) {
                throw new Error("Product niet gevonden");
            }

            await this._db.query(
                connection,
                "INSERT IGNORE INTO cart (session_id, sku, title, price, thumbnail) VALUES (?, ?, ?, ?, ?)",
                sessionId, sku, product.title, product.price, product.thumbnail
            );
        }
        finally {
            connection.release();
        }
    }

    public async getCartItems(sessionId: string | undefined): Promise<CartItem[]> {
        const connection: PoolConnection = await this._db.openConnection();
        try {
            const results: CartItem[] = await this._db.query<CartItem[]>(
                connection,
                "SELECT sku, title, price, thumbnail FROM cart WHERE session_id = ?",
                sessionId
            );

            return results.map(item => ({
                sku: item.sku,
                title: item.title,
                price: item.price,
                thumbnail: item.thumbnail,
            }));
        }
        finally {
            connection.release();
        }
    }

    public async removeItemFromCart(sessionId: string, sku: string): Promise<void> {
        const connection: PoolConnection = await this._db.openConnection();
        try {
            await this._db.query(
                connection,
                "DELETE FROM cart WHERE session_id = ? AND sku = ?",
                sessionId,
                sku
            );
        }
        finally {
            connection.release();
        }
    }

    public async clearCart(sessionId: string): Promise<void> {
        const connection: PoolConnection = await this._db.openConnection();
        try {
            const [result] = await connection.query(
                "DELETE FROM cart WHERE session_id = ?",
                [sessionId]
            );
            console.log("Cart cleared for session:", sessionId, result);
        }
        catch (error) {
            console.error("Fout bij leegmaken winkelwagen:", error);
            throw error;
        }
        finally {
            connection.release();
        }
    }
}
