import Joi from "joi";
import { RequestSchema } from "../middleware/validate";
import { application } from "express";

/**
 * Status schema organised by request type
 */
export const projectSchema: Record<string, RequestSchema> = {
    // POST /api/v1/projects - Create new Project
    create: {
        body: Joi.object({
            applicant: Joi.string().required().min(6).messages({
                "any.required": "applicant is required",
                "string.empty": "applicant cannot be empty",
            }),
            status: Joi.string().required().valid("under_review", "pending", "flagged", "paid").messages({
                "any.required": "status is required",
                "string.empty": "status cannot be empty",
            }),
            amount: Joi.number().integer().required().positive().messages({
                "any.required": "amount is required"
            })
        }),
    },

     update: {
        params: Joi.object({
            id: Joi.string().required().messages({
                "any.required": "Item ID is required",
                "string.empty": "Item ID cannot be empty",
            }),
        }),
        body: Joi.object({
            applicant: Joi.string().optional().min(6).messages({
                "string.empty": "Applicant cannot be empty",
            }),
            status: Joi.string().optional().valid("under_review", "pending", "flagged", "paid").messages({
                "string.empty": "Status cannot be empty",
            }),
            amount: Joi.number().integer().optional().positive().messages({
                "number.empty": "Amount cannot be blank",
            })
        }),
    },
};