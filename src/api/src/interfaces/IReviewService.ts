import { Reviews } from "@shared/types";

@Interface
export abstract class IReviewService {
    public abstract getReviewOfProduct(sku: string): Promise<Reviews[]>;
}
