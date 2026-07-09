const express = require("express");
const cors = require("cors");
const path = require("path");

const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Social Media API running" });
});

app.listen(PORT, () => {
  console.log(`Social Media server running at http://localhost:${PORT}`);
});
