import { ObjectId } from "mongodb";
import { getDB } from "../db/connection.js";

const Board = {
    get collection() {
        return getDB().collection("boards");
    },

    // Create a new board
    async create({ title, theme = "default", color = "#0079bf", owner }) {
        const now = new Date();
        const result = await this.collection.insertOne({
            title,
            theme,
            color,
            owner: new ObjectId(owner),
            members: [],
            createdAt: now,
            updatedAt: now,
        });
        return { _id: result.insertedId, title, theme, color, owner, members: [], createdAt: now, updatedAt: now };
    },

    // Get all boards for a user (owner or member)
    async findByUser(userId) {
        return this.collection
            .find({
                $or: [
                    { owner: new ObjectId(userId) },
                    { members: new ObjectId(userId) },
                ],
            })
            .toArray();
    },

    // Get a single board by ID
    async findById(id) {
        return this.collection.findOne({ _id: new ObjectId(id) });
    },

    // Update board
    async update(id, updates) {
        const { title, theme, color } = updates;
        const updateFields = { updatedAt: new Date() };
        if (title !== undefined) updateFields.title = title;
        if (theme !== undefined) updateFields.theme = theme;
        if (color !== undefined) updateFields.color = color;

        const result = await this.collection.findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: updateFields },
            { returnDocument: "after" }
        );
        return result;
    },

    // Delete board
    async delete(id) {
        return this.collection.deleteOne({ _id: new ObjectId(id) });
    },

    // Check if user has access to board
    async userHasAccess(boardId, userId) {
        const board = await this.collection.findOne({
            _id: new ObjectId(boardId),
            $or: [
                { owner: new ObjectId(userId) },
                { members: new ObjectId(userId) },
            ],
        });
        return !!board;
    },
};

export default Board;
