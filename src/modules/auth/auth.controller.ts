import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../../common/middleware/auth.middleware";
import { serviceContainer } from "../../common/services/service-container";
import { AuthService } from "./auth.service";
import { RegisterDTO } from "./dto/register.dto";
import { LoginDTO } from "./dto/login.dto";

const authService = () => serviceContainer.resolve<AuthService>("AuthService");

export const registerController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService().register(req.body as RegisterDTO);
    return res.status(201).json({ success: true, message: result.message, data: result.user });
  } catch (error) { next(error); }
};

export const verifyEmailController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService().verifyEmail(req.body.email, req.body.otp);
    return res.status(200).json({ success: true, message: "Email verified successfully", data: result });
  } catch (error) { next(error); }
};

export const resendVerificationController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService().resendVerification(req.body.email);
    return res.status(200).json({ success: true, message: "Verification code sent" });
  } catch (error) { next(error); }
};

export const loginController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService().login(req.body as LoginDTO);
    return res.status(200).json({ success: true, message: "Login successful", data: result });
  } catch (error) { next(error); }
};

export const refreshController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await authService().refresh(req.body?.refreshToken);
    return res.status(200).json({ success: true, message: "Token refreshed", data });
  } catch (error) { next(error); }
};

export const logoutController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await authService().logout(req.user!.id, req.body.refreshToken);
    return res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) { next(error); }
};

export const forgotPasswordController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService().forgotPassword(req.body.email);
    return res.status(200).json({ success: true, message: "If the account exists, a reset code has been sent" });
  } catch (error) { next(error); }
};

export const resetPasswordController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService().resetPassword(req.body.email, req.body.otp, req.body.password);
    return res.status(200).json({ success: true, message: "Password reset successfully" });
  } catch (error) { next(error); }
};

export const googleLoginController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await authService().googleLogin(req.body.idToken);
    return res.status(200).json({ success: true, message: "Google login successful", data });
  } catch (error) { next(error); }
};
