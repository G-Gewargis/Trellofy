import { MongoClient, ServerApiVersion } from "mongodb";

let client;
let db;

async function connectDB() {
    const uri = process.env.ATLAS_URI;

    if (!uri) {
        console.error("ATLAS_URI is not defined");
        process.exit(1);
    }

    client = new MongoClient(uri, {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        },
    });

    try {
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        db = client.db("trelloApp");
        console.log("Successfully connected to MongoDB!");
        return db;
    } catch (err) {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    }
}

function getDB() {
    if (!db) {
        throw new Error("Database not initialized. Call connectDB() first.");
    }
    return db;
}

// Graceful shutdown
process.on("SIGINT", async () => {
    if (client) await client.close();
    console.log("MongoDB connection closed");
    process.exit(0);
});

process.on("SIGTERM", async () => {
    if (client) await client.close();
    console.log("MongoDB connection closed");
    process.exit(0);
});

export { connectDB, getDB };