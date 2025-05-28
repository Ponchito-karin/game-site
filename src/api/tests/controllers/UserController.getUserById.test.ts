import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockRequest, createMockResponse, MockRequest, MockResponse } from "../__helpers__/express.helpers";
import { UserController } from "@api/controllers/UserController";
import { SessionService } from "@api/services/SessionService";
import { ProfileService } from "@api/services/ProfileService";
import { User } from "@shared/types";

// Mock the services
const sessionServiceMock: SessionService = {
    getUserIdBySession: vi.fn(),
} as unknown as SessionService;

const profileServiceMock: ProfileService = {
    getUserProfile: vi.fn(),
} as unknown as ProfileService;

describe("UserController - getUserById", () => {
    let userController: UserController;

    beforeEach(() => {
        vi.clearAllMocks();
        userController = new UserController(sessionServiceMock, profileServiceMock);
    });

    test("should return 200 and user profile if sessionId is valid", async () => {
        const mockSessionId: string = "valid-session-id";
        const mockUserId: number = 123;
        const mockUser: User = {
            customerId: mockUserId,
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            countryName: "USA",
            postcode: "1012BA",
            city: "Amsterdam",
            street_name: "KAka",
            street_number: "69",
        };

        // Mock session service
        sessionServiceMock.getUserIdBySession = vi.fn().mockResolvedValue(mockUserId);

        // Mock profile service
        profileServiceMock.getUserProfile = vi.fn().mockResolvedValue(mockUser);

        // Mock request and response
        const req: MockRequest = createMockRequest({
            cookies: { session: mockSessionId },
        });
        const res: MockResponse = createMockResponse();

        await userController.getUserById(req, res);

        expect(res.statusCode).toBe(200);
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({
            success: true,
            customerId: mockUserId,
            message: "User profile retrieved successfully.",
            user: mockUser,
        });
    });

    test("should return 401 if no sessionId is provided", async () => {
        const req: MockRequest = createMockRequest();
        const res: MockResponse = createMockResponse();

        await userController.getUserById(req, res);

        expect(res.statusCode).toBe(401);
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({ error: "Unauthorized: No session found." });
    });

    test("should return 401 if sessionId is invalid", async () => {
        sessionServiceMock.getUserIdBySession = vi.fn().mockResolvedValue(undefined);

        const req: MockRequest = createMockRequest({
            cookies: { session: "invalid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await userController.getUserById(req, res);

        expect(res.statusCode).toBe(401);
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({ error: "Unauthorized: Invalid session." });
    });

    test("should return 500 on unexpected error", async () => {
        sessionServiceMock.getUserIdBySession = vi.fn().mockRejectedValue(new Error("DB fail"));

        const req: MockRequest = createMockRequest({
            cookies: { session: "valid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await userController.getUserById(req, res);

        expect(res.statusCode).toBe(500);
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({
            success: false,
            message: "Internal server error while fetching user profile.",
        });
    });
});
