import { ReviewController } from "@api/controllers/ReviewController";
import { ReviewService } from "@api/services/ReviewService";
import { Reviews } from "@shared/types";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockRequest, createMockResponse, MockRequest, MockResponse } from "../__helpers__/express.helpers";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("ReviewController", () => {
    test("ReviewController succeeds", async () => {
        // Arange
        const testReview: Reviews[] = [
            { sku: "g", author: "mick", review_html: "Werkt dite?", recommended: true, created: "2025-04-17T13:12:23.000Z" },
        ];
        vi.spyOn(ReviewService.prototype, "getReviewOfProduct").mockResolvedValue(testReview);
        const reviewController: ReviewController = new ReviewController();
        const request: MockRequest = createMockRequest();
        const response: MockResponse = createMockResponse();

        // Act
        await reviewController.getReviewOfProduct(request, response);

        // Assert
        expect(response._getStatusCode()).toBe(200);
        const returned: Reviews[] = response._getJSONData() as Reviews[];
        expect(returned).toEqual(testReview);
    });

    test("ReviewController failes", async () => {
        // Arange
        vi.spyOn(ReviewService.prototype, "getReviewOfProduct").mockRejectedValue(new Error("Database down"));
        const reviewController: ReviewController = new ReviewController();
        const request: MockRequest = createMockRequest();
        const response: MockResponse = createMockResponse();

        // Act
        await reviewController.getReviewOfProduct(request, response);

        // Assert
        expect(response._getStatusCode()).toBe(500);

        const body: { error: string } = response._getJSONData() as { error: string };
        expect(body).toHaveProperty("error");
    });
});
