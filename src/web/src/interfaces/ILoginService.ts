export abstract class ILoginService {
    public abstract getLogin(email: string, password: string): Promise<{ userId: number }>;
}
