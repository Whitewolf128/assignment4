import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { loanSchemas } from "../validations/loanValidation";
import * as loanController from "../controllers/loanController";

const router: Router = express.Router();

router.get("/", loanController.getAllLoansController);

router.post("/", validateRequest(loanSchemas.create), loanController.createLoanController);

router.put(
    "/:id",
    validateRequest(loanSchemas.update),
    loanController.updateLoanController
);

router.delete("/:id", loanController.deleteLoanController);
router.get("/:id", loanController.getLoanByIdController);

export default router;