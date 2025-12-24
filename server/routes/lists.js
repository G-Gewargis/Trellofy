import express from "express";
import Board from "../models/Board.js";
import List from "../models/List.js";
import Card from "../models/Card.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /boards/:boardId/lists - Get all lists for a board
router.get(
    "/:boardId/lists",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const lists = await List.findByBoard(boardId);
        res.json({ lists });
    })
);

// POST /boards/:boardId/lists - Create a new list
router.post(
    "/:boardId/lists",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;
        const { title } = req.body;

        if (!title) {
            return res.status(400).json({ error: "Title is required" });
        }

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const list = await List.create({ boardId, title });
        res.status(201).json({ list });
    })
);

// PATCH /boards/:boardId/lists/:listId - Update a list
router.patch(
    "/:boardId/lists/:listId",
    asyncHandler(async (req, res) => {
        const { boardId, listId } = req.params;
        const { title } = req.body;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const list = await List.update(listId, { title });
        if (!list) {
            return res.status(404).json({ error: "List not found" });
        }

        res.json({ list });
    })
);

// PATCH /boards/:boardId/lists/:listId/reorder - Reorder a list
router.patch(
    "/:boardId/lists/:listId/reorder",
    asyncHandler(async (req, res) => {
        const { boardId, listId } = req.params;
        const { position } = req.body;

        if (position === undefined) {
            return res.status(400).json({ error: "Position is required" });
        }

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const list = await List.reorder(boardId, listId, position);
        if (!list) {
            return res.status(404).json({ error: "List not found" });
        }

        res.json({ list });
    })
);

// DELETE /boards/:boardId/lists/:listId - Delete a list
router.delete(
    "/:boardId/lists/:listId",
    asyncHandler(async (req, res) => {
        const { boardId, listId } = req.params;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        // Delete all cards in the list first
        await Card.deleteByList(listId);
        const result = await List.delete(listId);

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "List not found" });
        }

        res.json({ message: "List deleted successfully" });
    })
);

export default router;
