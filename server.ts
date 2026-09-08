import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";

interface Moment {
  id: string;
  timestampSeconds: number;
  formattedTime: string;
  type: "funny" | "interesting" | "weird";
  note: string;
  createdAt: string;
}

interface Session {
  id: string;
  title: string;
  createdAt: string;
  startedAt: string | null;
  stoppedAt: string | null;
  isRunning: boolean;
  elapsedSeconds: number;
  summary: string;
  moments: Moment[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "sessions.json");

// Ensure data folder and storage file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadSessions(): Session[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading sessions file:", err);
  }
  return [];
}

function saveSessions(sessions: Session[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(sessions, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing sessions file:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Routes
  app.get("/api/sessions", (req, res) => {
    const sessions = loadSessions();
    res.json(sessions);
  });

  app.get("/api/sessions/:id", (req, res) => {
    const sessions = loadSessions();
    const session = sessions.find((s) => s.id === req.params.id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(session);
  });

  app.post("/api/sessions", (req, res) => {
    const { title } = req.body;
    const newSession: Session = {
      id: "sess_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
      title: (title || "Untitled Stream").trim(),
      createdAt: new Date().toISOString(),
      startedAt: null,
      stoppedAt: null,
      isRunning: false,
      elapsedSeconds: 0,
      summary: "",
      moments: [],
    };

    const sessions = loadSessions();
    sessions.unshift(newSession);
    saveSessions(sessions);
    res.status(201).json(newSession);
  });

  app.put("/api/sessions/:id", (req, res) => {
    const sessions = loadSessions();
    const index = sessions.findIndex((s) => s.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Session not found" });
    }

    const current = sessions[index];
    const updated: Session = {
      ...current,
      ...req.body,
      id: current.id, // Prevent ID overwrite
    };

    sessions[index] = updated;
    saveSessions(sessions);
    res.json(updated);
  });

  app.delete("/api/sessions/:id", (req, res) => {
    let sessions = loadSessions();
    const exists = sessions.some((s) => s.id === req.params.id);
    if (!exists) {
      return res.status(404).json({ error: "Session not found" });
    }
    sessions = sessions.filter((s) => s.id !== req.params.id);
    saveSessions(sessions);
    res.json({ success: true, deletedId: req.params.id });
  });

  // Vite middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Stream Timestamp Marker server running on port ${PORT}`);
  });
}

startServer();
