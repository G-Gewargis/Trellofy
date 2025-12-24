import jwt from "jsonwebtoken";

export const createToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

export const setTokenCookie = (res, token) => {
    res.cookie(process.env.COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};

export const clearTokenCookie = (res) => {
    res.clearCookie(process.env.COOKIE_NAME);
};

export const getTokenFromCookie = (req) => {
    return req.cookies?.[process.env.COOKIE_NAME];
};
