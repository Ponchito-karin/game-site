import { Request, Response } from "express";
import { ShoppingCartDatabaseService } from "../services/ShoppingCartDatabaseService";

type AddToCartRequest = Request<unknown, unknown, { sku: string }>;
interface CartItem {
    sku: string;
    title: string;
    price: number;
}

export class ShoppingCartController {
    private _cartService = new ShoppingCartDatabaseService();

    public async addToCart(req: AddToCartRequest, res: Response): Promise<void> {
        console.log("Ontvangen body in controller:", req.body);
        const { sku } = req.body;
        const sessionId: string | undefined = req.sessionId;

        // Log de sessionId om te zien of deze correct wordt meegegeven
        console.log("Session ID:", sessionId);
        if (!sku || !sessionId) {
            res.status(400).send("SKU of session ID ontbreekt");
            return;
        }

        console.log("Ontvangen sku vanuit request body:", sku);

        try {
            await this._cartService.addItemToCart(sessionId, sku);
            res.status(200).send("Product toegevoegd aan winkelwagen");
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                // Als error een instance is van de Error class, kunnen we veilig de message property gebruiken
                console.error("Fout in addToCart:", error.message);
                res.status(500).send(`Interne fout bij toevoegen aan winkelwagen: ${error.message}`);
            }
            else {
                // Als het geen Error is, stuur een generieke foutmelding
                console.error("Onbekende fout:", error);
                res.status(500).send("Onbekende fout bij toevoegen aan winkelwagen");
            }
        }
    }

    public async getCart(req: Request, res: Response): Promise<void> {
        const sessionId: string | undefined = req.sessionId;

        try {
            const cartItems: CartItem[] = await this._cartService.getCartItems(sessionId);
            res.status(200).json(cartItems);
        }
        catch (error) {
            console.error("Fout bij ophalen winkelwagen:", error);
            res.status(500).send("Fout bij ophalen winkelwagen");
        }
    }
}
