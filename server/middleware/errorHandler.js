// Central error handler
export const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);

    // MongoDB duplicate key error
    if (err.code === 11000) {
        return res.status(400).json({ error: "Duplicate entry" });
    }

    // MongoDB invalid ObjectId
    if (err.name === "BSONError" || err.message?.includes("ObjectId")) {
        return res.status(400).json({ error: "Invalid ID format" });
    }

    res.status(err.status || 500).json({
        error: err.message || "Internal server error",
    });
};

export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
