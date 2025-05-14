import { Product, Reviews } from "@shared/types";

@Interface
export abstract class IProductDatabaseService {
    public abstract getAllProducts(): Promise<Product[]>;
    public abstract getReviewOfProduct(sku: string): Promise<Reviews[]>;
}
