import { ILoginService } from "@api/interfaces/ILoginService";
import { DatabaseService } from "./DatabaseService";
import { PoolConnection } from "mysql2/promise";

export class LoginService implements ILoginService {
    private readonly _databaseService: DatabaseService = new DatabaseService();
    public async login(email: string, password: string): Promise<number | null> {
        const databaseConnection: PoolConnection = await this._databaseService.openConnection();
        try {
            const result: { CustomerId: number }[] = await this._databaseService.query<{ CustomerId: number }[]>(
                databaseConnection,
                "SELECT CustomerId FROM customer WHERE Email = ? AND password = ?",
                email,
                password
            );
            if (result.length === 0) {
                return null;
            }
            return result[0].CustomerId;
        }
        catch {
            console.error("tijdelijke catch");
            return null;
        }
    }
}
