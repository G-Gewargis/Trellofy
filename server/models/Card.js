import { ObjectId } from "mongodb";
import { getDB } from "../db/connection.js";

const Card = {
    get collection() {
        return getDB().collection("cards");
    },

    // Create a new card
    async create({ boardId, listId, title, description = "", labels = [], dueDate = null, color = null, completed = false }) {
        // Get next position
        const lastCard = await this.collection
            .find({ listId: new ObjectId(listId) })
            .sort({ position: -1 })
            .limit(1)
            .toArray();
        const position = lastCard.length > 0 ? lastCard[0].position + 1 : 0;

        const result = await this.collection.insertOne({
            boardId: new ObjectId(boardId),
            listId: new ObjectId(listId),
            title,
            description,
            labels,
            dueDate: dueDate ? new Date(dueDate) : null,
            color,
            completed,
            position,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        return {
            _id: result.insertedId,
            boardId,
            listId,
            title,
            description,
            labels,
            dueDate,
            color,
            completed,
            position,
        };
    },

    // Get all cards for a list
    async findByList(listId) {
        return this.collection
            .find({ listId: new ObjectId(listId) })
            .sort({ position: 1 })
            .toArray();
    },

    // Get all cards for a board
    async findByBoard(boardId) {
        return this.collection
            .find({ boardId: new ObjectId(boardId) })
            .sort({ position: 1 })
            .toArray();
    },

    // Get a single card by ID
    async findById(id) {
        return this.collection.findOne({ _id: new ObjectId(id) });
    },

    // Update card
    async update(id, updates) {
        const { title, description, labels, dueDate, position, listId, color, completed } = updates;
        const updateFields = { updatedAt: new Date() };
        if (title !== undefined) updateFields.title = title;
        if (description !== undefined) updateFields.description = description;
        if (labels !== undefined) updateFields.labels = labels;
        if (dueDate !== undefined) updateFields.dueDate = dueDate ? new Date(dueDate) : null;
        if (position !== undefined) updateFields.position = position;
        if (listId !== undefined) updateFields.listId = new ObjectId(listId);
        if (color !== undefined) updateFields.color = color;
        if (completed !== undefined) updateFields.completed = completed;

        const result = await this.collection.findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: updateFields },
            { returnDocument: "after" }
        );
        return result;
    },

    // Delete card
    async delete(id) {
        return this.collection.deleteOne({ _id: new ObjectId(id) });
    },

    // Delete all cards for a list
    async deleteByList(listId) {
        return this.collection.deleteMany({ listId: new ObjectId(listId) });
    },

    // Delete all cards for a board
    async deleteByBoard(boardId) {
        return this.collection.deleteMany({ boardId: new ObjectId(boardId) });
    },

    // Move card within same list or to different list
    async move(cardId, newListId, newPosition) {
        const card = await this.collection.findOne({ _id: new ObjectId(cardId) });
        if (!card) return null;

        const oldListId = card.listId.toString();
        const isSameList = oldListId === newListId;

        if (isSameList) {
            const oldPosition = card.position;
            if (newPosition > oldPosition) {
                await this.collection.updateMany(
                    {
                        listId: new ObjectId(newListId),
                        position: { $gt: oldPosition, $lte: newPosition },
                    },
                    { $inc: { position: -1 } }
                );
            } else if (newPosition < oldPosition) {
                await this.collection.updateMany(
                    {
                        listId: new ObjectId(newListId),
                        position: { $gte: newPosition, $lt: oldPosition },
                    },
                    { $inc: { position: 1 } }
                );
            }
        } else {
            // Decrement positions in old list
            await this.collection.updateMany(
                {
                    listId: card.listId,
                    position: { $gt: card.position },
                },
                { $inc: { position: -1 } }
            );
            // Increment positions in new list
            await this.collection.updateMany(
                {
                    listId: new ObjectId(newListId),
                    position: { $gte: newPosition },
                },
                { $inc: { position: 1 } }
            );
        }

        return this.collection.findOneAndUpdate(
            { _id: new ObjectId(cardId) },
            {
                $set: {
                    listId: new ObjectId(newListId),
                    position: newPosition,
                    updatedAt: new Date(),
                },
            },
            { returnDocument: "after" }
        );
    },
};

export default Card;
