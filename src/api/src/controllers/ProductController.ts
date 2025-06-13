import { ProductDatabaseService } from "@api/services/ProductDatabaseService";
import { ProductService } from "@api/services/ProductService";
import { Product } from "@shared/types";
import { Response, Request } from "express";

/**
 * Controller for al product related endpoints
 *
 * @remarks
 * - Uses ProductDatabaseService to fetch product data.
 */
export class ProductController {
    /** Service to fetch data of products from database */
    private readonly productService = new ProductDatabaseService();
    private readonly priceUpdateService = new ProductService();

    public async importProducts(_req: Request, res: Response): Promise<void> {
        try {
            console.log("Import endpoint hit");
            const count: number = await this.productService.importAllGames();
            res.status(200).json({ message: `Import ${count} games` });
        }
        catch (error) {
            console.error("Import failed, error was:", error);
            res.status(500).json({ error: (error as Error).message });
        }
    }

    /**
     * Fetches all products and sends them as JSON response.
     *
     * @param _req - Express request object (unused)
     * @param res - Express response object for sending data
     * @returns - A promise that resolves to void after responding
     * @throws - Send HTPP 500 if product retrieval fails.
     */
    public async getProducts(_req: Request, res: Response): Promise<void> {
        try {
            const products: Product[] = await this.productService.getAllProducts();
            res.status(200).json(products);
        }
        catch (error) {
            console.error("Fetch products failed:", error);
            res.status(500).json({ error: "Could not fetch products" });
        }
    }

    public async updatePrices(_req: Request, res: Response): Promise<void> {
        try {
            await this.priceUpdateService.RetrievePrices();
            res.status(200).json({ message: "Product prices are updated." });
        }
        catch (error) {
            console.error("Update prices failed", error);
            res.status(500).json({ error: "Product prices failed to update." });
        }
    }
}
