const path = require("path");
const express = require("express");

const MAX_NOTE_LENGTH = 500;

function createApp(store) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  app.get("/health", async (req, res) => {
    try {
      await store.ping();
      res.json({ status: "ok" });
    } catch (err) {
      res.status(503).json({ status: "unavailable" });
    }
  });

  app.get("/version", (req, res) => {
    res.json({ version: require("../package.json").version });
  });

  app.get("/api/notes", async (req, res) => {
    res.json(await store.list());
  });

  app.post("/api/notes", async (req, res) => {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }
    if (text.length > MAX_NOTE_LENGTH) {
      return res
        .status(400)
        .json({ error: `text must be at most ${MAX_NOTE_LENGTH} characters` });
    }
    res.status(201).json(await store.add(text));
  });

  app.delete("/api/notes/:id", async (req, res) => {
    const removed = await store.remove(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: "note not found" });
    }
    res.status(204).end();
  });

  return app;
}

module.exports = { createApp, MAX_NOTE_LENGTH };
