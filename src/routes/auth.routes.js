import express from "express";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { User } from "../models/User.js";
import { signToken } from "../utils/jwt.js";
import { verifyToken } from "../middleware/auth.js";
import { loginSchema, registerSchema, validateBody } from "../validators/schemas.js";

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post("/register", validateBody(registerSchema), async (req, res) => {
  const { name, email, password, role } = req.validated;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: "Email is already registered." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  const token = signToken(user);

  res.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
  });
});

router.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.validated;
  const user = await User.findOne({ email });

  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: "Invalid email or password." });
  }
  if (user.isBlocked) {
    return res.status(403).json({ message: "Your account is blocked by an admin." });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = signToken(user);
  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
  });
});

router.post("/google", async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ message: "Google credential token is required." });
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload?.email) {
    return res.status(401).json({ message: "Could not verify Google account." });
  }

  let user = await User.findOne({ email: payload.email.toLowerCase() });
  if (user && user.isBlocked) {
    return res.status(403).json({ message: "Your account is blocked by an admin." });
  }

  if (!user) {
    user = await User.create({
      name: payload.name || "Google User",
      email: payload.email.toLowerCase(),
      googleId: payload.sub,
      avatar: payload.picture || "",
      role: "player",
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    if (!user.avatar && payload.picture) user.avatar = payload.picture;
    await user.save();
  }

  const token = signToken(user);
  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
  });
});

router.get("/me", verifyToken, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar,
      isBlocked: req.user.isBlocked,
    },
  });
});

export default router;
