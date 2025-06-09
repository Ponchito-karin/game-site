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

            await Promise.all(products.map(async product => {
                try {
                    const products: Product[] = await this._productDatabaseService.getAllProducts();

                    for (const product of products) {
                        const price: number = await this._productPriceService.getPrice(product.sku.toString());
                        console.log(`Prijs voor ${product.sku}: €${price}`);
                        product.price = price;
                        await this._productDatabaseService.updateProduct(product);
                        console.log(`Prijs opgeslagen voor ${product.sku}`);
                    }
                }
                catch (error) {
                    console.error(`Fout bij product ${product.sku}:`, error);
                }
            }));
            console.log("Alle prijzen geüpdatet!");
        }
        catch (error) {
            console.error("failed to retrieve prices", error);
        }
    }
}
