"""
PuzzlAI — FastAPI Backend
Run: uvicorn main:app --reload --port 8000
Install: pip install fastapi uvicorn httpx python-dotenv supabase
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional
import httpx
import os
import json
import random
from datetime import datetime, date
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PuzzlAI Backend", version="1.0.0")

# ── CORS ──────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://puzzlai.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
SUPABASE_URL      = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY      = os.getenv("SUPABASE_ANON_KEY", "")

security = HTTPBearer(auto_error=False)


# ── Pydantic models ───────────────────────────────────────────────────────
class PuzzleRequest(BaseModel):
    type: str = "logic"       # logic | wordgame | math
    difficulty: str = "medium" # easy | medium | hard

class ScoreSubmit(BaseModel):
    userId: str
    puzzleId: str
    score: int
    timeMs: int


# ── AI Puzzle Generator ────────────────────────────────────────────────────
PROMPTS = {
    "logic": lambda d: f"""Generate a short logic puzzle. Difficulty: {d}.
Return ONLY valid JSON (no markdown, no explanation):
{{
  "title": "puzzle title",
  "question": "the puzzle question",
  "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
  "answer": "A",
  "explanation": "brief explanation",
  "hint": "a subtle hint",
  "points": 100
}}""",
    "wordgame": lambda d: f"""Generate a word puzzle or riddle. Difficulty: {d}.
Return ONLY valid JSON:
{{
  "title": "puzzle title",
  "question": "the word puzzle or riddle",
  "options": ["A) word1", "B) word2", "C) word3", "D) word4"],
  "answer": "B",
  "explanation": "brief explanation",
  "hint": "a hint",
  "points": 80
}}""",
    "math": lambda d: f"""Generate a math/number sequence puzzle. Difficulty: {d}.
Return ONLY valid JSON:
{{
  "title": "puzzle title",
  "question": "the math problem",
  "options": ["A) num1", "B) num2", "C) num3", "D) num4"],
  "answer": "C",
  "explanation": "step-by-step solution",
  "hint": "math hint",
  "points": 120
}}""",
}


async def call_claude(prompt: str) -> dict:
    """Call Anthropic Claude API and return parsed JSON."""
    if not ANTHROPIC_API_KEY:
        raise HTTPException(500, "ANTHROPIC_API_KEY not set")

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-sonnet-4-20250514",
                "max_tokens": 600,
                "messages": [{"role": "user", "content": prompt}],
            },
        )
    resp.raise_for_status()
    data = resp.json()
    text = "".join(b.get("text", "") for b in data["content"])
    clean = text.strip().lstrip("```json").rstrip("```").strip()
    return json.loads(clean)


# ── Routes ────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "ok", "service": "PuzzlAI Backend"}


@app.post("/generate")
async def generate_puzzle(req: PuzzleRequest):
    """Generate an AI puzzle via Claude."""
    ptype = req.type if req.type in PROMPTS else "logic"
    prompt = PROMPTS[ptype](req.difficulty)
    try:
        puzzle = await call_claude(prompt)
        puzzle["type"] = ptype
        puzzle["difficulty"] = req.difficulty
        puzzle["id"] = f"{ptype}-{int(datetime.now().timestamp())}"
        return puzzle
    except json.JSONDecodeError:
        raise HTTPException(500, "AI returned invalid JSON. Retry.")
    except Exception as e:
        raise HTTPException(500, str(e))


@app.get("/daily")
async def daily_challenge():
    """
    Return today's daily challenge.
    In production: store in Supabase and refresh at midnight.
    Here we generate a fresh hard puzzle each day (cached by date).
    """
    today_str = str(date.today())
    # Seed random by date so same puzzle all day
    random.seed(int(today_str.replace("-", "")))
    ptype = random.choice(["logic", "wordgame", "math"])

    try:
        prompt = PROMPTS[ptype]("hard")
        puzzle = await call_claude(prompt)
        puzzle["type"] = ptype
        puzzle["difficulty"] = "hard"
        puzzle["id"] = f"daily-{today_str}"
        puzzle["is_daily"] = True
        return puzzle
    except Exception as e:
        # Fallback static puzzle
        return {
            "id": f"daily-{today_str}",
            "type": "logic",
            "difficulty": "hard",
            "is_daily": True,
            "title": "The Bridge Crossing",
            "question": "Four people need to cross a bridge at night with one torch. The bridge holds max 2 people. Speeds: A=1min, B=2min, C=5min, D=10min. When two cross together they move at the slower person's speed. What is the minimum time for all to cross?",
            "options": ["A) 15 minutes","B) 17 minutes","C) 19 minutes","D) 21 minutes"],
            "answer": "B",
            "explanation": "Optimal: A&B cross(2), A returns(1), C&D cross(10), B returns(2), A&B cross(2). Total=17.",
            "hint": "Think about who should carry the torch back.",
            "points": 150,
        }


@app.post("/score")
async def submit_score(body: ScoreSubmit):
    """
    Submit a score. In production: write to Supabase.
    Supabase setup:
      Table: scores(id, user_id, puzzle_id, score, time_ms, created_at)
    """
    if SUPABASE_URL and SUPABASE_KEY:
        async with httpx.AsyncClient() as client:
            await client.post(
                f"{SUPABASE_URL}/rest/v1/scores",
                headers={
                    "apikey": SUPABASE_KEY,
                    "Authorization": f"Bearer {SUPABASE_KEY}",
                    "Content-Type": "application/json",
                    "Prefer": "return=minimal",
                },
                json={
                    "user_id": body.userId,
                    "puzzle_id": body.puzzleId,
                    "score": body.score,
                    "time_ms": body.timeMs,
                },
            )
    return {"status": "ok"}


@app.get("/leaderboard")
async def leaderboard(limit: int = 10):
    """
    Fetch leaderboard. In production: query Supabase.
    SELECT user_id, SUM(score) as total, COUNT(*) as streak
    FROM scores GROUP BY user_id ORDER BY total DESC LIMIT 10
    """
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            async with httpx.AsyncClient() as client:
                r = await client.get(
                    f"{SUPABASE_URL}/rest/v1/scores",
                    headers={"apikey": SUPABASE_KEY, "Authorization": f"Bearer {SUPABASE_KEY}"},
                    params={"select": "user_id,score", "order": "score.desc", "limit": str(limit)},
                )
                rows = r.json()
                return [{"rank": i+1, "name": row["user_id"], "score": row["score"], "streak": 0, "badge": "⭐"}
                        for i, row in enumerate(rows)]
        except Exception:
            pass

    # Fallback mock data
    mock = [
        {"rank":1,"name":"AlphaZen","score":4820,"streak":14,"badge":"🥇"},
        {"rank":2,"name":"ByteWise","score":4210,"streak":9,"badge":"🥈"},
        {"rank":3,"name":"NeuralNex","score":3980,"streak":7,"badge":"🥉"},
        {"rank":4,"name":"LogicLord","score":3450,"streak":5,"badge":"⭐"},
        {"rank":5,"name":"PuzzleKing","score":3120,"streak":3,"badge":"⭐"},
        {"rank":6,"name":"MindMatrix","score":2900,"streak":2,"badge":"⭐"},
        {"rank":7,"name":"QuickQuill","score":2650,"streak":1,"badge":"⭐"},
        {"rank":8,"name":"DataDiver","score":2400,"streak":0,"badge":"⭐"},
        {"rank":9,"name":"CodeCrack","score":2100,"streak":0,"badge":"⭐"},
        {"rank":10,"name":"BrainBoost","score":1850,"streak":0,"badge":"⭐"},
    ]
    return mock[:limit]
