import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../src/constants/httpConstants";
import * as loanController from "../src/api/v1/controllers/loanController";
import * as loanService from "../src/api/v1/services/loanService";
import { Loan } from "../src/api/v1/models/loanModel";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("../src/api/v1/services/loanService");

describe("Loan Controller", () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: NextFunction;

    // reusable mocks for any controller tests
    beforeEach(() => {
        jest.clearAllMocks();
        mockReq = { params: {}, body: {} };
        mockRes = {
            status: jest.fn().mockReturnThis() as unknown as Response["status"],
            json: jest.fn() as unknown as Response["json"],
        };
        mockNext = jest.fn();
    });

    describe("getAllLoans", () => {
        it("should handle successful operation", async () => {
            const mockLoans: Loan[] = [
                {
                    id: 1,
                    createdAt: new Date(),
                    applicant: "Test Applicant",
                    amount: 1000,
                    status: "pending",
                },
            ];
            (loanService.getAllLoans as jest.Mock).mockReturnValue(mockLoans);

            await loanController.getAllLoansController(
                mockReq as Request,
                mockRes as Response,
                mockNext
            );

            expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
            expect(mockRes.json).toHaveBeenCalledWith({
                status: "success",
                data: mockLoans,
                message: "Loans successfully retireved",
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });

    describe("createLoan", () => {
        it("should handle successful creation", async () => {
            const mockBody = {
                applicant: "Test Applicant",
                amount: 1000,
                status: "pending",
            };

            const mockLoan: Loan = {
                id: 1,
                createdAt: new Date(),
                ...mockBody,
            };

            mockReq.body = mockBody;
            (loanService.createLoan as jest.Mock).mockReturnValue(mockLoan);

            await loanController.createLoanController(
                mockReq as Request,
                mockRes as Response,
                mockNext
            );

            expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.CREATED);
            expect(mockRes.json).toHaveBeenCalledWith({
                data: mockLoan,
                status: "success",
                message: "Loan created successfully",
            });
            expect(loanService.createLoan).toHaveBeenCalledWith(mockBody);
            expect(mockNext).not.toHaveBeenCalled();
        });
    });

    describe("updateLoanController", () => {
        it("should update a loan and return it", async () => {
            const loanId = "loan-123";
            const updates = {
                applicant: "Updated Applicant",
                amount: 2500,
                status: "approved",
            };
            const updatedLoan: Loan = {
                id: 1,
                createdAt: new Date(),
                ...updates,
            };

            mockReq.params = { id: loanId };
            mockReq.body = updates;
            (loanService.updateLoan as jest.Mock).mockReturnValue(updatedLoan);

            await loanController.updateLoanController(
                mockReq as Request,
                mockRes as Response,
                mockNext
            );

            expect(loanService.updateLoan).toHaveBeenCalledWith(loanId, updates);
            expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
            expect(mockRes.json).toHaveBeenCalledWith({
                status: "success",
                data: updatedLoan,
                message: "Loan updated successfully",
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });

    describe("deleteLoanController", () => {
        it("should delete a loan and return a success response", async () => {
            const loanId = "loan-123";
            mockReq.params = { id: loanId };
            (loanService.deleteLoan as jest.Mock).mockReturnValue(undefined);

            await loanController.deleteLoanController(
                mockReq as Request,
                mockRes as Response,
                mockNext
            );

            expect(loanService.deleteLoan).toHaveBeenCalledWith(loanId);
            expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
            expect(mockRes.json).toHaveBeenCalledWith({
                status: "success",
                data: "Loan successfully deleted",
                message: undefined,
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });

    describe("getLoanByIdController", () => {
        it("should return the requested loan", async () => {
            const loanId = "loan-123";
            const loan: Loan = {
                id: 1,
                createdAt: new Date(),
                applicant: "Test Applicant",
                amount: 1000,
                status: "pending",
            };
            mockReq.params = { id: loanId };
            (loanService.getLoanById as jest.Mock).mockReturnValue(loan);

            await loanController.getLoanByIdController(
                mockReq as Request,
                mockRes as Response,
                mockNext
            );

            expect(loanService.getLoanById).toHaveBeenCalledWith(loanId);
            expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: "Loan retrieved",
                data: loan,
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it("should return not found when the loan does not exist", async () => {
            const loanId = "missing-loan";
            mockReq.params = { id: loanId };
            (loanService.getLoanById as jest.Mock).mockReturnValue(null);

            await loanController.getLoanByIdController(
                mockReq as Request,
                mockRes as Response,
                mockNext
            );

            expect(loanService.getLoanById).toHaveBeenCalledWith(loanId);
            expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.NOT_FOUND);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: "Loan not found",
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });
});
