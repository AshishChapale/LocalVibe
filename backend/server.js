require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const connectDB = require("./config/db");

const eventRoutes = require("./routes/eventRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const geocodingRoutes = require("./routes/geoCodingRoutes");

const app = express();

// Trust the hosting proxy in production
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Security headers
app.use(helmet());

// Allowed frontend origins
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

// CORS configuration
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Limit incoming JSON payloads
app.use(express.json({ limit: "100kb" }));

// Authentication rate limiter
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many authentication requests. Please try again later."
    }
});

// Routes
app.use("/api/events", eventRoutes);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/geocoding", geocodingRoutes);

// Health check
app.get("/", (req, res) => {
    res.send("Welcome to LocalVibe API!");
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    const status = err.status || 500;

    res.status(status).json({
        message: status === 413
            ? "Request body too large"
            : status === 400
                ? "Invalid request"
                : "Internal server error"
    });
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing");
    }

    await connectDB();

    app.listen(PORT, () => {
        console.log(`LocalVibe server running on port ${PORT}`);
    });
};

startServer().catch(error => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
});