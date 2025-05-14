import { IProductDatabaseService } from "@api/interfaces/IProductDatabaseService";
import { ProductDatabaseService } from "@api/services/ProductDatabaseService";
import { Reviews } from "@shared/types";
import { Response, Request } from "express";

export class ProductDetailController {
    private readonly _productService: IProductDatabaseService = new ProductDatabaseService();

    public async getReviewOfProduct(req: Request, res: Response): Promise<void> {
        const sku: string = req.query.sku as string;
        try {
            const reviewId: Reviews[] = await this._productService.getReviewOfProduct(sku);
            res.status(200).json(reviewId);
        }
        catch (error) {
            if (error instanceof Error && error.message === "No reviews for this game.") {
                res.status(200).json([]);
            }
            else {
                console.error("Fetching reviews failed:", error);
                res.status(500).json({ error: "Could not fetch reviews." });
            }
        }
    }
}
