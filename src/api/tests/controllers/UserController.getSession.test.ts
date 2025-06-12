import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockRequest, createMockResponse, MockRequest, MockResponse } from "../__helpers__/express.helpers";
import { UserController } from "@api/controllers/UserController";
import { SessionService } from "@api/services/SessionService";

// A mock implementation of SessionService is created.
const sessionServiceMock: SessionService = {
    // fn: Creates a spy on a function, though can be initiated without one. Every time a function is invoked, it stores its call arguments, returns, and instances. Also, you can manipulate its behavior with methods.
    // If no function is given, mock will return undefined, when invoked.
    getUserIdBySession: vi.fn(), // The method getUserIdBySession is mocked
} as unknown as SessionService;

describe("UserController - getSession", () => {
    let userController: UserController;

    // Before each individual test case all mocks and states are cleared
    // Registers a callback function to be executed before each test within the current suite
    beforeEach(() => {
        vi.clearAllMocks();
        userController = new UserController(sessionServiceMock); // A new instance of UserController is initialized with the mocked SessionService
    });

    // Defines a test case with a given name and test function.
    test("should return 200 and session info if sessionId is valid", async () => {
        const mockSessionId: string = "valid-session-id";
        const mockUserId: number = 123;

        // mockResolvedValue: Accepts a value that will be resolved when the async function is called. TypeScript will only accept values that match the return type of the original function.
        sessionServiceMock.getUserIdBySession = vi.fn().mockResolvedValue(mockUserId); // simulation of a successful lookup of a user ID by session ID

        const req: MockRequest = createMockRequest({ // Simulates an Express request containing the session cookie.
            cookies: { session: mockSessionId },
        });

        const res: MockResponse = createMockResponse(); // Simulates a request with no cookies

        await userController.getSession(req, res);

        // toBe: Checks that a value is what you expect. It calls Object.is to compare values.
        expect(res.statusCode).toBe(200); // Asserts that the response status code is 200.

        const json: unknown = res._getJSONData(); // Validates that the returned JSON contains the expected session data.

        // toMatchObject: Used to check that a JavaScript object matches a subset of the properties of an object.
        expect(json).toMatchObject({
            success: true,
            session: {
                sessionId: mockSessionId,
                userId: mockUserId,
            },
        });
    });

    test("should return 401 if no sessionId is provided", async () => {
        const req: MockRequest = createMockRequest(); // Simulates a request with no cookies.
        const res: MockResponse = createMockResponse();

        await userController.getSession(req, res);

        expect(res.statusCode).toBe(401); // Asserts that the response status code is 401 and error.

        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({ error: "Unauthorized: No session found." });
    });

    test("should return 401 if sessionId is invalid", async () => {
        sessionServiceMock.getUserIdBySession = vi.fn().mockResolvedValue(undefined); // Simulates that no user ID was found for the given session ID

        const req: MockRequest = createMockRequest({
            cookies: { session: "invalid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await userController.getSession(req, res);

        // Asserts a 401 response and the appropriate error message
        expect(res.statusCode).toBe(401);
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({ error: "Unauthorized: Invalid session." });
    });

    test("should return 500 on unexpected error", async () => {
        // mockRejectedValue: Accepts an error that will be rejected when async function is called.
        sessionServiceMock.getUserIdBySession = vi.fn().mockRejectedValue(new Error("DB fail")); // The mock throws an error, simulating a backend failure.

        const req: MockRequest = createMockRequest({
            cookies: { session: "valid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await userController.getSession(req, res);

        expect(res.statusCode).toBe(500); // Asserts a 500 Internal Server Error response and a error message.
        const json: unknown = res._getJSONData();
        expect(json).toMatchObject({
            success: false,
            message: "Internal server error while fetching session.",
        });
    });
});
