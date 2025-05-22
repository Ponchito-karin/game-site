import { ILoginService } from "@api/interfaces/ILoginService";
import { ISessionService } from "@api/interfaces/ISessionService";
import { LoginService } from "@api/services/LoginService";
import { SessionService } from "@api/services/SessionService";
import { Request, Response } from "express";
type LoginRequest = { email: string; password: string };

export class LoginController {
    private readonly _loginService: ILoginService = new LoginService();
    private readonly _sessionService: ISessionService = new SessionService();

    public async postLogin(req: Request, res: Response): Promise<void> {
        const body: LoginRequest = req.body as LoginRequest;
        const email: string = body.email;
        const password: string = body.password;
        if (!email || !password) {
            res.status(400).json({ error: "Email en wachtwoord zijn verplicht." });
            return;
        }
        const customerId: number | null = await this._loginService.login(email, password);
        if (!customerId) {
            res.status(401).json({ error: "Ongeldige inloggegevens." });
            return;
        }

        const sessionId: string | undefined = await this._sessionService.getSessionIdByUserId(customerId);
        res.cookie("session", sessionId).status(200).json({ userId: customerId });
        console.log("Login POST endpoint aangeroepen");
    }
}
