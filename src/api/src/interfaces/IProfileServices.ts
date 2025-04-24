import { User } from "@shared/types";

@Interface
export abstract class IProfileService {
    public abstract getUserProfile(userId: number): Promise<User>;
    public abstract updateUserProfile(updateData: User): Promise<void>;
}
