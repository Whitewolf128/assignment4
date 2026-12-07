import request from "supertest";
import { afterEach, describe, expect, it, jest } from "@jest/globals";
import app from "../src/app";
import * as loanService from "../src/api/v1/services/loanService";
import { Loan } from "../src/api/v1/models/loanModel";

jest.mock("../src/api/v1/services/loanService");

const mockLoan: Loan = {
    id: 1,
    applicant: "Test Applicant",
    amount: 1000,
    status: "pending",
    createdAt: new Date("2026-01-02T03:04:05.000Z"),
};

const responseLoan = {
    ...mockLoan,
    createdAt: mockLoan.createdAt.toISOString(),
};

const validLoanData = {
    applicant: mockLoan.applicant,
    amount: mockLoan.amount,
    status: mockLoan.status,
};

describe("Loan Routes", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/v1/loans/", () => {
        it("should return all loans", async () => {
            jest.mocked(loanService.getAllLoans).mockResolvedValue([mockLoan]);

            const response = await request(app)
                .get("/api/v1/loans/")
                .set("Authorization", "Bearer test-token");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                status: "success",
                data: [responseLoan],
                message: "Loans successfully retireved",
            });
            expect(loanService.getAllLoans).toHaveBeenCalled();
        });
    });

    describe("POST /api/v1/loans/", () => {
        it("should create a loan with valid data", async () => {
            jest.mocked(loanService.createLoan).mockResolvedValue(mockLoan);

            const response = await request(app)
                .post("/api/v1/loans/")
                .set("Authorization", "Bearer test-token")
                .send(validLoanData);

            expect(response.status).toBe(201);
            expect(response.body).toEqual({
                status: "success",
                data: responseLoan,
                message: "Loan created successfully",
            });
            expect(loanService.createLoan).toHaveBeenCalledWith(validLoanData);
        });

        it("should reject invalid loan data", async () => {
            const response = await request(app)
                .post("/api/v1/loans/")
                .set("Authorization", "Bearer test-token")
                .send({
                    applicant: "A",
                    amount: -1,
                    status: "invalid",
                });

            expect(response.status).toBe(400);
            expect(response.body.error).toContain("Validation error");
            expect(loanService.createLoan).not.toHaveBeenCalled();
        });
    });

    describe("PUT /api/v1/loans/:id", () => {
        it("should update a loan with valid data", async () => {
            jest.mocked(loanService.updateLoan).mockResolvedValue(mockLoan);

            const response = await request(app)
                .put("/api/v1/loans/testId")
                .set("Authorization", "Bearer test-token")
                .send(validLoanData);

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                status: "success",
                data: responseLoan,
                message: "Loan updated successfully",
            });
            expect(loanService.updateLoan).toHaveBeenCalledWith(
                "testId",
                validLoanData
            );
        });

        it("should reject invalid update data", async () => {
            const response = await request(app)
                .put("/api/v1/loans/testId")
                .set("Authorization", "Bearer test-token")
                .send({ amount: -1 });

            expect(response.status).toBe(400);
            expect(response.body.error).toContain("Validation error");
            expect(loanService.updateLoan).not.toHaveBeenCalled();
        });
    });

    describe("DELETE /api/v1/loans/:id", () => {
        it("should delete a loan", async () => {
            jest.mocked(loanService.deleteLoan).mockResolvedValue();

            const response = await request(app)
                .delete("/api/v1/loans/testId")
                .set("Authorization", "Bearer test-token");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                status: "success",
                data: "Loan successfully deleted",
            });
            expect(loanService.deleteLoan).toHaveBeenCalledWith("testId");
        });
    });

    describe("GET /api/v1/loans/:id", () => {
        it("should return the requested loan", async () => {
            jest.mocked(loanService.getLoanById).mockResolvedValue(mockLoan);

            const response = await request(app)
                .get("/api/v1/loans/testId")
                .set("Authorization", "Bearer test-token");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                message: "Loan retrieved",
                data: responseLoan,
            });
            expect(loanService.getLoanById).toHaveBeenCalledWith("testId");
        });
    });
});
