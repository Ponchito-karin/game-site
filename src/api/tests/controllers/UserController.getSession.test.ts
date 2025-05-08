import { beforeEach, describe, expect, test, vi } from "vitest";
import {
    createMockRequest,
    createMockResponse,
    MockRequest,
    MockResponse
} from "../__helpers__/express.helpers";
import { UserController } from "@api/controllers/UserController";
import { SessionService } from "@api/services/SessionService";

const sessionServiceMock: SessionService = {
    getUserIdBySession: vi.fn(),
} as unknown as SessionService;

describe("UserController - getSession", () => {
    let userController: UserController;

    beforeEach(() => {
        vi.clearAllMocks();
        userController = new UserController(sessionServiceMock);
    });

    test("should return 200 and session info if sessionId is valid", async () => {
        const mockSessionId: string = "valid-session-id";
        const mockUserId: number = 123;

        sessionServiceMock.getUserIdBySession = vi.fn().mockResolvedValue(mockUserId);

        const req: MockRequest = createMockRequest({
            cookies: { session: mockSessionId },
        });

        const res: MockResponse = createMockResponse();

        await userController.getSession(req, res);

        expect(res.statusCode).toBe(200);
        const json: unknown = res._getJSONData();

        // Typecontrole afdwingen
        expect(json).toMatchObject({
            success: true,
            session: {
                sessionId: mockSessionId,
                userId: mockUserId,
            },
        });
    });

    test("should return 401 if no sessionId is provided", async () => {
        const req: MockRequest = createMockRequest();
        const res: MockResponse = createMockResponse();

        await userController.getSession(req, res);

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

        await userController.getSession(req, res);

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

        await userController.getSession(req, res);

        expect(res.statusCode).toBe(500);
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({
            success: false,
            message: "Internal server error while fetching session.",
        });
    });
});
