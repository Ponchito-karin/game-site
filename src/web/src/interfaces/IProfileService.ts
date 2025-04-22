import { User } from "@shared/types";

export abstract class IProfileService {
    public abstract getUserById(id: string): Promise<User>;
    public abstract updateUser(id: string, data: Partial<Pick<User, "name" | "email">>): Promise<User>;
}
