import { IProductPriceService } from "@api/interfaces/IProductPriceService";
import { PriceResponse } from "@shared/types";

/**
 * This class is responsible for retrieving the prices through the third party API.
 */
export class ProductPriceService implements IProductPriceService {
    public async getPrice(productId: string): Promise<number> {
        const response: Response = await fetch(`http://oege.ie.hva.nl:8012/api/productprices/${productId}`, {
            method: "GET",
            headers: { "content-type": "application/json" },
        });
        const result: PriceResponse[] = await response.json() as PriceResponse[];
        if (!result[0]) {
            console.error("price data not found");
            return 0;
        }
        return result[0].price;
    }
}
