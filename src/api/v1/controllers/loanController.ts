import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import * as loanService from "../services/loanService";
import { Loan } from "../models/loanModel";
import { successResponse } from "../models/responseModel";

/**
 * Manages requests and reponses to retrieve all Items
 * @param req - The express Request
 * @param res  - The express Response
 * @param next - The express middleware chaining function
 */
export const getAllLoansController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const loans: Loan[] = await loanService.getAllLoans();
        res.status(HTTP_STATUS.OK).json(
            successResponse(loans, "Loans successfully retireved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Manages requests, reponses, and validation to create an Loan
 * @param req - The express Request
 * @param res  - The express Response
 * @param next - The express middleware chaining function
 */

export const createLoanController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Extract only the fields we want (destructuring)
        // const name: string = req.body.name;
        // const description: string = req.body.description;
        const { applicant, amount, status } = req.body;

        const newLoan: Loan = await loanService.createLoan({
            applicant,
            amount,
            status,
        });
        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newLoan, "Loan created successfully")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Manages requests and reponses to update an Loans
 * @param req - The express Request
 * @param res  - The express Response
 * @param next - The express middleware chaining function
 */
export const updateLoanController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // const id: string = req.params.id;
        const { id } = req.params;

        // Extract update fields
        const { applicant, amount, status } = req.body;

        // create the update Loan object with the fields to be updated
        const updatedLoan: Loan = await loanService.updateLoan(id, {
            applicant,
            amount,
            status,
        });

        res.status(HTTP_STATUS.OK).json(
            successResponse(updatedLoan, "Loan updated successfully")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Manages requests and reponses to delete an Loan
 * @param req - The express Request
 * @param res  - The express Response
 * @param next - The express middleware chaining function
 */
export const deleteLoanController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id;

        await loanService.deleteLoan(id);
        res.status(HTTP_STATUS.OK).json(
            successResponse("Loan successfully deleted")
        );
    } catch (error: unknown) {
        next(error);
    }
};

// Export getLoanByIdController which retrieves an item by its ID and returns it in the response.
export const getLoanByIdController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;
        const loans = await loanService.getLoanById(id);
        if (!loans) {
            res.status(HTTP_STATUS.NOT_FOUND).json({
                message: "Loan not found"
            });
            return;
        }
        res.status(HTTP_STATUS.OK).json({
            message: "Loan retrieved",
            data: loans
        });
    } catch (error: unknown) {
        next(error);
    }
};
