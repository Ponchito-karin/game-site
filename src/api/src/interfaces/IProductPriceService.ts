@Interface
export abstract class IProductPriceService {
    public abstract getPrice(productId: string): Promise<number> ;
}
