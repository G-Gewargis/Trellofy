import dotenv from "dotenv";
dotenv.config({ path: "./config.env" });

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./db/connection.js";

// Import middleware
import { errorHandler } from "./middleware/errorHandler.js";

// Import routes
import authRoutes from "./routes/auth.js";
import boardRoutes from "./routes/boards.js";
import listRoutes from "./routes/lists.js";
import cardRoutes from "./routes/cards.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5050;
const app = express();

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/boards", listRoutes);
app.use("/api/boards", cardRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// Serve static files from client
app.use(express.static(path.join(__dirname, "../client/dist")));

// Handle React routing 
app.get("/{*splat}", (req, res, next) => {
    if (req.originalUrl.startsWith("/api")) {
        return next();
    }
    res.sendFile(path.join(__dirname, "../client/dist", "index.html"));
});

// Error handler 
app.use(errorHandler);

// Start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});