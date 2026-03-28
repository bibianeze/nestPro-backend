import { Request, Response } from "express";
import crypto from "crypto";
import User from "../models/User";
import { generateToken } from "../utils/generateToken";
import { AuthRequest } from "../types/index";
import {
  sendVerificationEmail,
  sendForgotPasswordEmail,
  sendPasswordChangedEmail,
} from "../utils/emailService";

// ── Register ────────────────────────────────────────────
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password } = req.body as {
      name: string;
      email: string;
      password: string;
    };

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: "All fields are required" });
      return;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ success: false, message: "Email already registered" });
      return;
    }

    //  TESTING — Auto verify email so we can test without real email
    //  PRODUCTION — Remove isEmailVerified: true and uncomment the email sending below
    const user = await User.create({
      name,
      email,
      password,
      isEmailVerified: true,
    });

    // 🔌 PRODUCTION — Uncomment this block when going live:
    // const token = user.getEmailVerificationToken();
    // await user.save({ validateBeforeSave: false });
    // const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
    // await sendVerificationEmail(email, name, verifyUrl);

    res.status(201).json({
      success: true,
      message: "Registration successful! You can now log in.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Verify Email ────────────────────────────────────────
export const verifyEmail = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token as string)
      .digest("hex");

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpire: { $gt: Date.now() },
    }).select("+emailVerificationToken +emailVerificationExpire");

    if (!user) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired verification token",
      });
      return;
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: "Email verified successfully! You can now log in.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Login ───────────────────────────────────────────────
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    // if (!user.isEmailVerified) {
    //   res.status(401).json({
    //     success: false,
    //     message: "Please verify your email before logging in",
    //   });
    //   return;
    // }

    const token = generateToken(user._id.toString(), user.role);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Forgot Password ─────────────────────────────────────
export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body as { email: string };

    if (!email) {
      res.status(400).json({ success: false, message: "Email is required" });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.json({
        success: true,
        message: "If that email exists, a reset link has been sent.",
      });
      return;
    }

    const token = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    await sendForgotPasswordEmail(email, user.name, resetUrl);

    res.json({
      success: true,
      message: "Password reset email sent. Please check your inbox.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Reset Password ──────────────────────────────────────
export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { password } = req.body as { password: string };

    if (!password || password.length < 6) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
      return;
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token as string)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
      return;
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    await sendPasswordChangedEmail(user.email, user.name);

    res.json({
      success: true,
      message: "Password reset successful! You can now log in.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Get Me ──────────────────────────────────────────────
export const getMe = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }
    res.json({ success: true, data: user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};