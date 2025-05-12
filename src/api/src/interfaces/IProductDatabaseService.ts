import { Product } from "@shared/types";

@Interface
export abstract class IProductDatabaseService {
    public abstract getAllProducts(): Promise<Product[]>;
    public abstract getProductId(sku: string): Promise<Product>;
}
