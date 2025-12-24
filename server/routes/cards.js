import express from "express";
import Board from "../models/Board.js";
import Card from "../models/Card.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /boards/:boardId/cards - Get all cards for a board
router.get(
    "/:boardId/cards",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const cards = await Card.findByBoard(boardId);
        res.json({ cards });
    })
);

// GET /boards/:boardId/lists/:listId/cards - Get all cards for a list
router.get(
    "/:boardId/lists/:listId/cards",
    asyncHandler(async (req, res) => {
        const { boardId, listId } = req.params;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const cards = await Card.findByList(listId);
        res.json({ cards });
    })
);

// POST /boards/:boardId/cards - Create a new card
router.post(
    "/:boardId/cards",
    asyncHandler(async (req, res) => {
        const { boardId } = req.params;
        const { listId, title, description, labels, dueDate, color } = req.body;

        if (!title || !listId) {
            return res.status(400).json({ error: "Title and listId are required" });
        }

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const card = await Card.create({
            boardId,
            listId,
            title,
            description,
            labels,
            dueDate,
            color,
        });

        res.status(201).json({ card });
    })
);



// PATCH /boards/:boardId/cards/:cardId - Update a card
router.patch(
    "/:boardId/cards/:cardId",
    asyncHandler(async (req, res) => {
        const { boardId, cardId } = req.params;
        const { title, description, labels, dueDate, color, completed } = req.body;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const card = await Card.update(cardId, { title, description, labels, dueDate, color, completed });
        if (!card) {
            return res.status(404).json({ error: "Card not found" });
        }

        res.json({ card });
    })
);



// PATCH /boards/:boardId/cards/:cardId/move - Move a card
router.patch(
    "/:boardId/cards/:cardId/move",
    asyncHandler(async (req, res) => {
        const { boardId, cardId } = req.params;
        const { listId, position } = req.body;

        if (!listId || position === undefined) {
            return res.status(400).json({ error: "listId and position are required" });
        }

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const card = await Card.move(cardId, listId, position);
        if (!card) {
            return res.status(404).json({ error: "Card not found" });
        }

        res.json({ card });
    })
);

// DELETE /boards/:boardId/cards/:cardId - Delete a card
router.delete(
    "/:boardId/cards/:cardId",
    asyncHandler(async (req, res) => {
        const { boardId, cardId } = req.params;

        const hasAccess = await Board.userHasAccess(boardId, req.user._id.toString());
        if (!hasAccess) {
            return res.status(404).json({ error: "Board not found" });
        }

        const result = await Card.delete(cardId);
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "Card not found" });
        }

        res.json({ message: "Card deleted successfully" });
    })
);

export default router;