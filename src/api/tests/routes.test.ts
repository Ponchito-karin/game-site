import { beforeEach, describe, expect, test, vi } from "vitest";

import { createMockDatabaseService } from "./__helpers__/databaseService.helpers";
const { query } = createMockDatabaseService();

import { app } from "@api/index";
import { createTestApp, TestApp, TestResponse } from "./__helpers__/express.helpers";

beforeEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
});

describe("User Routes", () => {
    test("PUT /user should update user profile successfully", async () => {
        const testApp: TestApp = createTestApp(app);
        const mockUserData: {
            customerId: number;
            firstName: string;
            lastName: string;
            email: string;
            countryName: string;
        } = {
            customerId: 1,
            firstName: "Jane",
            lastName: "Doe",
            email: "jane.doe@example.com",
            countryName: "Netherlands",
        };

        console.log("Test 1 - Mock user data:", mockUserData);

        query.mockResolvedValue([{ affectedRows: 1 }]);
        console.log("Test 1 - Mocked query resolved with affectedRows: 1");

        const response: TestResponse = await testApp
            .put("/user")
            .send(mockUserData)
            .set("x-session", "valid-session-id");

        console.log("Test 1 - Response status:", response.status);
        console.log("Test 1 - Response body:", response.body);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ message: "User updated successfully", user: mockUserData });
    });

    test("PUT /user should throw error if no rows affected", async () => {
        const testApp: TestApp = createTestApp(app);
        const mockUserData: {
            customerId: number;
            firstName: string;
            lastName: string;
            email: string;
            countryName: string;
        } = {
            customerId: 1,
            firstName: "Jane",
            lastName: "Doe",
            email: "jane.doe@example.com",
            countryName: "Netherlands",
        };

        console.log("Test 2 - Mock user data:", mockUserData);

        query.mockResolvedValue([{ affectedRows: 0 }]);
        console.log("Test 2 - Mocked query resolved with affectedRows: 0");

        const response: TestResponse = await testApp
            .put("/user")
            .send(mockUserData)
            .set("x-session", "valid-session-id");

        console.log("Test 2 - Response status:", response.status);
        console.log("Test 2 - Response body:", response.body);

        expect(response.status).toBe(400);
        expect((response.body as { message: string }).message).toBe("User with Id: 1 not found");
    });
});
