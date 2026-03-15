import { useState } from "react";

export default function ShareModal({ puzzle, score, user, isDaily, onClose }) {
  const [copied, setCopied] = useState(false);

  const name = user?.name || "A PuzzlAI player";
  const emoji = score.correct ? "🎉" : "🤔";
  const dailyTag = isDaily ? " (Daily Challenge)" : "";

  const linkedinText = `${emoji} I just solved a ${puzzle.difficulty || "hard"} AI puzzle on PuzzlAI${dailyTag}!

🧩 "${puzzle.title}"
${score.correct ? `✅ Got it right! +${score.earned} points` : `❌ Missed it — but I'll get the next one!`}
⏱️ ${score.timeSec ? `Solved in ${score.timeSec}s` : ""}

Think you can beat me? 👇
🔗 Try PuzzlAI: https://puzzlai.app

#PuzzlAI #BrainTraining #DailyPuzzle #AIGames`;

  const linkedinUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent("https://puzzlai.app")}&title=${encodeURIComponent("I solved a puzzle on PuzzlAI!")}&summary=${encodeURIComponent(linkedinText)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(linkedinText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f0f18] p-6" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-black text-white">Share Your Result</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl">✕</button>
        </div>

        {/* Preview card */}
        <div className="rounded-xl border border-[#0077b5]/30 bg-[#0077b5]/8 p-4 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00ff9d] to-[#0066ff] flex items-center justify-center text-xs font-black text-black">
              {name[0]}
            </div>
            <div>
              <div className="text-sm font-bold text-white">{name}</div>
              <div className="text-xs text-gray-500">via PuzzlAI</div>
            </div>
          </div>
          <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">{linkedinText}</pre>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#0077b5] text-white font-black rounded-xl hover:bg-[#005f8d] transition-all text-sm">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            Post to LinkedIn
          </a>
          <button onClick={handleCopy}
            className={`px-5 py-3 rounded-xl border font-bold text-sm transition-all ${copied ? "border-green-500/50 bg-green-500/10 text-green-400" : "border-white/15 text-gray-300 hover:border-white/30 hover:text-white"}`}>
            {copied ? "✓ Copied!" : "📋 Copy"}
          </button>
        </div>

        <p className="text-xs text-gray-600 text-center mt-4">
          LinkedIn will open in a new tab. Paste the copied text into your post for best results.
        </p>
      </div>
    </div>
  );
}
