import { verifyToken, getTokenFromCookie } from "../utils/jwt.js";
import User from "../models/User.js";

export const requireAuth = async (req, res, next) => {
    try {
        const token = getTokenFromCookie(req);

        if (!token) {
            return res.status(401).json({ error: "Authentication required" });
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            return res.status(401).json({ error: "Invalid or expired token" });
        }

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({ error: "User not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth middleware error:", error);
        res.status(500).json({ error: "Authentication error" });
    }
};
