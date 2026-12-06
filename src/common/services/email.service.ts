import nodemailer from "nodemailer";
import { AppException } from "../exceptions/app.exception";

export const sendOtpEmail = async (
  email: string,
  otp: string,
  purpose: "email verification" | "password reset"
): Promise<void> => {
  const user = process.env.EMAIL_USER;
  const password = process.env.EMAIL_PASSWORD;

  if (!user || !password) {
    throw new AppException("Email service is not configured", 503);
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass: password },
  });

  await transporter.sendMail({
    from: user,
    to: email,
    subject: purpose === "email verification"
      ? "Verify your Social App account"
      : "Reset your Social App password",
    text: `Your ${purpose} code is ${otp}. It expires in 5 minutes. If you did not request this, ignore this email.`,
    html: `<p>Your ${purpose} code is:</p><h2>${otp}</h2><p>This code expires in 5 minutes.</p>`,
  });
};
