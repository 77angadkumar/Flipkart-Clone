import { Router } from "express";
import crypto from "crypto";
import { body } from "express-validator";
import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env.js";
import { protect } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { User } from "../models/User.js";
import type { IUser } from "../models/User.js";
import { sendEmail } from "../utils/email.js";
import { signToken } from "../utils/tokens.js";

const router = Router();
const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

function authResponse(user: IUser) {
  const token = signToken({ id: user._id, role: user.role });
  return { token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } };
}

router.post(
  "/signup",
  body("name").notEmpty(),
  body("email").isEmail(),
  body("password").isLength({ min: 8 }),
  validate,
  async (req, res, next) => {
    try {
      const exists = await User.findOne({ email: req.body.email });
      if (exists) throw new AppError("Email is already registered", 409);
      const user = await User.create(req.body);
      res.status(201).json({ success: true, ...authResponse(user as IUser) });
    } catch (error) {
      next(error);
    }
  }
);

router.post("/login", body("email").isEmail(), body("password").notEmpty(), validate, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+password") as IUser | null;
    if (!user || !(await user.comparePassword(req.body.password))) throw new AppError("Invalid email or password", 401);
    res.json({ success: true, ...authResponse(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/google", body("credential").notEmpty(), validate, async (req, res, next) => {
  try {
    if (!googleClient) throw new AppError("Google login is not configured", 501);
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience: env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    if (!payload?.email) throw new AppError("Google account email not available", 400);
    const user = await User.findOneAndUpdate(
      { email: payload.email },
      { name: payload.name, avatar: payload.picture, googleId: payload.sub },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json({ success: true, ...authResponse(user as IUser) });
  } catch (error) {
    next(error);
  }
});

router.post("/forgot-password", body("email").isEmail(), validate, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      const raw = crypto.randomBytes(32).toString("hex");
      user.passwordResetToken = crypto.createHash("sha256").update(raw).digest("hex");
      user.passwordResetExpires = new Date(Date.now() + 1000 * 60 * 30);
      await user.save();
      await sendEmail(user.email, "Reset your Bazaarly password", `<p>Your reset token is:</p><b>${raw}</b>`);
    }
    res.json({ success: true, message: "If the email exists, reset instructions have been sent" });
  } catch (error) {
    next(error);
  }
});

router.post("/reset-password", body("token").notEmpty(), body("password").isLength({ min: 8 }), validate, async (req, res, next) => {
  try {
    const token = crypto.createHash("sha256").update(req.body.token).digest("hex");
    const user = await User.findOne({ passwordResetToken: token, passwordResetExpires: { $gt: new Date() } });
    if (!user) throw new AppError("Reset token is invalid or expired", 400);
    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.json({ success: true, ...authResponse(user as IUser) });
  } catch (error) {
    next(error);
  }
});

router.get("/me", protect, (req, res) => res.json({ success: true, user: req.user }));

export default router;
