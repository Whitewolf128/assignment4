import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { Request, Response, NextFunction } from "express";
import { validateRequest } from "../src/api/v1/middleware/validate";
import { loanSchemas } from "../src/api/v1/validations/loanValidation";
import { MiddlewareFunction } from "../src/api/v1/types/express";
import { HTTP_STATUS } from "../src/constants/httpConstants";

describe("Validation Middleware", () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: NextFunction;

    beforeEach(() => {
        mockReq = {
            body: {},
            params: {},
            query: {},
        };
        mockRes = {
            status: jest.fn((code: number) => mockRes as Response),
            json: jest.fn((body: any) => mockRes as Response),
        };
        mockNext = jest.fn();
    });

    it("should pass validation for valid loan data", () => {
        // Arrange
        mockReq.body = {
            applicant: "Valid Applicant",
            amount: 1000,
            status: "pending",
            extraField: "should be stripped",
        };
        const middleware: MiddlewareFunction = validateRequest(
            loanSchemas.create
        );

        // Act
        middleware(mockReq as Request, mockRes as Response, mockNext);

        // Assert
        expect(mockNext).toHaveBeenCalled();
        expect(mockRes.status).not.toHaveBeenCalled();
        expect(mockReq.body).toEqual({
            applicant: "Valid Applicant",
            amount: 1000,
            status: "pending",
        });
    });

    it("should fail validation when applicant is empty", () => {
        // Arrange
        mockReq.body = {
            applicant: "",
            amount: 1000,
            status: "pending",
        };
        const middleware: MiddlewareFunction = validateRequest(
            loanSchemas.create
        );

        // Act
        middleware(mockReq as Request, mockRes as Response, mockNext);

        // Assert
        expect(mockNext).not.toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.BAD_REQUEST);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: "Validation error: Body: applicant cannot be empty",
        });
    });

    it("should validate and strip unknown update fields", () => {
        mockReq.params = {
            id: "loan-123",
            extraParam: "should be stripped",
        };
        mockReq.body = {
            status: "paid",
            extraField: "should be stripped",
        };
        const middleware: MiddlewareFunction = validateRequest(
            loanSchemas.update
        );

        middleware(mockReq as Request, mockRes as Response, mockNext);

        expect(mockNext).toHaveBeenCalled();
        expect(mockRes.status).not.toHaveBeenCalled();
        expect(mockReq.params).toEqual({ id: "loan-123" });
        expect(mockReq.body).toEqual({ status: "paid" });
    });

    it("should reject invalid update parameters", () => {
        mockReq.params = { id: "" };
        mockReq.body = {};
        const middleware: MiddlewareFunction = validateRequest(
            loanSchemas.update
        );

        middleware(mockReq as Request, mockRes as Response, mockNext);

        expect(mockNext).not.toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(HTTP_STATUS.BAD_REQUEST);
        expect(mockRes.json).toHaveBeenCalledWith({
            error: "Validation error: Params: Item ID cannot be empty",
        });
    });
});
