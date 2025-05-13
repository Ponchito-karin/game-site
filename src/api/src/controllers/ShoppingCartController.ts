import { Request, Response } from "express";
import { ShoppingCartDatabaseService } from "../services/ShoppingCartDatabaseService";

type AddToCartRequest = Request<unknown, unknown, { sku: string }>;

export class ShoppingCartController {
    private _cartService = new ShoppingCartDatabaseService();

    public async addToCart(req: AddToCartRequest, res: Response): Promise<void> {
        console.log("Ontvangen body in controller:", req.body);
        const { sku } = req.body;
        const sessionId: string | undefined = req.sessionId;
        console.log(sessionId);

        // Log de sessionId om te zien of deze correct wordt meegegeven
        console.log("Session ID:", sessionId);
        if (!sku || !sessionId) {
            res.status(400).send("SKU of session ID ontbreekt");
            return;
        }

        console.log("Ontvangen sku vanuit request body:", sku);

        try {
            // Controleer of het product al in de winkelwagen zit voor deze sessie

            // Voeg product toe aan de winkelwagen als het nog niet in de cart zit
            await this._cartService.addItemToCart(sessionId, sku);
            res.status(200).send("Product succesvol toegevoegd aan winkelwagen");
        }
        catch (error: unknown) {
            console.error("Fout in addToCart:", error);
            res.status(500).send("Interne fout bij toevoegen aan winkelwagen");
        }
    }

    public async getCart(req: Request, res: Response): Promise<void> {
        const sessionId: string | undefined = req.sessionId;

        try {
            const cartItems: unknown[] = await this._cartService.getCartItems(sessionId);
            res.status(200).json(cartItems);
        }
        catch (error) {
            console.error("Fout bij ophalen winkelwagen:", error);
            res.status(500).send("Fout bij ophalen winkelwagen");
        }
    }

    public async removeItemFromCart(req: AddToCartRequest, res: Response): Promise<void> {
        const { sku } = req.body;
        const sessionId: string | undefined = req.sessionId;

        if (!sku || !sessionId) {
            res.status(400).send("SKU of session ontbreekt");
            return;
        }

        try {
            await this._cartService.removeItemFromCart(sessionId, sku);
            res.status(200).send("Product verwijderd uit winkelwagen");
        }
        catch (error) {
            console.error("Fout bij verwijderen uit winkelwagen:", error);
            res.status(500).send("Interne fout bij verwijderen uit winkelwagen");
        }
    }
}
