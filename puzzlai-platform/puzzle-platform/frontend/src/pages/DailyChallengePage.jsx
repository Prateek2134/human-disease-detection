import { useState, useEffect } from "react";
import { fetchDailyChallenge, submitScore } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import ShareModal from "../components/ShareModal";

export default function DailyChallengePage({ navigate }) {
  const { user } = useAuth();
  const [puzzle, setPuzzle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

  // Countdown to midnight
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const midnight = new Date(now); midnight.setHours(24,0,0,0);
      const diff = midnight - now;
      const h = Math.floor(diff/3600000).toString().padStart(2,"0");
      const m = Math.floor((diff%3600000)/60000).toString().padStart(2,"0");
      const s = Math.floor((diff%60000)/1000).toString().padStart(2,"0");
      setTimeLeft(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    fetchDailyChallenge()
      .then(p => { setPuzzle(p); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = () => {
    if (!selected || !puzzle) return;
    setRevealed(true);
    const correct = selected[0] === puzzle.answer;
    const earned = correct ? (puzzle.points || 150) : 0;
    setScore({ correct, earned });
    if (user) submitScore({ userId: user.email, puzzleId: `daily-${Date.now()}`, score: earned });
  };

  const today = new Date().toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" });

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-16">
      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00ff9d]/20 bg-[#00ff9d]/5 text-[#00ff9d] text-xs font-bold tracking-widest uppercase mb-4">
            <span className="w-2 h-2 rounded-full bg-[#00ff9d] animate-pulse" />
            Daily Challenge
          </div>
          <h1 className="text-3xl font-black text-white">{today}</h1>
          <p className="text-gray-500 text-sm mt-2">One puzzle. One chance. Everyone plays the same.</p>

          {/* Countdown */}
          <div className="mt-6 inline-flex items-center gap-3 px-6 py-3 rounded-xl border border-white/10 bg-white/3">
            <span className="text-xs text-gray-500 uppercase tracking-wider">Next puzzle in</span>
            <span className="text-xl font-black text-[#00ff9d] tabular-nums">{timeLeft}</span>
          </div>
        </div>

        {/* Puzzle */}
        {loading && (
          <div className="text-center py-20">
            <div className="text-4xl animate-spin">⟳</div>
            <p className="text-gray-500 mt-4 text-sm">Loading today's challenge...</p>
          </div>
        )}

        {puzzle && !loading && (
          <div className="rounded-2xl border border-[#00ff9d]/20 bg-white/2 overflow-hidden">
            <div className="px-6 py-5 border-b border-white/8 bg-[#00ff9d]/3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#00ff9d] uppercase tracking-widest">Hard · {puzzle.points || 150} pts max</span>
                  <h3 className="text-xl font-black text-white mt-1">{puzzle.title}</h3>
                </div>
                <div className="text-4xl">🌟</div>
              </div>
            </div>

            <div className="px-6 py-6">
              <p className="text-gray-200 text-base leading-relaxed mb-6">{puzzle.question}</p>

              <div className="grid gap-3">
                {puzzle.options?.map((opt, i) => {
                  const letter = opt[0];
                  const isSelected = selected === opt;
                  const isCorrect = revealed && letter === puzzle.answer;
                  const isWrong = revealed && isSelected && letter !== puzzle.answer;
                  return (
                    <button key={i} onClick={() => !revealed && setSelected(opt)}
                      className={`w-full text-left px-5 py-3.5 rounded-xl border text-sm font-medium transition-all ${
                        isCorrect ? "border-green-500 bg-green-500/15 text-green-300"
                        : isWrong ? "border-red-500 bg-red-500/15 text-red-300"
                        : isSelected ? "border-[#00ff9d]/60 bg-[#00ff9d]/8 text-white"
                        : "border-white/10 text-gray-300 hover:border-white/30 hover:bg-white/3"
                      } ${revealed ? "cursor-default" : "cursor-pointer"}`}>
                      {isCorrect && "✓ "}{isWrong && "✗ "}{opt}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div className="mt-5 p-4 rounded-xl bg-white/3 border border-white/8">
                  <div className="text-xs font-bold tracking-wider text-gray-500 uppercase mb-2">Explanation</div>
                  <p className="text-gray-300 text-sm">{puzzle.explanation}</p>
                </div>
              )}

              {score && (
                <div className={`mt-4 p-4 rounded-xl border flex items-center justify-between ${score.correct ? "border-green-500/30 bg-green-500/8" : "border-red-500/30 bg-red-500/8"}`}>
                  <div className={`text-lg font-black ${score.correct ? "text-green-400" : "text-red-400"}`}>
                    {score.correct ? "🎉 Correct!" : "❌ Not quite!"}
                  </div>
                  <div className="text-3xl font-black text-[#00ff9d]">+{score.earned}</div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                {!revealed ? (
                  <button onClick={handleSubmit} disabled={!selected}
                    className="flex-1 py-3 bg-[#00ff9d] text-black font-black rounded-xl disabled:opacity-30 hover:bg-white transition-all text-sm">
                    LOCK IN ANSWER →
                  </button>
                ) : (
                  <>
                    <button onClick={() => navigate("leaderboard")}
                      className="flex-1 py-3 bg-[#00ff9d] text-black font-black rounded-xl hover:bg-white transition-all text-sm">
                      🏆 View Leaderboard
                    </button>
                    <button onClick={() => setShowShare(true)}
                      className="px-5 py-3 border border-[#0077b5]/50 bg-[#0077b5]/10 text-[#0099ff] font-bold rounded-xl hover:bg-[#0077b5]/20 transition-all text-sm">
                      🔗 Share
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showShare && puzzle && score && (
        <ShareModal puzzle={puzzle} score={score} onClose={() => setShowShare(false)} user={user} isDaily />
      )}
    </div>
  );
}
