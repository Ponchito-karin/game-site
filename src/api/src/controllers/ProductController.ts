import { ProductDatabaseService } from "@api/services/ProductDatabaseService";
import { Response, Request } from "express";

export class ProductController {
    private readonly productService = new ProductDatabaseService();

    public async getProducts(_req: Request, res: Response): Promise<void> {
        try {
            const products: unknown[] = await this.productService.getAllProducts();
            res.status(200).json(products);
        }
        catch (error) {
            console.error("Fetch products failed:", error);
            res.status(500).json({ error: "Could not fetch products" });
        }
    }
}
