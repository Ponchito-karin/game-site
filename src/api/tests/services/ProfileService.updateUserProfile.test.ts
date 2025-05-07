import { describe, test, expect, beforeEach, Mock } from "vitest";
import { ProfileService } from "@api/services/ProfileService";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";
import { PoolConnection } from "mysql2/promise";
import { ResultSetHeader } from "mysql2";
import { User } from "@shared/types";

describe("ProfileService - updateUserProfile", () => {
    let profileService: ProfileService;
    let mockDatabaseService: MockDatabaseService;
    let poolConnectionMock: PoolConnection;

    beforeEach(() => {
        mockDatabaseService = createMockDatabaseService();
        poolConnectionMock = mockDatabaseService.poolConnection;

        profileService = new ProfileService(mockDatabaseService as never);
    });

    test("should update the user profile when user exists", async () => {
        const updateData: User = {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            countryName: "USA",
            customerId: 123,
        };

        const queryMock: Mock = mockDatabaseService.query as Mock;

        queryMock.mockResolvedValueOnce({ affectedRows: 1 } as ResultSetHeader);

        await profileService.updateUserProfile(updateData);

        expect(mockDatabaseService.openConnection).toHaveBeenCalledTimes(1);
        expect(queryMock).toHaveBeenCalledWith(
            poolConnectionMock,
            expect.stringContaining("UPDATE customer"),
            updateData.firstName,
            updateData.lastName,
            updateData.email,
            updateData.countryName,
            updateData.customerId
        );
    });

    test("should throw an error when no rows are affected (user not found)", async () => {
        const updateData: User = {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            countryName: "USA",
            customerId: 123,
        };

        const queryMock: Mock = mockDatabaseService.query as Mock;

        queryMock.mockResolvedValueOnce({ affectedRows: 0 } as ResultSetHeader);

        await expect(profileService.updateUserProfile(updateData)).rejects.toThrowError(
            `User with Id: ${updateData.customerId} not found`
        );
    });

    test("should properly handle database connection errors", async () => {
        const updateData: User = {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            countryName: "USA",
            customerId: 123,
        };

        const queryMock: Mock = mockDatabaseService.query as Mock;

        queryMock.mockRejectedValueOnce(new Error("Database error"));

        await expect(profileService.updateUserProfile(updateData)).rejects.toThrowError("Database error");
    });
});
