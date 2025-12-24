import { ObjectId } from "mongodb";
import { getDB } from "../db/connection.js";

const List = {
    get collection() {
        return getDB().collection("lists");
    },

    // Create a new list
    async create({ boardId, title }) {
        // Get next position
        const lastList = await this.collection
            .find({ boardId: new ObjectId(boardId) })
            .sort({ position: -1 })
            .limit(1)
            .toArray();
        const position = lastList.length > 0 ? lastList[0].position + 1 : 0;

        const result = await this.collection.insertOne({
            boardId: new ObjectId(boardId),
            title,
            position,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        return { _id: result.insertedId, boardId, title, position };
    },

    // Get all lists for a board
    async findByBoard(boardId) {
        return this.collection
            .find({ boardId: new ObjectId(boardId) })
            .sort({ position: 1 })
            .toArray();
    },

    // Get a single list by ID
    async findById(id) {
        return this.collection.findOne({ _id: new ObjectId(id) });
    },

    // Update list
    async update(id, updates) {
        return this.collection.findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: { ...updates, updatedAt: new Date() } },
            { returnDocument: "after" }
        );
    },

    // Delete list
    async delete(id) {
        return this.collection.deleteOne({ _id: new ObjectId(id) });
    },

    // Delete all lists for a board
    async deleteByBoard(boardId) {
        return this.collection.deleteMany({ boardId: new ObjectId(boardId) });
    },

    // Reorder a list to a new position
    async reorder(boardId, listId, newPosition) {
        const list = await this.findById(listId);
        if (!list) return null;

        const oldPosition = list.position;

        // If position hasn't changed, just return the list
        if (oldPosition === newPosition) {
            return list;
        }

        const boardObjectId = new ObjectId(boardId);

        // Update positions of other lists
        if (newPosition > oldPosition) {
            // Moving down: decrement positions of lists between old and new
            await this.collection.updateMany(
                {
                    boardId: boardObjectId,
                    position: { $gt: oldPosition, $lte: newPosition },
                },
                { $inc: { position: -1 } }
            );
        } else {
            // Moving up: increment positions of lists between new and old
            await this.collection.updateMany(
                {
                    boardId: boardObjectId,
                    position: { $gte: newPosition, $lt: oldPosition },
                },
                { $inc: { position: 1 } }
            );
        }

        // Update the moved list's position
        return this.collection.findOneAndUpdate(
            { _id: new ObjectId(listId) },
            { $set: { position: newPosition, updatedAt: new Date() } },
            { returnDocument: "after" }
        );
    },
};

export default List;
