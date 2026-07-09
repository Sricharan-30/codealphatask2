const express = require("express");
const router = express.Router();
const db = require("../db");

function enrichPost(post, users) {
  const author = users.find((u) => u.id === post.userId);
  return {
    ...post,
    authorName: author ? author.name : "Unknown",
    authorAvatar: author ? author.avatar : "",
    likeCount: post.likes.length,
    commentCount: post.comments.length,
  };
}

// GET /api/posts - full feed (newest first)
router.get("/", (req, res) => {
  const posts = db.read("posts");
  const users = db.read("users");
  const feed = posts
    .map((p) => enrichPost(p, users))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(feed);
});

// GET /api/posts/user/:userId - posts by one user
router.get("/user/:userId", (req, res) => {
  const posts = db.read("posts").filter((p) => p.userId === Number(req.params.userId));
  const users = db.read("users");
  res.json(posts.map((p) => enrichPost(p, users)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// POST /api/posts - create a post  body: { userId, content, image }
router.post("/", (req, res) => {
  const { userId, content, image } = req.body;
  if (!userId || !content) return res.status(400).json({ error: "userId and content are required" });

  const posts = db.read("posts");
  const newPost = {
    id: db.nextId(posts),
    userId: Number(userId),
    content,
    image: image || "",
    likes: [],
    comments: [],
    createdAt: new Date().toISOString(),
  };
  posts.push(newPost);
  db.write("posts", posts);

  const users = db.read("users");
  res.status(201).json(enrichPost(newPost, users));
});

// POST /api/posts/:id/like  body: { userId }
router.post("/:id/like", (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const posts = db.read("posts");
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });

  const idx = post.likes.indexOf(Number(userId));
  if (idx >= 0) post.likes.splice(idx, 1);
  else post.likes.push(Number(userId));

  db.write("posts", posts);
  const users = db.read("users");
  res.json(enrichPost(post, users));
});

// POST /api/posts/:id/comments  body: { userId, text }
router.post("/:id/comments", (req, res) => {
  const { userId, text } = req.body;
  if (!userId || !text) return res.status(400).json({ error: "userId and text are required" });

  const posts = db.read("posts");
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });

  const users = db.read("users");
  const author = users.find((u) => u.id === Number(userId));

  const comment = {
    id: post.comments.length ? Math.max(...post.comments.map((c) => c.id)) + 1 : 1,
    userId: Number(userId),
    userName: author ? author.name : "Unknown",
    text,
    createdAt: new Date().toISOString(),
  };
  post.comments.push(comment);
  db.write("posts", posts);
  res.status(201).json(enrichPost(post, users));
});

module.exports = router;
