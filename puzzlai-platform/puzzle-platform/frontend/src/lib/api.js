// ── API client ────────────────────────────────────────────────────────────
// Points to your FastAPI backend. For demo, puzzles are generated
// directly via the Anthropic API from the browser.

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ── Generate puzzle via Anthropic API (browser fallback) ──────────────────
export async function generatePuzzle({ type = "logic", difficulty = "medium" }) {
  const prompts = {
    logic: `Generate a short logic puzzle. Difficulty: ${difficulty}.
Return ONLY valid JSON in this exact format (no markdown):
{
  "title": "puzzle title",
  "question": "the puzzle question (2-3 sentences)",
  "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
  "answer": "A",
  "explanation": "why this is correct (1-2 sentences)",
  "hint": "a subtle hint",
  "points": 100
}`,
    wordgame: `Generate a word puzzle / riddle. Difficulty: ${difficulty}.
Return ONLY valid JSON:
{
  "title": "puzzle title",
  "question": "the word puzzle or riddle",
  "options": ["A) word1", "B) word2", "C) word3", "D) word4"],
  "answer": "B",
  "explanation": "brief explanation",
  "hint": "a hint",
  "points": 80
}`,
    math: `Generate a math / number puzzle. Difficulty: ${difficulty}.
Return ONLY valid JSON:
{
  "title": "puzzle title",
  "question": "the math problem with a pattern or sequence",
  "options": ["A) num1", "B) num2", "C) num3", "D) num4"],
  "answer": "C",
  "explanation": "step-by-step solution",
  "hint": "mathematical hint",
  "points": 120
}`,
  };

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 600,
      messages: [{ role: "user", content: prompts[type] || prompts.logic }],
    }),
  });

  const data = await resp.json();
  const text = data.content?.map(b => b.text || "").join("") || "";
  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);
  return { ...parsed, type, difficulty, id: Date.now() };
}

// ── Backend API calls ─────────────────────────────────────────────────────
export async function fetchDailyChallenge() {
  try {
    const r = await fetch(`${API_BASE}/daily`);
    if (!r.ok) throw new Error();
    return r.json();
  } catch {
    // Fallback: generate one locally
    return generatePuzzle({ type: "logic", difficulty: "hard" });
  }
}

export async function fetchLeaderboard() {
  try {
    const r = await fetch(`${API_BASE}/leaderboard`);
    if (!r.ok) throw new Error();
    return r.json();
  } catch {
    // Mock data
    return [
      { rank: 1, name: "AlphaZen",  score: 4820, streak: 14, badge: "🥇" },
      { rank: 2, name: "ByteWise",  score: 4210, streak: 9,  badge: "🥈" },
      { rank: 3, name: "NeuralNex", score: 3980, streak: 7,  badge: "🥉" },
      { rank: 4, name: "LogicLord", score: 3450, streak: 5,  badge: "⭐" },
      { rank: 5, name: "PuzzleKing",score: 3120, streak: 3,  badge: "⭐" },
      { rank: 6, name: "MindMatrix",score: 2900, streak: 2,  badge: "⭐" },
      { rank: 7, name: "QuickQuill",score: 2650, streak: 1,  badge: "⭐" },
      { rank: 8, name: "DataDiver", score: 2400, streak: 0,  badge: "⭐" },
      { rank: 9, name: "CodeCrack", score: 2100, streak: 0,  badge: "⭐" },
      { rank:10, name: "BrainBoost",score: 1850, streak: 0,  badge: "⭐" },
    ];
  }
}

export async function submitScore({ userId, puzzleId, score, timeMs }) {
  try {
    await fetch(`${API_BASE}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, puzzleId, score, timeMs }),
    });
  } catch { /* offline — ignore */ }
}
