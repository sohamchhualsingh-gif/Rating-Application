import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";

// Define __dirname and __filename for ES Modules environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Setup directories and persistent storage
const DB_PATH = path.join(__dirname, "data", "polls.json");

interface PollOption {
  id: string;
  pollId: string;
  optionText: string;
  voteCount: number;
}

interface Poll {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

interface PollWithResults extends Poll {
  options: PollOption[];
  totalVotes: number;
}

// Initial seed data to give the app a polished look immediately
const INITIAL_POLLS: PollWithResults[] = [
  {
    id: "poll-1",
    title: "Favorite Frontend Framework for 2026",
    description: "Which modern web development library or framework do you prefer for building interactive user interfaces?",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    totalVotes: 485,
    options: [
      { id: "opt-1-1", pollId: "poll-1", optionText: "React 19 / Next.js", voteCount: 215 },
      { id: "opt-1-2", pollId: "poll-1", optionText: "Vue 3 / Nuxt.js", voteCount: 110 },
      { id: "opt-1-3", pollId: "poll-1", optionText: "Svelte 5 / SvelteKit", voteCount: 95 },
      { id: "opt-1-4", pollId: "poll-1", optionText: "SolidJS", voteCount: 35 },
      { id: "opt-1-5", pollId: "poll-1", optionText: "Angular (Signals)", voteCount: 30 }
    ]
  },
  {
    id: "poll-2",
    title: "Preferred Theme Mode",
    description: "What color theme keeps you most productive during long, late-night coding sessions?",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    totalVotes: 320,
    options: [
      { id: "opt-2-1", pollId: "poll-2", optionText: "Dark / Midnight Mode", voteCount: 180 },
      { id: "opt-2-2", pollId: "poll-2", optionText: "Full Solarized Light", voteCount: 25 },
      { id: "opt-2-3", pollId: "poll-2", optionText: "Nord / Slate Accent Warmth", voteCount: 75 },
      { id: "opt-2-4", pollId: "poll-2", optionText: "System Auto Sync", voteCount: 40 }
    ]
  },
  {
    id: "poll-3",
    title: "Primary Morning Fuel Source",
    description: "Which beverage powers your brain gears up to full-throttle first thing in the morning?",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    totalVotes: 140,
    options: [
      { id: "opt-3-1", pollId: "poll-3", optionText: "Specialty Black Coffee", voteCount: 65 },
      { id: "opt-3-2", pollId: "poll-3", optionText: "Ceremonial Matcha Latte", voteCount: 42 },
      { id: "opt-3-3", pollId: "poll-3", optionText: "Organic Green / Jasmine Tea", voteCount: 18 },
      { id: "opt-3-4", pollId: "poll-3", optionText: "Pure Ice-Cold Water", voteCount: 15 }
    ]
  }
];

// Read/Write helper utilities
function loadDatabase(): PollWithResults[] {
  try {
    if (!fs.existsSync(DB_PATH)) {
      // Create parent category folders if missing
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_POLLS, null, 2), "utf8");
      return INITIAL_POLLS;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Database reading error, utilizing defaults: ", err);
    return INITIAL_POLLS;
  }
}

function saveDatabase(polls: PollWithResults[]) {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(polls, null, 2), "utf8");
  } catch (err) {
    console.error("Database writing error: ", err);
  }
}

// Global middlewares
app.use(express.json());

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// GET /api/polls: Get all polls (with optional query & sort)
app.get("/api/polls", (req, res) => {
  try {
    const q = (req.query.q as string || "").toLowerCase().trim();
    const sortBy = (req.query.sort as string || "newest").trim().toLowerCase();
    
    let db = loadDatabase();
    
    // Filter matching term
    if (q) {
      db = db.filter(
        poll => 
          poll.title.toLowerCase().includes(q) || 
          poll.description.toLowerCase().includes(q)
      );
    }
    
    // Sort
    if (sortBy === "votes") {
      db.sort((a, b) => b.totalVotes - a.totalVotes);
    } else {
      // Default: newest
      db.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    
    res.json(db);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch polls collection." });
  }
});

// GET /api/polls/:id: Retrieve details of a single poll
app.get("/api/polls/:id", (req, res) => {
  try {
    const { id } = req.params;
    const db = loadDatabase();
    const poll = db.find(item => item.id === id);
    
    if (!poll) {
      return res.status(404).json({ error: `Poll with ID '${id}' was not found.` });
    }
    
    res.json(poll);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch request poll record." });
  }
});

// POST /api/polls: Create a new custom poll
app.post("/api/polls", (req, res) => {
  try {
    const { title, description, options } = req.body;
    
    // Validations
    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Poll Title is required." });
    }
    if (!description || typeof description !== "string" || !description.trim()) {
      return res.status(400).json({ error: "Poll Description is required." });
    }
    if (!Array.isArray(options)) {
      return res.status(400).json({ error: "Options should be provided as an array." });
    }
    
    const sanitizedOptions = options
      .map(o => (typeof o === "string" ? o.trim() : ""))
      .filter(o => o.length > 0);
      
    if (sanitizedOptions.length < 2) {
      return res.status(400).json({ error: "At least 2 non-empty options are required." });
    }
    if (sanitizedOptions.length > 6) {
      return res.status(400).json({ error: "A maximum of 6 options are allowed." });
    }
    
    // Check duplicates Case Insensitive
    const lowercasedSet = new Set(sanitizedOptions.map(o => o.toLowerCase()));
    if (lowercasedSet.size !== sanitizedOptions.length) {
      return res.status(400).json({ error: "Duplicate options are not allowed." });
    }
    
    const db = loadDatabase();
    
    const pollId = `poll-${Date.now()}`;
    const newPollOptions: PollOption[] = sanitizedOptions.map((text, idx) => ({
      id: `opt-${Date.now()}-${idx}`,
      pollId,
      optionText: text,
      voteCount: 0
    }));
    
    const newPoll: PollWithResults = {
      id: pollId,
      title: title.trim(),
      description: description.trim(),
      createdAt: new Date().toISOString(),
      options: newPollOptions,
      totalVotes: 0
    };
    
    db.push(newPoll);
    saveDatabase(db);
    
    res.status(201).json(newPoll);
  } catch (err) {
    res.status(500).json({ error: "Internal error creating new poll." });
  }
});

// POST /api/polls/:id/vote: Vote for an option in a poll
app.post("/api/polls/:id/vote", (req, res) => {
  try {
    const { id } = req.params;
    const { optionId } = req.body;
    
    if (!optionId) {
      return res.status(400).json({ error: "Option ID selection is required." });
    }
    
    const db = loadDatabase();
    const poll = db.find(item => item.id === id);
    
    if (!poll) {
      return res.status(404).json({ error: "Target poll does not exist." });
    }
    
    const targetOption = poll.options.find(opt => opt.id === optionId);
    if (!targetOption) {
      return res.status(400).json({ error: "Selected option identifier is invalid for this poll." });
    }
    
    // Submit vote
    targetOption.voteCount += 1;
    poll.totalVotes += 1;
    
    saveDatabase(db);
    
    res.json({
      success: true,
      message: "Your vote has been submitted successfully!",
      poll
    });
  } catch (err) {
    res.status(500).json({ error: "Problem submitting your vote response." });
  }
});

// GET /api/dashboard: Get overall dashboard statistics and popular items
app.get("/api/dashboard", (req, res) => {
  try {
    const db = loadDatabase();
    
    const totalPolls = db.length;
    let totalVotes = 0;
    let mostPopularPoll: any = null;
    let maxVotes = -1;
    
    db.forEach(poll => {
      totalVotes += poll.totalVotes;
      if (poll.totalVotes > maxVotes) {
        maxVotes = poll.totalVotes;
        mostPopularPoll = poll;
      }
    });
    
    // Sort and grab top 3 newest polls
    const recentPolls = [...db]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
      
    res.json({
      totalPolls,
      totalVotes,
      mostPopularPoll: mostPopularPoll ? { ...mostPopularPoll, voteCount: mostPopularPoll.totalVotes } : null,
      recentPolls
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate dashboard analytics data." });
  }
});

// Fallback error handler for any undefined API routes
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `API endpoint '${req.path}' not found.` });
});

// Serve frontend with Vite integrations (Development vs Production)
async function startServer() {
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
    console.log(`Polling server running on port ${PORT}`);
  });
}

startServer();
