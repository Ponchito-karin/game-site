import { describe, test, expect, vi, beforeEach } from "vitest";
import { UserController } from "@api/controllers/UserController";
import { SessionService } from "@api/services/SessionService";
import { ProfileService } from "@api/services/ProfileService";
import { Response, Request } from "express";

export type MockRequest = Partial<Request> & {
    body?: unknown;
    headers?: unknown;
    cookies?: unknown;
};

export type MockResponse = Partial<Response> & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
};

export function createMockRequest(data: Partial<MockRequest> = {}): MockRequest {
    return {
        body: data.body || {},
        headers: data.headers || {},
        cookies: data.cookies || {},
    };
}

export function createMockResponse(): MockResponse {
    const res: Partial<Response> = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res as MockResponse;
}

describe("UserController - updateUser", () => {
    const mockUser: {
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

    let mockSessionService: Partial<SessionService>;
    let mockProfileService: Partial<ProfileService>;
    let controller: UserController;

    beforeEach(() => {
        vi.clearAllMocks();
        mockSessionService = {
            getUserIdBySession: vi.fn().mockResolvedValue(1),
        };
        mockProfileService = {
            updateUserProfile: vi.fn().mockResolvedValue(undefined),
        };
        controller = new UserController(mockSessionService, mockProfileService);
    });

    test("should update user profile successfully", async () => {
        const req: MockRequest = createMockRequest({
            body: mockUser,
            headers: { "session-id": "valid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await controller.updateUser(req, res);

        expect(mockSessionService.getUserIdBySession).toHaveBeenCalledWith("valid-session-id");
        expect(mockProfileService.updateUserProfile).toHaveBeenCalledWith({
            ...mockUser,
            customerId: 1,
        });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            message: "Profile updated successfully.",
            user: { ...mockUser, customerId: 1 },
        });
    });

    test("should return 400 if required fields are missing", async () => {
        const req: MockRequest = createMockRequest({
            body: { firstName: "Jane" },
            headers: { "session-id": "valid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await controller.updateUser(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Missing required fields." });
    });
});
