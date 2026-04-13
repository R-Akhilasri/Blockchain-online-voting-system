require("dotenv").config({ path: "../.env" });
const express = require("express");
const cors = require("cors");
const blockchain = require("./utils/blockchain");
const mongoose = require("mongoose");



const connectDB = require("./config/db");

const electionRoutes = require("./routes/electionRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const authRoutes = require("./routes/authRoutes");
const voteRoutes = require("./routes/voteRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const resultRoutes = require("./routes/resultRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const verifyRoutes = require("./routes/verifyRoutes");
const electionStatusUpdater = require("./cron/electionStatusUpdater");

const app = express();

// Connect Database
connectDB();
console.log("MONGO_URI:", process.env.MONGO_URI);


// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/elections", electionRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", verifyRoutes);


const PORT = process.env.PORT || 5000;

app.get("/debug", (req, res) => {
  res.json({ message: "Backend is working" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


mongoose.connection.once("open", async () => {
  console.log("✅ MongoDB Connected");
  await blockchain.createGenesisBlock();
});
