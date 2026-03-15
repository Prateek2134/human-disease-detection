import { useState, useEffect, useRef } from "react";
import { generatePuzzle, submitScore } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import ShareModal from "../components/ShareModal";

const TYPES = [
  { id: "logic",    label: "🧠 Logic",    color: "from-[#00ff9d] to-[#00cc7a]" },
  { id: "wordgame", label: "📝 Word",     color: "from-[#00ccff] to-[#0066ff]" },
  { id: "math",     label: "🔢 Math",     color: "from-[#ff6b6b] to-[#ff0055]" },
];
const DIFFS = ["easy","medium","hard"];

export default function GamePage({ navigate }) {
  const { user } = useAuth();
  const [puzzleType, setPuzzleType] = useState("logic");
  const [difficulty, setDifficulty] = useState("medium");
  const [puzzle, setPuzzle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [timeMs, setTimeMs] = useState(0);
  const [score, setScore] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [error, setError] = useState("");
  const timerRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const startTimer = () => {
    startRef.current = Date.now();
    timerRef.current = setInterval(() => setTimeMs(Date.now() - startRef.current), 100);
  };
  const stopTimer = () => clearInterval(timerRef.current);

  const generate = async () => {
    setError("");
    setLoading(true);
    setPuzzle(null);
    setSelected(null);
    setRevealed(false);
    setHintShown(false);
    setScore(null);
    setTimeMs(0);
    try {
      const p = await generatePuzzle({ type: puzzleType, difficulty });
      setPuzzle(p);
      startTimer();
    } catch (e) {
      setError("Failed to generate puzzle. Check your API key in api.js.");
    }
    setLoading(false);
  };

  const handleSelect = (opt) => {
    if (revealed) return;
    setSelected(opt);
  };

  const handleSubmit = () => {
    if (!selected || !puzzle) return;
    stopTimer();
    setRevealed(true);
    const correct = selected[0] === puzzle.answer;
    const timeSec = timeMs / 1000;
    const timeBonus = Math.max(0, Math.floor((60 - timeSec) * 2));
    const hintPenalty = hintShown ? Math.floor(puzzle.points * 0.2) : 0;
    const earned = correct ? Math.max(10, puzzle.points + timeBonus - hintPenalty) : 0;
    setScore({ correct, earned, timeSec: timeSec.toFixed(1) });
    if (user) submitScore({ userId: user.email, puzzleId: puzzle.id, score: earned, timeMs });
  };

  const fmt = (ms) => {
    const s = Math.floor(ms / 1000);
    const d = Math.floor((ms % 1000) / 100);
    return `${s}.${d}s`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-16">
      <div className="max-w-3xl mx-auto px-6 py-10">

        {/* Config Panel */}
        <div className="mb-8 p-6 rounded-2xl border border-white/8 bg-white/2">
          <h2 className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-4">Configure Puzzle</h2>
          <div className="flex flex-wrap gap-3 mb-5">
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setPuzzleType(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  puzzleType === t.id
                    ? `bg-gradient-to-r ${t.color} text-black`
                    : "border border-white/15 text-gray-400 hover:text-white"
                }`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mb-5">
            {DIFFS.map(d => (
              <button key={d} onClick={() => setDifficulty(d)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  difficulty === d
                    ? d === "easy" ? "bg-green-500/20 text-green-400 border border-green-500/40"
                    : d === "medium" ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40"
                    : "bg-red-500/20 text-red-400 border border-red-500/40"
                    : "border border-white/10 text-gray-500 hover:text-white"
                }`}>
                {d}
              </button>
            ))}
          </div>
          <button onClick={generate} disabled={loading}
            className="w-full py-3.5 bg-[#00ff9d] text-black font-black rounded-xl hover:bg-white transition-all disabled:opacity-50 text-sm tracking-wider flex items-center justify-center gap-2">
            {loading ? (
              <><span className="animate-spin">⟳</span> Generating with AI...</>
            ) : (
              <><span>⚡</span> Generate New Puzzle</>
            )}
          </button>
          {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
        </div>

        {/* Puzzle Card */}
        {puzzle && (
          <div className="rounded-2xl border border-white/10 bg-white/2 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/8 flex items-center justify-between">
              <div>
                <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded-md ${
                  difficulty === "easy" ? "bg-green-500/15 text-green-400"
                  : difficulty === "medium" ? "bg-yellow-500/15 text-yellow-400"
                  : "bg-red-500/15 text-red-400"
                }`}>{difficulty}</span>
                <h3 className="text-lg font-bold text-white mt-2">{puzzle.title}</h3>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-[#00ff9d]">{revealed ? fmt(timeMs) : fmt(timeMs)}</div>
                <div className="text-xs text-gray-500">time</div>
              </div>
            </div>

            {/* Question */}
            <div className="px-6 py-6">
              <p className="text-gray-200 text-base leading-relaxed">{puzzle.question}</p>

              {/* Hint */}
              {!revealed && (
                <button onClick={() => setHintShown(true)}
                  className={`mt-4 text-xs transition-all ${hintShown ? "text-yellow-400" : "text-gray-600 hover:text-yellow-500"}`}>
                  {hintShown ? `💡 Hint: ${puzzle.hint}` : "💡 Show hint (-20% points)"}
                </button>
              )}

              {/* Options */}
              <div className="grid grid-cols-1 gap-3 mt-6">
                {puzzle.options.map((opt, i) => {
                  const letter = opt[0];
                  const isSelected = selected === opt;
                  const isCorrect = revealed && letter === puzzle.answer;
                  const isWrong = revealed && isSelected && letter !== puzzle.answer;
                  return (
                    <button key={i} onClick={() => handleSelect(opt)}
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

              {/* Explanation */}
              {revealed && (
                <div className="mt-6 p-4 rounded-xl bg-white/3 border border-white/8">
                  <div className="text-xs font-bold tracking-wider text-gray-500 uppercase mb-2">Explanation</div>
                  <p className="text-gray-300 text-sm">{puzzle.explanation}</p>
                </div>
              )}

              {/* Score result */}
              {score && (
                <div className={`mt-4 p-4 rounded-xl border flex items-center justify-between ${
                  score.correct ? "border-green-500/30 bg-green-500/8" : "border-red-500/30 bg-red-500/8"
                }`}>
                  <div>
                    <div className={`text-lg font-black ${score.correct ? "text-green-400" : "text-red-400"}`}>
                      {score.correct ? "🎉 Correct!" : "❌ Wrong!"}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">Solved in {score.timeSec}s</div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-[#00ff9d]">+{score.earned}</div>
                    <div className="text-xs text-gray-500">points</div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 mt-6">
                {!revealed ? (
                  <button onClick={handleSubmit} disabled={!selected}
                    className="flex-1 py-3 bg-[#00ff9d] text-black font-black rounded-xl hover:bg-white transition-all disabled:opacity-30 text-sm">
                    SUBMIT ANSWER →
                  </button>
                ) : (
                  <>
                    <button onClick={generate}
                      className="flex-1 py-3 bg-[#00ff9d] text-black font-black rounded-xl hover:bg-white transition-all text-sm">
                      ⚡ Next Puzzle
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

        {/* Empty state */}
        {!puzzle && !loading && (
          <div className="text-center py-20 text-gray-600">
            <div className="text-6xl mb-4">🧩</div>
            <p className="text-lg">Configure and generate your first puzzle above.</p>
          </div>
        )}
      </div>

      {showShare && puzzle && score && (
        <ShareModal puzzle={puzzle} score={score} onClose={() => setShowShare(false)} user={user} />
      )}
    </div>
  );
}
