import { describe, test, expect, vi, beforeEach, Mock } from "vitest";
import { UserController } from "@api/controllers/UserController";
import { ProfileService } from "@api/services/ProfileService";
import { Response, Request } from "express";
import { ISessionService } from "@api/interfaces/ISessionService";

export type MockRequest = Partial<Request> & {
    body?: unknown;
    headers: Record<string, string | string[]>;
    cookies: Record<string, unknown>;
    signedCookies: Record<string, unknown>;
    get: {
        (name: "set-cookie"): string[] | undefined;
        (name: string): string | undefined;
    };
};

export type MockResponse = Partial<Response> & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
};

export function createMockRequest(data: Partial<MockRequest> = {}): MockRequest {
    const headers: Record<string, string | string[]> = data.headers ?? {};

    return {
        body: data.body ?? {},
        headers,
        cookies: data.cookies ?? {},
        signedCookies: data.signedCookies ?? {},
        get: ((name: string) => {
            const headerKey: string | undefined = Object.keys(headers).find(
                key => key.toLowerCase() === name.toLowerCase()
            );
            const value: string | string[] | undefined = headerKey ? headers[headerKey] : undefined;

            if (name.toLowerCase() === "set-cookie") {
                return Array.isArray(value) ? value : value ? [value] : undefined;
            }

            return typeof value === "string"
                ? value
                : Array.isArray(value)
                    ? value.join(", ")
                    : undefined;
        }) as MockRequest["get"],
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
        postcode: string;
        city: string;
        street_name: string;
        street_number: string;
        countryName: string;
    } = {
        customerId: 1,
        firstName: "Jane",
        lastName: "Doe",
        email: "jane.doe@example.com",
        postcode: "1013AA",
        city: "Amsterdam",
        street_name: "Zorita",
        street_number: "12",
        countryName: "Netherlands",
    };

    let mockSessionService: ISessionService;
    let mockProfileService: Partial<ProfileService>;
    let controller: UserController;
    const getUserIdBySessionMock: Mock = vi.fn().mockResolvedValue(1);

    beforeEach(() => {
        mockSessionService = {
            createSession: vi.fn(),
            getSessionIdByUserId: getUserIdBySessionMock,
            getUserIdBySession: getUserIdBySessionMock,
            deleteSession: vi.fn(),
            deleteExpiredSessions: vi.fn(),
        };

        mockProfileService = {
            updateUserProfile: vi.fn().mockResolvedValue(undefined),
        };

        controller = new UserController(
            mockSessionService,
            mockProfileService as ProfileService
        );
    });

    test("should update user profile successfully", async () => {
        const req: MockRequest = createMockRequest({
            body: mockUser,
            headers: { "session-id": "valid-session-id" },
        });
        const res: MockResponse = createMockResponse();

        await controller.updateUser(req as Request, res as Response);

        expect(getUserIdBySessionMock).toHaveBeenCalledWith("valid-session-id");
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

        await controller.updateUser(req as Request, res as Response);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Missing required fields." });
    });
});
