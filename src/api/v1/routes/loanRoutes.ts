import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { loanSchemas } from "../validations/loanValidation";
import * as loanController from "../controllers/loanController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
const router: Router = express.Router();

router.get("/", authenticate, loanController.getAllLoansController);

router.post("/", authenticate, isAuthorized({hasRole: ["admin", "manager"]}), validateRequest(loanSchemas.create), loanController.createLoanController);

router.put(
    "/:id",
    authenticate, isAuthorized({hasRole: ["admin", "manager"], allowSameUser: true}),
    validateRequest(loanSchemas.update),
    loanController.updateLoanController
);

router.delete("/:id", authenticate, loanController.deleteLoanController);
router.get("/:id", authenticate, loanController.getLoanByIdController);

export default router;