import { describe, expect, test, beforeEach, vi } from "vitest";
import { ProfileService } from "@api/services/ProfileService";
import { User } from "@shared/types";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";
import { DatabaseService } from "@api/services/DatabaseService";

describe("ProfileService - getUserProfile", () => {
    /* A new instance of ProfileService is constructed with the mock methods injected.
    A mock instance of the DatabaseService is created using the helper function createMockDatabaseService. */
    let profileService: ProfileService;
    let mockDatabaseService: MockDatabaseService;

    /* beforeEach: Registers a callback function to be executed before each test within the current suite.
    All previous mock calls are cleared.
    A new mock DatabaseService is initialized.
    The openConnection method is mocked to resolve to a pool connection object.
    The ProfileService is instantiated using the mocked database service. */
    beforeEach(() => {
        vi.clearAllMocks();
        mockDatabaseService = createMockDatabaseService();

        // mockResolvedValue: Accepts a value that will be resolved when the async function is called. TypeScript will only accept values that match the return type of the original function.
        mockDatabaseService.openConnection.mockResolvedValue(mockDatabaseService.poolConnection);

        profileService = new ProfileService({
            openConnection: mockDatabaseService.openConnection,
            query: mockDatabaseService.query,
        } as unknown as DatabaseService);
    });

    // Defines a test case with a given name and test function. The test function can optionally be configured with test options.
    test("should return user profile when user exists", async () => {
        // A mock user is defined and returned as the simulated result of a database query.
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
        // mockResolvedValueOnce: Accepts a value that will be resolved during the next function call. TypeScript will only accept values that match the return type of the original function. If chained, each consecutive call will resolve the specified value.
        mockDatabaseService.query.mockResolvedValueOnce([mockUser]);

        const userProfile: User = await profileService.getUserProfile(mockUserId); // Executes the method with the mock user ID.

        // Asserts that the correct SQL query was executed with the expected parameters.
        expect(mockDatabaseService.query).toHaveBeenCalledWith( // toHaveBeenCalledWith: Ensure that a mock function is called with specific arguments. Also under the alias expect.toBeCalledWith.
            mockDatabaseService.poolConnection,
            "SELECT customerId, firstName, lastName, email, postcode, city, street_name, street_number, countryName FROM customer WHERE customerId = ?",
            mockUserId
        );

        // Verifies that the returned user profile matches the expected mock data
        expect(userProfile).toEqual(mockUser); // toEqual: Used when you want to check that two objects have the same value. This matcher recursively checks the equality of all fields, rather than checking for object identity.
    });

    test("should throw error if user is not found", async () => {
        const mockUserId: number = 123;

        mockDatabaseService.query.mockResolvedValueOnce([]); // simulation: The query resolves to an empty array, simulating a case where no user is found

        // Asserts that the method throws an error with a message
        await expect(profileService.getUserProfile(mockUserId)).rejects.toThrowError( // toThrowError: Used to test that a function throws when it is called. Alias for expect.toThrow.
            `User with ID ${mockUserId} not found.`
        );
    });

    test("should handle database query errors", async () => {
        const mockUserId: number = 123;

        // simulation of a database error during query execution
        mockDatabaseService.query.mockRejectedValueOnce(new Error("Database error")); // mockRejectedValueOnce: Accepts a value that will be rejected during the next function call. If chained, each consecutive call will reject the specified value.

        // Asserts that the thrown error from the query is not swallowed or altered
        await expect(profileService.getUserProfile(mockUserId)).rejects.toThrowError("Database error");
    });
});
