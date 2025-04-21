import { User } from "@shared/types";

@Interface
export abstract class IProfileService {
    public abstract getUserProfile(userId: string): Promise<User>;
    public abstract updateUserProfile(userId: string, data: Partial<User>): Promise<User>;
}
