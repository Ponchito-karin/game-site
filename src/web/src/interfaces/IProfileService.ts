import { User } from "@shared/types";

export abstract class IProfileService {
    public abstract loadProfile(): Promise<void>;
    public abstract renderUserProfile(user: User): void;
    public abstract handleUpdateUser(event: Event): Promise<void>;
}
