const eventRoutes = require("./routes/eventRoutes");
// Routes
const express = require("express");

const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/events", eventRoutes);


// Test route
app.get("/", (req, res) => {
    res.send("Welcome to LocalVibe API!");
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`LocalVibe server running on port ${PORT}`);
    });
};

startServer();




