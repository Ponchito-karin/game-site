import { LoginResponse } from "@shared/types";
import { ILoginService } from "@web/interfaces/ILoginService";

export class LoginService implements ILoginService {
    public async getLogin(email: string, password: string): Promise<LoginResponse> {
        const response: Response = await fetch("http://localhost:3001/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            credentials: "include",
        });

        if (!response.ok) {
            const error: { error: string } = await response.json() as { error: string };
            throw new Error(error.error);
        }
        const result: LoginResponse = (await response.json()) as LoginResponse;
        return result;
    }
}
