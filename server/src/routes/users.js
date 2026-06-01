import express from "express";
import User from "../models/User.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

// GET all users except myself
router.get("/", authRequired, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } })
      .select("_id name email");

    res.json(users);
  } catch (err) {
    console.error("Error loading users:", err);
    res.status(500).json({ error: "Server error loading users" });
  }
});

export default router;
