import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import {
    DocumentSnapshot,
    QuerySnapshot,
    Timestamp,
} from "firebase-admin/firestore";
import * as loanService from "../src/api/v1/services/loanService";
import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import { Loan } from "../src/api/v1/models/loanModel";

jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("Loan Service", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should retrieve all loans and convert Firestore timestamps", async () => {
        const createdAt = new Date("2026-01-02T03:04:05.000Z");
        const date = new Date("2026-02-03T04:05:06.000Z");
        const docData = {
            applicant: "Test Applicant",
            amount: 1000,
            status: "pending",
            createdAt: Timestamp.fromDate(createdAt),
            date: Timestamp.fromDate(date),
        };
        const snapshot = {
            docs: [{ id: "loan-1", data: () => docData }],
        } as unknown as QuerySnapshot;
        jest.mocked(firestoreRepository.getDocuments).mockResolvedValue(snapshot);

        const result = await loanService.getAllLoans();

        expect(firestoreRepository.getDocuments).toHaveBeenCalledWith("loans");
        expect(result).toEqual([
            {
                id: "loan-1",
                ...docData,
                createdAt,
                date,
            },
        ]);
    });

    it("should create a loan successfully", async () => {
        const loanData = {
            applicant: "Test Applicant",
            amount: 1000,
            status: "pending",
        };
        jest.mocked(firestoreRepository.createDocument).mockResolvedValue(
            "loan-1"
        );

        const startedAt = Date.now();
        const result: Loan = await loanService.createLoan(loanData);
        const completedAt = Date.now();

        expect(firestoreRepository.createDocument).toHaveBeenCalledWith(
            "loans",
            expect.objectContaining({
                ...loanData,
                createdAt: expect.any(Date),
            })
        );
        expect(result).toEqual(
            expect.objectContaining({ id: "loan-1", ...loanData })
        );
        expect(result.createdAt.getTime()).toBeGreaterThanOrEqual(startedAt);
        expect(result.createdAt.getTime()).toBeLessThanOrEqual(completedAt);
    });

    it("should retrieve a loan by ID and convert its Firestore timestamp", async () => {
        const createdAt = new Date("2026-01-02T03:04:05.000Z");
        const doc = {
            id: "loan-1",
            data: () => ({
                applicant: "Test Applicant",
                amount: 1000,
                status: "pending",
                createdAt: Timestamp.fromDate(createdAt),
            }),
        } as unknown as DocumentSnapshot;
        jest.mocked(firestoreRepository.getDocumentById).mockResolvedValue(doc);

        const result = await loanService.getLoanById("loan-1");

        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "loans",
            "loan-1"
        );
        expect(result).toEqual({
            id: "loan-1",
            applicant: "Test Applicant",
            amount: 1000,
            status: "pending",
            createdAt,
        });
    });

    it("should throw when retrieving a loan that does not exist", async () => {
        jest.mocked(firestoreRepository.getDocumentById).mockResolvedValue(null);

        await expect(loanService.getLoanById("missing-loan")).rejects.toThrow(
            "Loan with ID missing-loan not found"
        );
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "loans",
            "missing-loan"
        );
    });

    it("should update an existing loan", async () => {
        const createdAt = new Date("2026-01-02T03:04:05.000Z");
        const doc = {
            id: "loan-1",
            data: () => ({
                applicant: "Original Applicant",
                amount: 1000,
                status: "pending",
                createdAt,
            }),
        } as unknown as DocumentSnapshot;
        const updates = {
            applicant: "Updated Applicant",
            amount: 1500,
            status: "approved",
        };
        jest.mocked(firestoreRepository.getDocumentById).mockResolvedValue(doc);
        jest.mocked(firestoreRepository.updateDocument).mockResolvedValue();

        const result = await loanService.updateLoan("loan-1", updates);

        const expectedLoan = {
            id: "loan-1",
            ...updates,
            createdAt,
        };
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "loans",
            "loan-1"
        );
        expect(firestoreRepository.updateDocument).toHaveBeenCalledWith(
            "loans",
            "loan-1",
            expectedLoan
        );
        expect(result).toEqual(expectedLoan);
    });

    it("should not update a loan that does not exist", async () => {
        jest.mocked(firestoreRepository.getDocumentById).mockResolvedValue(null);

        await expect(
            loanService.updateLoan("missing-loan", {
                applicant: "Updated Applicant",
                amount: 1500,
                status: "approved",
            })
        ).rejects.toThrow("Loan with ID missing-loan not found");
        expect(firestoreRepository.updateDocument).not.toHaveBeenCalled();
    });

    it("should delete an existing loan", async () => {
        const doc = {
            id: "loan-1",
            data: () => ({
                applicant: "Test Applicant",
                amount: 100,
                status: "pending",
                createdAt: new Date(),
            }),
        } as unknown as DocumentSnapshot;
        jest.mocked(firestoreRepository.getDocumentById).mockResolvedValue(doc);
        jest.mocked(firestoreRepository.deleteDocument).mockResolvedValue();

        await loanService.deleteLoan("loan-1");

        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "loans",
            "loan-1"
        );
        expect(firestoreRepository.deleteDocument).toHaveBeenCalledWith(
            "loans",
            "loan-1"
        );
    });

    it("should not delete a loan that does not exist", async () => {
        jest.mocked(firestoreRepository.getDocumentById).mockResolvedValue(null);

        await expect(loanService.deleteLoan("missing-loan")).rejects.toThrow(
            "Loan with ID missing-loan not found"
        );
        expect(firestoreRepository.deleteDocument).not.toHaveBeenCalled();
    });
});
