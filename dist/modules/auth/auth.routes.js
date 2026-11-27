"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const register_dto_1 = require("./dto/register.dto");
const validation_middleware_1 = require("../../common/middleware/validation.middleware");
const router = (0, express_1.Router)();
router.post("/register", (0, validation_middleware_1.validationMiddleware)(register_dto_1.registerSchema), auth_controller_1.registerController);
exports.default = router;
