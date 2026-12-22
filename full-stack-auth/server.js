const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

const SECRET_KEY = "my_super_secret_key_123";

// ==========================================
// 1. Connect to MongoDB
// ==========================================
mongoose.connect("mongodb://127.0.0.1:27017/authDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

// ==========================================
// 2. Create Schema
// ==========================================
const userSchema = new mongoose.Schema({ 
  name: String, 
  role: String 
});
const User = mongoose.model("User", userSchema);

// ==========================================
// TOPIC 21: CREATE TOKEN (LOGIN)
// ==========================================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  // Check credentials (fake login)
  if (email === "admin@test.com" && password === "123456") {
    const token = jwt.sign({ role: "admin" }, SECRET_KEY, { expiresIn: "1h" });
    res.json({ token });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// ==========================================
// TOPIC 22: PROTECTING ROUTES (MIDDLEWARE)
// ==========================================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  
  if (!authHeader) {
    return res.status(403).json({ message: "No token provided. Access Denied." });
  }
  
  const token = authHeader.split(" ")[1]; 

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid or expired token." });
    }
    req.user = decoded; 
    next(); 
  });
};

// ==========================================
// GET (Read) - Protected Route
// ==========================================
app.get("/users", verifyToken, async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// POST (Create) - Protected Route
// ==========================================
app.post("/users", verifyToken, async (req, res) => {
  try {
    const newUser = await User.create(req.body);
    res.json(newUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// TOPIC 23: UPDATE ROUTE (Protected)
// ==========================================
app.put("/users/:id", verifyToken, async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true }
    );
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// TOPIC 23: DELETE ROUTE (Protected)
// ==========================================
app.delete("/users/:id", verifyToken, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// START SERVER
// ==========================================
app.listen(5000, () => console.log("🚀 Backend running on port 5000"));