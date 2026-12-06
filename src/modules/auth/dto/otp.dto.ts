import { z } from "zod";

export const emailOtpSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  otp: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),
});

export const emailOnlySchema = z.object({
  email: z.string().email().trim().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  otp: z.string().regex(/^\d{6}$/),
  password: z.string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(1),
});
