const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", "config.env") });


const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');
const productRouter = require('./routes/product');
const userRouter = require('./routes/user');
const offersRouter = require('./routes/offers');
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DB = process.env.MONGODB_URI || (
    process.env.DB_USERNAME && process.env.DB_PASSWORD
        ? `mongodb+srv://${encodeURIComponent(process.env.DB_USERNAME)}:${encodeURIComponent(process.env.DB_PASSWORD)}@cluster0.fkliyeh.mongodb.net/flutterzon?retryWrites=true&w=majority`
        : "mongodb://127.0.0.1:27017/flutterzon"
);


// middleware
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-auth-token"],
}));
app.use(express.json());
app.use("/", authRouter);
app.use("/", adminRouter);
app.use("/", productRouter);
app.use("/", userRouter);
app.use("/", offersRouter);

app.get("/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        status: connected ? "ok" : "unavailable",
        database: connected ? "connected" : "disconnected",
    });
});

app.get("/flutterzon" , (req, res) => {
    res.send("Welcome to Flutterzon!");
})

async function startServer() {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.startsWith("replace_")) {
        throw new Error("Set a unique JWT_SECRET of at least 32 characters in config.env before starting the server.");
    }

    await mongoose.connect(DB);
    console.log("Mongoose Connected!");

    return app.listen(PORT, "0.0.0.0", () => {
        console.log(`Connected at PORT : ${PORT}`);
    });
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Server startup failed:", error.message);
        process.exitCode = 1;
    });
}

module.exports = app;