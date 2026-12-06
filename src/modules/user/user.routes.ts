import { Router } from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware";
import {
  getAllUsersController, getProfileController, getUserByIdController,
  updateProfileController, deleteAccountController,
} from "./user.controller";
import { updateUserSchema } from "./dto/update-user.dto";
import { validationMiddleware } from "../../common/middleware/validation.middleware";

const router = Router();

router.use(authMiddleware);

router.get("/", getAllUsersController);
router.get("/profile", getProfileController);
router.patch("/profile", validationMiddleware(updateUserSchema), updateProfileController);
router.delete("/profile", deleteAccountController);
router.get("/:id", getUserByIdController);

export default router;
