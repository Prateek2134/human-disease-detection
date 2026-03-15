# 🧩 PuzzlAI — Full-Stack AI Puzzle Game Platform

> AI-generated puzzles · Daily challenges · Leaderboard · LinkedIn sharing

---

## 🏗️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React + TailwindCSS + Vite          |
| Backend    | Python FastAPI                      |
| Database   | Supabase (PostgreSQL + Auth)        |
| AI Engine  | Anthropic Claude API                |
| Hosting    | Vercel (frontend) + Railway (backend)|

---

## 📁 Project Structure

```
puzzle-platform/
├── frontend/
│   └── src/
│       ├── App.jsx                  ← Main router
│       ├── components/
│       │   ├── NavBar.jsx
│       │   └── ShareModal.jsx       ← LinkedIn share modal
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── GamePage.jsx         ← AI puzzle generator + gameplay
│       │   ├── DailyChallengePage.jsx
│       │   └── LeaderboardPage.jsx
│       ├── hooks/
│       │   └── useAuth.jsx          ← Auth context
│       └── lib/
│           └── api.js               ← API client
├── backend/
│   ├── main.py                      ← FastAPI routes
│   └── requirements.txt
├── docs/
│   └── supabase_schema.sql          ← DB schema
└── .env.example
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourname/puzzlai
cd puzzlai
```

### 2. Frontend Setup

```bash
cd frontend
npm create vite@latest . -- --template react
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Create .env
cp ../.env.example .env
# Fill in VITE_API_URL and VITE_SUPABASE_* values
```

**tailwind.config.js:**
```js
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

**index.css** (add to top):
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

```bash
npm run dev   # → http://localhost:5173
```

### 3. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env
cp ../.env.example .env
# Fill in ANTHROPIC_API_KEY and SUPABASE_* values

uvicorn main:app --reload --port 8000
# → http://localhost:8000
# → Docs: http://localhost:8000/docs
```

### 4. Supabase Setup

1. Create project at https://supabase.com
2. Go to **SQL Editor** → paste contents of `docs/supabase_schema.sql` → Run
3. Go to **Authentication → Providers** → Enable Email + Google
4. Copy your **Project URL** and **anon key** into `.env`

### 5. Anthropic API Key

1. Get key at https://console.anthropic.com
2. Add to `.env` as `ANTHROPIC_API_KEY=sk-ant-...`

---

## 🎮 Features

### AI Puzzle Generator
- 3 puzzle types: Logic, Word, Math
- 3 difficulty levels: Easy, Medium, Hard
- Each puzzle generated fresh by Claude
- Timer-based scoring with bonus points
- Hint system (−20% penalty)

### Daily Challenge
- Same puzzle for all players each day
- Countdown timer to next puzzle
- Hard difficulty only (max reward)
- Cannot replay — one attempt per day

### Leaderboard
- All-time / Weekly / Daily filters
- Visual podium for top 3
- Live scores from Supabase
- Streak tracking (🔥)

### LinkedIn Share
- Pre-formatted post with your result
- One-click open LinkedIn share dialog
- Copy to clipboard fallback
- Auto-includes puzzle title, score, time

### Authentication
- Email + password signup/login
- Google OAuth (via Supabase Auth)
- Persistent sessions
- User profile with total score + rank

---

## 🔌 API Endpoints

| Method | Endpoint      | Description                    |
|--------|---------------|--------------------------------|
| POST   | /generate     | Generate AI puzzle             |
| GET    | /daily        | Get today's daily challenge    |
| POST   | /score        | Submit a score                 |
| GET    | /leaderboard  | Get top 10 players             |

**POST /generate body:**
```json
{ "type": "logic", "difficulty": "medium" }
```

---

## 🚢 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
vercel deploy --prod
```

### Backend → Railway
```bash
# Install Railway CLI
railway login
railway init
railway up
# Set env vars in Railway dashboard
```

---

## 🗄️ Database Schema

See `docs/supabase_schema.sql` for full schema including:
- `profiles` — User data extending Supabase Auth
- `puzzles` — Cached AI-generated puzzles
- `scores` — All submitted scores
- `leaderboard` — View for aggregated rankings

---

## 🔮 Roadmap

- [ ] Multiplayer real-time puzzle battles
- [ ] Custom puzzle creation by users
- [ ] Achievement badges system
- [ ] Mobile app (React Native)
- [ ] Weekly tournaments
- [ ] Puzzle categories (science, history, etc.)
