"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const user_controller_1 = require("./user.controller");
const update_user_dto_1 = require("./dto/update-user.dto");
const validation_middleware_1 = require("../../common/middleware/validation.middleware");
const router = (0, express_1.Router)();
// All user routes require authentication
router.use(auth_middleware_1.authMiddleware);
router.get("/profile", user_controller_1.getProfileController);
router.get("/:id", user_controller_1.getUserByIdController);
router.patch("/profile", (0, validation_middleware_1.validationMiddleware)(update_user_dto_1.updateUserSchema), user_controller_1.updateProfileController);
router.delete("/profile", user_controller_1.deleteAccountController);
exports.default = router;
