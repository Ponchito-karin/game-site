import { beforeEach, describe, expect, test, vi } from "vitest";
import { PaymentService } from "@api/services/PaymentService";
import { DatabaseService } from "@api/services/DatabaseService";
import type { PoolConnection } from "mysql2/promise";

/**
 * Reset alle mocks voor elke test zodat ze schoon starten
 */
beforeEach(() => {
    vi.clearAllMocks();
});

describe("PaymentService", () => {
    /**
     * Test: getTransactionIdByOrderId haalt een transactionId op uit de database als die bestaat.
     */
    test("getTransactionIdByOrderId returns transactionId when found", async () => {
        // Arrange: Maak een mock database verbinding met een mock query methode die een transactionId teruggeeft
        const mockConnection: Partial<PoolConnection> = {
            query: vi.fn().mockResolvedValue([[{ transactionId: "tx123" }]]),
            release: vi.fn(),
        };

        // Mock de DatabaseService zodat openConnection de mockConnection teruggeeft
        const mockDatabaseService: Partial<DatabaseService> = {
            openConnection: vi.fn().mockResolvedValue(mockConnection as PoolConnection),
        };

        // Maak een PaymentService instance met de mockDatabaseService
        const paymentService: PaymentService = new PaymentService(mockDatabaseService as unknown as DatabaseService);

        // Act: Roep de methode aan die we testen
        const transactionId: string | null = await paymentService.getTransactionIdByOrderId("order123");

        // Assert: Controleer of de database connectie en query methoden zijn aangeroepen met juiste parameters
        expect(mockDatabaseService.openConnection).toHaveBeenCalled();
        expect(mockConnection.query).toHaveBeenCalledWith(
            "SELECT transactionId FROM orders WHERE orderId = ?",
            ["order123"]
        );

        // Controleer of de methode de juiste transactionId teruggeeft
        expect(transactionId).toBe("tx123");
    });

    /**
     * Test: getTransactionIdByOrderId geeft null terug als er geen order gevonden is.
     */
    test("getTransactionIdByOrderId returns null when no order found", async () => {
        // Arrange: Mock database verbinding met lege resultaten
        const mockConnection: Partial<PoolConnection> = {
            query: vi.fn().mockResolvedValue([[]]), // lege array betekent geen resultaat
            release: vi.fn(),
        };

        // Mock DatabaseService met deze connection
        const mockDatabaseService: Partial<DatabaseService> = {
            openConnection: vi.fn().mockResolvedValue(mockConnection as PoolConnection),
        };

        // Maak PaymentService met mock database
        const paymentService: PaymentService = new PaymentService(mockDatabaseService as unknown as DatabaseService);

        // Act: Roep de methode aan
        const transactionId: string | null = await paymentService.getTransactionIdByOrderId("order123");

        // Assert: Methode moet null teruggeven als niets gevonden is
        expect(transactionId).toBeNull();
    });

    /**
     * Test: getPaymentStatus retourneert status 'Paid' en roept clearCart aan om winkelwagen te legen
     */
    test("returns status and clears cart when status is Paid", async () => {
        // Mock global.fetch om een succesvolle fetch met status 'Paid' te simuleren
        (global.fetch as ReturnType<typeof vi.fn>) = vi.fn().mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue({ status: "Paid" }),
        } as unknown as Response);

        // Mock clearCart functie met juiste type, om te controleren of deze wordt aangeroepen
        const mockClearCart: (sessionId: string) => Promise<void> = vi.fn();

        // Mock een lege DatabaseService
        const mockDatabaseService: DatabaseService = {} as DatabaseService;

        // Maak PaymentService instance
        const paymentService: PaymentService = new PaymentService(mockDatabaseService);

        // Overschrijf de clearCart methode in shoppingCartService met onze mock functie
        paymentService["shoppingCartService"].clearCart = mockClearCart;

        // Act: Roep getPaymentStatus aan met een transactienummer en sessie-id
        const status: string = await paymentService.getPaymentStatus("tx123", "session123");

        // Assert: Controleer of fetch is aangeroepen met juiste URL en headers
        expect(global.fetch).toHaveBeenCalledWith(
            "https://psp.api.lucastars.hbo-ict.cloud/payments/tx123",
            expect.objectContaining({
                method: "GET",
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                headers: expect.objectContaining({
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                    Authorization: expect.stringContaining("Bearer"),
                    Accept: "application/json",
                }),
            })
        );

        // Controleer of clearCart is aangeroepen met juiste sessie-id
        expect(mockClearCart).toHaveBeenCalledWith("session123");

        // Controleer of status correct 'Paid' is
        expect(status).toBe("Paid");
    });
});
