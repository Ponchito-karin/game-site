@Interface
export abstract class ILoginService {
    public abstract login(email: string, password: string): Promise<number | null>;
}
