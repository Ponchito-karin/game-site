import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { Product } from "@shared/types";

// Interface voor CartItemDB (zoals de gegevens in de database)
interface CartItemDB {
    sku: string;
    title: string;
    price: number;
    images: string;
}

interface CartItem {
    sku: string;
    title: string;
    price: number;
    images: string[]; // array van image-URLs
}

export class ShoppingCartDatabaseService {
    private _db = new DatabaseService();

    // Haal product op op basis van SKU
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

    // Voeg item toe aan winkelwagentje
    public async addItemToCart(sessionId: string, sku: string): Promise<void> {
        const connection: PoolConnection = await this._db.openConnection();

        try {
            // Haal product op met SKU
            const selectedProduct: Product | undefined = await this.getProductBySKU(sku);

            if (!selectedProduct) {
                throw new Error("Product niet gevonden");
            }

            // Log de data die we gaan doorgeven aan de query
            console.log("Data voor de database query:", {
                sessionId,
                sku,
                title: selectedProduct.title,
                price: selectedProduct.price,
                images: selectedProduct.images, // Verwijder de extra stringify, het moet een array zijn
            });

            // Voeg product toe aan winkelwagen
            await this._db.query(
                connection,
                "INSERT INTO cart (session_id, sku, title, price, images) VALUES (?, ?, ?, ?, ?)",
                sessionId, sku, selectedProduct.title, selectedProduct.price, JSON.stringify(selectedProduct.images) // Gebruik JSON.stringify zonder extra quotes
            );
        }
        finally {
            connection.release();
        }
    }

    // Haal items op uit winkelwagentje
    public async getCartItems(sessionId: string | undefined): Promise<CartItem[]> {
        const connection: PoolConnection = await this._db.openConnection();

        try {
            const results: CartItemDB[] = await this._db.query<CartItemDB[]>(
                connection,
                "SELECT sku, title, price, images FROM cart WHERE session_id = ?",
                sessionId
            );

            return results.map(item => ({
                sku: item.sku,
                title: item.title,
                price: item.price,
                images: (() => {
                    try {
                        return JSON.parse(item.images) as string[];
                    }
                    catch {
                        console.warn(`Kon images niet parsen voor SKU ${item.sku}`, item.images);
                        return [];
                    }
                })(),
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
}
