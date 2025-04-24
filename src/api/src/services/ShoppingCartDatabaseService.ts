import { PoolConnection } from "mysql2/promise";
import { DatabaseService } from "./DatabaseService";
import { Product } from "@shared/types";

// Interface voor CartItemDB (zoals de gegevens in de database)
interface CartItemDB {
    sku: string;
    title: string;
    price: number;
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
    public async addItemToCart(sessionId: string | undefined, sku: string): Promise<void> {
        const connection: PoolConnection = await this._db.openConnection();

        try {
            const selectedProduct: Product | undefined = await this.getProductBySKU(sku);

            if (!selectedProduct) {
                throw new Error("Product niet gevonden");
            }

            await this._db.query(
                connection,
                "INSERT INTO cart (session_id, sku, title, price, images) VALUES (?, ?, ?, ?, ?)",
                sessionId,
                selectedProduct.SKU, // Let op de kleine letters in SKU
                selectedProduct.title,
                selectedProduct.price,
                JSON.stringify(selectedProduct.images) // Images als JSON string
            );
        }
        finally {
            connection.release();
        }
    }

    // Haal items op uit winkelwagentje
    public async getCartItems(sessionId: string | undefined): Promise<CartItemDB[]> {
        const connection: PoolConnection = await this._db.openConnection();

        try {
            // Typeer de query resultaten als CartItemDB[]
            const results: CartItemDB[] = await this._db.query<CartItemDB[]>(
                connection,
                "SELECT sku, title, price, images FROM cart WHERE session_id = ?",
                sessionId
            );

            // Map de resultaten naar CartItem, waarbij de images worden geparsed van string naar een array
            return results.map(item => ({
                sku: item.sku,
                title: item.title,
                price: item.price,
            }));
        }
        finally {
            connection.release();
        }
    }
}
