import { ObjectId } from "mongodb";
import { getDB } from "../db/connection.js";
import bcrypt from "bcryptjs";

const User = {
    get collection() {
        return getDB().collection("users");
    },

    // Create a new user
    async create({ email, password, name }) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await this.collection.insertOne({
            email,
            password: hashedPassword,
            name,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        return { _id: result.insertedId, email, name };
    },

    // Find user by email
    async findByEmail(email) {
        return this.collection.findOne({ email });
    },

    // Find user by ID
    async findById(id) {
        return this.collection.findOne(
            { _id: new ObjectId(id) },
            { projection: { password: 0 } }
        );
    },

    // Verify password
    async verifyPassword(plainPassword, hashedPassword) {
        return bcrypt.compare(plainPassword, hashedPassword);
    },
};

export default User;
