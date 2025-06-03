import { IProductPriceService } from "@api/interfaces/IProductPriceService";
import { Product } from "@shared/types";
import { ProductPriceService } from "./ProductPriceService";
import { ProductDatabaseService } from "./ProductDatabaseService";

export class ProductService {
    private readonly _productPriceService: IProductPriceService = new ProductPriceService();
    private readonly _productDatabaseService = new ProductDatabaseService();
    /**
     * This method changes the current prices using the third party API.
     */
    public async RetrievePrices(): Promise<void> {
        try {
            const products: Product[] = await this._productDatabaseService.getAllProducts();

            for (const product of products) {
                const price: number = await this._productPriceService.getPrice(product.sku.toString());
                product.price = price;
            }
        }
        catch {
            console.error("Failed to retrieve prices and products.");
        }
    }
}
