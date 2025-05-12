import { IProductDatabaseService } from "@api/interfaces/IProductDatabaseService";
import { ProductDatabaseService } from "@api/services/ProductDatabaseService";
import { Request, Response } from "express";
type ProductIdRequest = { sku: string };

export class ProductDetailController {
    private readonly _productService: IProductDatabaseService = new ProductDatabaseService();

    public async getProductId(req: Request, res: Response): Promise<void> {
        try {
            const body: ProductIdRequest = req.body as ProductIdRequest;
            const sku: string = body.sku;
            const productId: unknown = await this._productService.getProductId(sku);
            res.status(200).json(productId);
        }
        catch (error) {
            console.error("Fetch productId failed:", error);
            res.status(500).json({ error: "Could not fetch productId." });
        }
    }
}
