import { Router } from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware";
import { validationMiddleware } from "../../common/middleware/validation.middleware";
import {
  registerController, verifyEmailController, resendVerificationController,
  loginController, refreshController, logoutController, forgotPasswordController,
  resetPasswordController, googleLoginController,
} from "./auth.controller";
import { registerSchema } from "./dto/register.dto";
import { loginSchema } from "./dto/login.dto";
import {
  emailOtpSchema, emailOnlySchema, resetPasswordSchema,
  refreshTokenSchema, googleLoginSchema,
} from "./dto/otp.dto";

const router = Router();

router.post("/register", validationMiddleware(registerSchema), registerController);
router.post("/verify-email", validationMiddleware(emailOtpSchema), verifyEmailController);
router.post("/resend-verification", validationMiddleware(emailOnlySchema), resendVerificationController);
router.post("/login", validationMiddleware(loginSchema), loginController);
router.post("/refresh", validationMiddleware(refreshTokenSchema), refreshController);
router.post("/logout", authMiddleware, logoutController);
router.post("/forgot-password", validationMiddleware(emailOnlySchema), forgotPasswordController);
router.post("/reset-password", validationMiddleware(resetPasswordSchema), resetPasswordController);
router.post("/google", validationMiddleware(googleLoginSchema), googleLoginController);

export default router;
