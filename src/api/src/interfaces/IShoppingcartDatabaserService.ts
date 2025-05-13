import { CartItem } from "@shared/types";
import { Product } from "@shared/types";

@Interface
export abstract class IShoppingCartDatabaseService {
    public abstract getProductBySKU(sku: string): Promise<Product | undefined>;
    public abstract addItemToCart(sessionId: string, sku: string): Promise<void>;
    public abstract getCartItems(sessionId: string): Promise<CartItem[]>;
    public abstract removeItemFromCart(sessionId: string, sku: string): Promise<void>;
}
