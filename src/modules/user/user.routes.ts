
import { Router } from "express";

import { authMiddleware } from "../../common/middleware/auth.middleware";

import {
    getProfileController,
    getUserByIdController,
    updateProfileController,
    deleteAccountController,
} from "./user.controller";

import { updateUserSchema } from "./dto/update-user.dto";
import { validationMiddleware } from "../../common/middleware/validation.middleware";

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

router.get("/profile", getProfileController);

router.get("/:id", getUserByIdController);

router.patch(
    "/profile",
    validationMiddleware(updateUserSchema),
    updateProfileController
);

router.delete("/profile", deleteAccountController);

export default router;
