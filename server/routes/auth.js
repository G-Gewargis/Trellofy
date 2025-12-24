import express from "express";
import User from "../models/User.js";
import { createToken, setTokenCookie, clearTokenCookie } from "../utils/jwt.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();

// POST /auth/register
router.post(
    "/register",
    asyncHandler(async (req, res) => {
        const { email, password, name } = req.body;

        // Basic validation
        if (!email || !password || !name) {
            return res.status(400).json({ error: "Email, password, and name are required" });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: "Password must be at least 6 characters" });
        }

        // Check if user exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: "Email already registered" });
        }

        // Create user
        const user = await User.create({ email, password, name });

        // Create token and set cookie
        const token = createToken(user._id.toString());
        setTokenCookie(res, token);

        res.status(201).json({
            user: { _id: user._id, email: user.email, name: user.name },
        });
    })
);

// POST /auth/login
router.post(
    "/login",
    asyncHandler(async (req, res) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        // Find user
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Verify password
        const isValid = await User.verifyPassword(password, user.password);
        if (!isValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Create token and set cookie
        const token = createToken(user._id.toString());
        setTokenCookie(res, token);

        res.json({
            user: { _id: user._id, email: user.email, name: user.name },
        });
    })
);

// POST /auth/logout
router.post("/logout", (req, res) => {
    clearTokenCookie(res);
    res.json({ message: "Logged out successfully" });
});

// GET /auth/me
router.get(
    "/me",
    requireAuth,
    asyncHandler(async (req, res) => {
        res.json({ user: req.user });
    })
);

export default router;
