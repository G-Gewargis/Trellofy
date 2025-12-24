import express from "express";
import Board from "../models/Board.js";
import List from "../models/List.js";
import Card from "../models/Card.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /boards - Get all boards for user
router.get(
    "/",
    asyncHandler(async (req, res) => {
        const boards = await Board.findByUser(req.user._id.toString());
        res.json({ boards });
    })
);

// POST /boards - Create a new board
router.post(
    "/",
    asyncHandler(async (req, res) => {
        const { title, theme, color } = req.body;

        if (!title) {
            return res.status(400).json({ error: "Title is required" });
        }

        const board = await Board.create({
            title,
            theme,
            color,
            owner: req.user._id.toString(),
        });

        res.status(201).json({ board });
    })
);

// GET /boards/:boardId - Get a single board with lists and cards
router.get(
    "/:boardId",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const board = await Board.findById(boardId);
        const lists = await List.findByBoard(boardId);
        const cards = await Card.findByBoard(boardId);

        res.json({ board, lists, cards });
    })
);

// PATCH /boards/:boardId - Update a board
router.patch(
    "/:boardId",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;
        const { title, theme, color } = req.body;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const board = await Board.update(boardId, { title, theme, color });
        res.json({ board });
    })
);

// DELETE /boards/:boardId - Delete a board + all its lists and cards
router.delete(
    "/:boardId",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;

        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ error: "Board not found" });
        }

        // Only owner can delete
        if (board.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "Only the owner can delete this board" });
        }

        // Cascade delete
        await Card.deleteByBoard(boardId);
        await List.deleteByBoard(boardId);
        await Board.delete(boardId);

        res.json({ message: "Board deleted successfully" });
    })
);

export default router;
