const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const db = require("../db");

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}
function safe(user) {
  const { password, ...rest } = user;
  return rest;
}

// POST /api/users/register
router.post("/register", (req, res) => {
  const { name, email, password, bio } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "name, email and password are required" });
  }
  const users = db.read("users");
  if (users.find((u) => u.email === email)) {
    return res.status(409).json({ error: "Email already registered" });
  }
  const newUser = {
    id: db.nextId(users),
    name,
    email,
    password: hashPassword(password),
    bio: bio || "",
    avatar: `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(name)}`,
    followers: [],
    following: [],
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  db.write("users", users);
  res.status(201).json(safe(newUser));
});

// POST /api/users/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const users = db.read("users");
  const user = users.find(
    (u) => u.email === email && u.password === hashPassword(password || "")
  );
  if (!user) return res.status(401).json({ error: "Invalid email or password" });
  res.json(safe(user));
});

// GET /api/users - list all users (for a "people to follow" panel)
router.get("/", (req, res) => {
  const users = db.read("users").map(safe);
  res.json(users);
});

// GET /api/users/:id - profile
router.get("/:id", (req, res) => {
  const users = db.read("users");
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(safe(user));
});

// POST /api/users/:id/follow  body: { followerId }
router.post("/:id/follow", (req, res) => {
  const targetId = Number(req.params.id);
  const { followerId } = req.body;
  if (!followerId) return res.status(400).json({ error: "followerId is required" });
  if (followerId === targetId) return res.status(400).json({ error: "Cannot follow yourself" });

  const users = db.read("users");
  const target = users.find((u) => u.id === targetId);
  const follower = users.find((u) => u.id === Number(followerId));
  if (!target || !follower) return res.status(404).json({ error: "User not found" });

  const alreadyFollowing = target.followers.includes(follower.id);
  if (alreadyFollowing) {
    target.followers = target.followers.filter((id) => id !== follower.id);
    follower.following = follower.following.filter((id) => id !== target.id);
  } else {
    target.followers.push(follower.id);
    follower.following.push(target.id);
  }
  db.write("users", users);
  res.json({ following: !alreadyFollowing, target: safe(target) });
});

module.exports = router;
