import { describe, expect, test, beforeEach } from "vitest";
import { ProfileService } from "@api/services/ProfileService";
import { DatabaseService } from "@api/services/DatabaseService";
import { mock, MockProxy } from "vitest-mock-extended";
import { User } from "@shared/types";
import { PoolConnection } from "mysql2/promise";

describe("ProfileService - getUserProfile", () => {
    let profileService: ProfileService;
    let databaseServiceMock: MockProxy<DatabaseService>;
    let poolConnectionMock: MockProxy<PoolConnection>;

    beforeEach(() => {
        poolConnectionMock = mock<PoolConnection>();
        poolConnectionMock.release.mockImplementation(() => {});
        poolConnectionMock.connect.mockResolvedValue(undefined);
        databaseServiceMock = mock<DatabaseService>();
        databaseServiceMock.openConnection.mockResolvedValue(poolConnectionMock);
        profileService = new ProfileService(databaseServiceMock);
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

        databaseServiceMock.query.mockResolvedValue([mockUser]);

        const userProfile: User = await profileService.getUserProfile(mockUserId);

        // Assert that the returned user profile matches the mock data
        expect(userProfile).toEqual(mockUser);
    });

    test("should throw error if user is not found", async () => {
        const mockUserId: number = 123;

        databaseServiceMock.query.mockResolvedValue([]);

        // Expect the method to throw an error
        await expect(profileService.getUserProfile(mockUserId)).rejects.toThrowError(`User with ID ${mockUserId} not found.`);
    });

    test("should handle database query errors", async () => {
        const mockUserId: number = 123;

        databaseServiceMock.query.mockRejectedValue(new Error("Database error"));

        // Expect the method to throw an error
        await expect(profileService.getUserProfile(mockUserId)).rejects.toThrowError("Database error");
    });
});
