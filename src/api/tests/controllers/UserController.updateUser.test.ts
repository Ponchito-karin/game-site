import { describe, test, expect, beforeEach, vi, Mock } from "vitest";
import { UserController } from "@api/controllers/UserController";
import { mock, MockProxy } from "vitest-mock-extended";
import { createMockRequest, createMockResponse } from "../__helpers__/express.helpers";
import { SessionService } from "@api/services/SessionService";
import { ProfileService } from "@api/services/ProfileService";
import { Request, Response } from "express";
import { UpdateUserBody } from "@shared/types";
import type { MockRequest, MockResponse } from "node-mocks-http";

describe("UserController - updateUser", () => {
    let userController: UserController;
    let mockSessionService: MockProxy<SessionService>;
    let mockProfileService: MockProxy<ProfileService>;
    const getUserIdBySessionMock: Mock = vi.fn().mockResolvedValue(1);
    const updateUserProfileMock: Mock = vi.fn().mockResolvedValue(undefined);

    beforeEach(() => {
        // Mock services with bound methods
        mockSessionService = mock<SessionService>({
            getUserIdBySession: getUserIdBySessionMock,
        });
        mockProfileService = mock<ProfileService>({
            updateUserProfile: updateUserProfileMock,
        });

        userController = new UserController(mockSessionService, mockProfileService);
    });

    test("should return 200 and update user when valid session and body", async () => {
        const req: MockRequest<Request> = createMockRequest({
            body: {
                firstName: "Jane",
                lastName: "Doe",
                email: "jane.doe@example.com",
                postcode: "1012BA",
                city: "Amsterdam",
                street_name: "Zeedijk",
                street_number: 69,
                countryName: "Netherlands",
            } as UpdateUserBody,
            cookies: { session: "valid-session-id" },
            headers: {},
        });
        const res: MockResponse<Response> = createMockResponse();

        const mockUserId: number = 1;

        mockSessionService.getUserIdBySession.mockResolvedValueOnce(mockUserId);
        mockProfileService.updateUserProfile.mockResolvedValueOnce();

        await userController.updateUser(req, res);

        expect(getUserIdBySessionMock).toHaveBeenCalledWith("valid-session-id");
        expect(updateUserProfileMock).toHaveBeenCalledWith({
            customerId: mockUserId,
            firstName: "Jane",
            lastName: "Doe",
            email: "jane.doe@example.com",
            postcode: "1012BA",
            city: "Amsterdam",
            street_name: "Zeedijk",
            street_number: 69,
            countryName: "Netherlands",
        });

        expect(res._getStatusCode()).toBe(200);
        expect(res._getJSONData()).toEqual({
            message: "Profile updated successfully.",
            user: {
                customerId: mockUserId,
                firstName: "Jane",
                lastName: "Doe",
                email: "jane.doe@example.com",
                postcode: "1012BA",
                city: "Amsterdam",
                street_name: "Zeedijk",
                street_number: 69,
                countryName: "Netherlands",
            },
        });
    });

    test("should return 401 if session is missing", async () => {
        const req: MockRequest<Request> = createMockRequest({ body: {}, cookies: {}, headers: {} });
        const res: MockResponse<Response> = createMockResponse();

        await userController.updateUser(req, res);

        expect(res._getStatusCode()).toBe(401);
        expect(res._getJSONData()).toEqual({ error: "Unauthorized: No session found." });
    });

    test("should return 400 if required fields are missing", async () => {
        const req: MockRequest<Request> = createMockRequest({
            body: { firstName: "Jane" },
            cookies: { session: "valid-session-id" },
        });
        const res: MockResponse<Response> = createMockResponse();

        mockSessionService.getUserIdBySession.mockResolvedValueOnce(1);

        await userController.updateUser(req, res);

        expect(res._getStatusCode()).toBe(400);
        expect(res._getJSONData()).toEqual({ error: "Missing required fields." });
    });

    test("should return 500 on internal error", async () => {
        const req: MockRequest<Request> = createMockRequest({
            body: {
                firstName: "Jane",
                lastName: "Doe",
                email: "jane.doe@example.com",
                postcode: "1012BA",
                city: "Amsterdam",
                street_name: "Zeedijk",
                street_number: 69,
                countryName: "Netherlands",
            },
            cookies: { session: "valid-session-id" },
        });
        const res: MockResponse<Response> = createMockResponse();

        mockSessionService.getUserIdBySession.mockResolvedValueOnce(1);
        mockProfileService.updateUserProfile.mockRejectedValueOnce(new Error("DB down"));

        await userController.updateUser(req, res);

        expect(res._getStatusCode()).toBe(500);
        expect(res._getJSONData()).toEqual({ error: "Internal Server Error while updating profile." });
    });
});
