require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

app.get("/ping", (req, res) => {
  res.send("PING OK");
});

// ✅ FIX 1: absolute static path
app.use(express.static(path.join(__dirname, "public")));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log(err));

// ✅ FIX 2: correct model name
const Message = require("./models/Message");

// Routes
app.post("/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const newMessage = new Message({ name, email, message });
    await newMessage.save();

    res.json({ success: true, msg: "Message sent!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: "Error occurred" });
  }
});

// ✅ FIX 3: ROOT ROUTE BEFORE listen
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


app.get("/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});


// start server (ALWAYS LAST)
app.listen(5000, () => {
  console.log("Server running on http://127.0.0.1:5000");
});
