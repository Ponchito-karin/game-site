import { IProductPriceService } from "@api/interfaces/IProductPriceService";
import { Product } from "@shared/types"
import { ProductPriceService } from "./ProductPriceService";
import { ProductDatabaseService } from "./ProductDatabaseService";

export class ProductService {
    private readonly _productPriceService: IProductPriceService = new ProductPriceService();
    private readonly _productDatabaseService = new ProductDatabaseService();
    /**
     * This method changes the curren prices using the third party API. 
     */
    public RetrievePrices {
        try {
            const products: Product[] = this._productDatabaseService.getAllProducts
        }
    }
}
