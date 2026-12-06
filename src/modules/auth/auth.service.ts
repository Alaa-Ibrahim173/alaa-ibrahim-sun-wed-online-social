import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { createHash, randomInt, randomUUID } from "crypto";
import { UserModel } from "../user/user.model";
import { AppException } from "../../common/exceptions/app.exception";
import { getRedisClient } from "../../common/services/redis.service";
import { sendOtpEmail } from "../../common/services/email.service";
import { RegisterDTO } from "./dto/register.dto";
import { LoginDTO } from "./dto/login.dto";

const OTP_TTL_SECONDS = 300;
const ACCESS_TTL_SECONDS = 15 * 60;
const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const requiredSecret = (key: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET") => {
  const value = process.env[key];
  if (!value) throw new AppException(`${key} is not configured`, 500);
  return value;
};

const hashOtp = (otp: string) =>
  createHash("sha256").update(otp).digest("hex");

const createOtp = () => randomInt(0, 1_000_000).toString().padStart(6, "0");

const publicUser = (user: any) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatarUrl: user.avatarUrl,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
});

const issueTokens = async (userId: string) => {
  const accessToken = jwt.sign(
    { id: userId, type: "access" },
    requiredSecret("JWT_ACCESS_SECRET"),
    { expiresIn: "15m" }
  );

  const jti = randomUUID();
  const refreshToken = jwt.sign(
    { id: userId, type: "refresh", jti },
    requiredSecret("JWT_REFRESH_SECRET"),
    { expiresIn: "30d" }
  );

  const redis = await getRedisClient();
  await redis.set(`refresh:${userId}:${jti}`, "1", {
    EX: REFRESH_TTL_SECONDS,
  });

  return { accessToken, refreshToken, expiresIn: ACCESS_TTL_SECONDS };
};

export class AuthService {
  async register(data: RegisterDTO) {
    const existing = await UserModel.findOne({ email: data.email });
    if (existing) throw new AppException("Email is already registered", 409);

    const password = await bcrypt.hash(data.password, 12);
    const user = await UserModel.create({
      name: data.name,
      email: data.email,
      password,
      phone: data.phone,
      isVerified: false,
      authProvider: "local",
    });

    const otp = createOtp();
    const redis = await getRedisClient();
    await redis.set(`verify-email:${user.email}`, hashOtp(otp), {
      EX: OTP_TTL_SECONDS,
    });
    await sendOtpEmail(user.email, otp, "email verification");

    return {
      user: publicUser(user),
      message: "Account created. Check your email for the verification code.",
    };
  }

  async verifyEmail(email: string, otp: string) {
    const redis = await getRedisClient();
    const key = `verify-email:${email}`;
    const savedOtp = await redis.get(key);
    if (!savedOtp || savedOtp !== hashOtp(otp)) {
      throw new AppException("Invalid or expired verification code", 400);
    }

    const user = await UserModel.findOneAndUpdate(
      { email },
      { $set: { isVerified: true } },
      { new: true }
    );
    if (!user) throw new AppException("User not found", 404);

    await redis.del(key);
    return { user: publicUser(user), ...(await issueTokens(user.id)) };
  }

  async resendVerification(email: string) {
    const user = await UserModel.findOne({ email });
    if (!user) throw new AppException("User not found", 404);
    if (user.isVerified) throw new AppException("Email is already verified", 400);

    const otp = createOtp();
    const redis = await getRedisClient();
    await redis.set(`verify-email:${email}`, hashOtp(otp), {
      EX: OTP_TTL_SECONDS,
    });
    await sendOtpEmail(email, otp, "email verification");
    return true;
  }

  async login(data: LoginDTO) {
    const user = await UserModel.findOne({ email: data.email }).select("+password");
    if (!user || !user.password || !(await bcrypt.compare(data.password, user.password))) {
      throw new AppException("Invalid email or password", 401);
    }
    if (!user.isVerified) {
      throw new AppException("Please verify your email before logging in", 403);
    }

    return {
      user: publicUser(user),
      ...(await issueTokens(user.id)),
    };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload & { id?: string; type?: string; jti?: string };
    try {
      payload = jwt.verify(
        refreshToken,
        requiredSecret("JWT_REFRESH_SECRET")
      ) as JwtPayload & { id?: string; type?: string; jti?: string };
    } catch {
      throw new AppException("Invalid or expired refresh token", 401);
    }

    if (payload.type !== "refresh" || !payload.id || !payload.jti) {
      throw new AppException("Invalid refresh token", 401);
    }

    const redis = await getRedisClient();
    const key = `refresh:${payload.id}:${payload.jti}`;
    const exists = await redis.get(key);
    if (!exists) throw new AppException("Refresh token has been revoked", 401);

    await redis.del(key);
    return issueTokens(payload.id);
  }

  async logout(userId: string, refreshToken?: string) {
    if (!refreshToken) return true;

    try {
      const payload = jwt.verify(
        refreshToken,
        requiredSecret("JWT_REFRESH_SECRET")
      ) as JwtPayload & { id?: string; type?: string; jti?: string };

      if (payload.id === userId && payload.type === "refresh" && payload.jti) {
        const redis = await getRedisClient();
        await redis.del(`refresh:${userId}:${payload.jti}`);
      }
    } catch {
      // Logout remains idempotent if the supplied token is already invalid.
    }
    return true;
  }

  async forgotPassword(email: string) {
    const user = await UserModel.findOne({ email });
    // Use the same response whether the email exists or not.
    if (!user) return true;

    const otp = createOtp();
    const redis = await getRedisClient();
    await redis.set(`reset-password:${email}`, hashOtp(otp), {
      EX: OTP_TTL_SECONDS,
    });
    await sendOtpEmail(email, otp, "password reset");
    return true;
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const redis = await getRedisClient();
    const key = `reset-password:${email}`;
    const savedOtp = await redis.get(key);
    if (!savedOtp || savedOtp !== hashOtp(otp)) {
      throw new AppException("Invalid or expired reset code", 400);
    }

    const password = await bcrypt.hash(newPassword, 12);
    const user = await UserModel.findOneAndUpdate(
      { email },
      { $set: { password } },
      { new: true }
    );
    if (!user) throw new AppException("User not found", 404);

    await redis.del(key);
    return true;
  }

  async googleLogin(idToken: string) {
    const audience = process.env.GOOGLE_CLIENT_ID;
    if (!audience) throw new AppException("Google authentication is not configured", 503);

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({ idToken, audience });
      payload = ticket.getPayload();
    } catch {
      throw new AppException("Invalid Google ID token", 401);
    }

    if (!payload?.email || payload.email_verified !== true) {
      throw new AppException("Google account email is not verified", 401);
    }

    const email = payload.email.toLowerCase();
    let user = await UserModel.findOne({ email });

    if (!user) {
      user = await UserModel.create({
        name: payload.name || email.split("@")[0],
        email,
        phone: undefined,
        googleId: payload.sub,
        avatarUrl: payload.picture,
        authProvider: "google",
        isVerified: true,
      });
    } else if (!user.isVerified) {
      user.isVerified = true;
      user.googleId = payload.sub;
      user.avatarUrl = payload.picture || user.avatarUrl;
      await user.save();
    }

    return {
      user: publicUser(user),
      ...(await issueTokens(user.id)),
    };
  }
}
