import { ILoginService } from "@api/interfaces/ILoginService";
import { LoginService } from "@api/services/LoginService";
import { describe, expect, test, vi } from "vitest";
import { createMockDatabaseService } from "../__helpers__/databaseService.helpers";
import { beforeEach } from "vitest";

beforeEach(() => {
    // Clear and reset all mocks
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("LoginService", () => {
    test("login returns user id", async () => {
        // Arrange
        const { query } = createMockDatabaseService();
        const loginService: ILoginService = new LoginService();
        const email: string = "test@gmail.com";
        const password: string = "test123";
        query.mockResolvedValue([{ CustomerId: 1 }]);
        // Act
        const result: number | null = await loginService.login(email, password);
        // Assert
        expect(query).toHaveBeenCalledOnce();
        expect(result).toBe(1);
    });

    test("after wrong input login returns null", async () => {
        // Arrange
        const { query } = createMockDatabaseService();
        const loginService: ILoginService = new LoginService();
        const email: string = "test@gmail.com";
        const password: string = "wrong password";
        query.mockResolvedValue([]);
        // Act
        const result: number | null = await loginService.login(email, password);

        // Assert
        expect(query).toHaveBeenCalledOnce();
        expect(result).toBe(null);
    });
});
