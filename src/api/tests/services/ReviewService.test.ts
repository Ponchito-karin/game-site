import { Reviews } from "@shared/types";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { createMockDatabaseService, MockDatabaseService } from "../__helpers__/databaseService.helpers";
import { ReviewService } from "@api/services/ReviewService";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("ReviewService", () => {
    test("getReviewOfProduct succeeds", async () => {
        // Arrange
        const testReview: Reviews[] = [
            { sku: "g", author: "mick", review_html: "Werkt dite?", recommended: true, created: "2025-04-17T13:12:23.000Z" },
        ];
        const sku: string = testReview[0].sku;

        const reviewService: ReviewService = new ReviewService();
        const mockDatabaseService: MockDatabaseService = createMockDatabaseService();
        mockDatabaseService.query.mockResolvedValueOnce(testReview);
        // Act
        const reviews: Reviews[] = await reviewService.getReviewOfProduct(sku);

        // Assert
        expect(mockDatabaseService.query).toBeCalledWith(
            expect.anything(),
            "SELECT sku, author, review_html, recommended, created FROM review WHERE sku = ?",
            sku
        );
        expect(reviews).toEqual(testReview);
    });
});
