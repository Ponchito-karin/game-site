import { describe, expect, test, beforeEach, vi } from "vitest";
import { ProfileService } from "@api/services/ProfileService";
import { User } from "@shared/types";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";
import { DatabaseService } from "@api/services/DatabaseService";

describe("ProfileService - getUserProfile", () => {
    let profileService: ProfileService;
    let mockDatabaseService: MockDatabaseService;

    beforeEach(() => {
        vi.clearAllMocks();
        mockDatabaseService = createMockDatabaseService();

        mockDatabaseService.openConnection.mockResolvedValue(mockDatabaseService.poolConnection);

        profileService = new ProfileService({
            openConnection: mockDatabaseService.openConnection,
            query: mockDatabaseService.query,
        } as unknown as DatabaseService);
    });

    test("should return user profile when user exists", async () => {
        const mockUserId: number = 123;
        const mockUser: User = {
            customerId: mockUserId,
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            postcode: "1012AA",
            city: "Madrid",
            street_name: "Hama",
            street_number: "32",
            countryName: "USA",
        };

        mockDatabaseService.query.mockResolvedValueOnce([mockUser]);

        const userProfile: User = await profileService.getUserProfile(mockUserId);

        expect(mockDatabaseService.query).toHaveBeenCalledWith(
            mockDatabaseService.poolConnection,
            "SELECT customerId, firstName, lastName, email, postcode, city, street_name, street_number, countryName FROM customer WHERE customerId = ?",
            mockUserId
        );

        expect(userProfile).toEqual(mockUser);
    });

    test("should throw error if user is not found", async () => {
        const mockUserId: number = 123;

        mockDatabaseService.query.mockResolvedValueOnce([]);

        await expect(profileService.getUserProfile(mockUserId)).rejects.toThrowError(
            `User with ID ${mockUserId} not found.`
        );
    });

    test("should handle database query errors", async () => {
        const mockUserId: number = 123;

        mockDatabaseService.query.mockRejectedValueOnce(new Error("Database error"));

        await expect(profileService.getUserProfile(mockUserId)).rejects.toThrowError("Database error");
    });
});
