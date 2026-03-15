import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";

const TAGLINES = [
  "Logic puzzles crafted by AI.",
  "Word games that adapt to you.",
  "Number challenges. Every day.",
  "Think faster. Score higher.",
];

export default function LandingPage({ navigate }) {
  const { user } = useAuth();
  const [tagIdx, setTagIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setTagIdx(i => (i + 1) % TAGLINES.length); setVisible(true); }, 400);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden flex flex-col">
      {/* Animated grid background */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)", backgroundSize: "40px 40px" }} />

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00ff9d]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#0066ff]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-6xl mx-auto w-full">
        <span className="text-2xl font-bold tracking-widest text-[#00ff9d]">PUZZL<span className="text-white">AI</span></span>
        <button onClick={() => navigate(user ? "game" : "login")}
          className="px-5 py-2.5 border border-[#00ff9d]/40 text-[#00ff9d] text-sm font-bold rounded-lg hover:bg-[#00ff9d]/10 transition-all tracking-wider">
          {user ? "CONTINUE" : "SIGN IN"}
        </button>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 -mt-8">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00ff9d]/20 bg-[#00ff9d]/5 text-[#00ff9d] text-xs font-bold tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-[#00ff9d] animate-pulse" />
          AI-Powered Puzzle Engine v2.0
        </div>

        {/* Title */}
        <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-4 leading-none">
          <span className="text-white">TRAIN YOUR</span><br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00ff9d] via-[#00ccff] to-[#0066ff]">
            MIND DAILY
          </span>
        </h1>

        {/* Animated tagline */}
        <p className={`text-xl text-gray-400 mt-4 h-8 transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
          {TAGLINES[tagIdx]}
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 mt-12">
          <button onClick={() => navigate("daily")}
            className="group px-8 py-4 bg-[#00ff9d] text-black font-black text-lg rounded-xl hover:bg-white transition-all hover:scale-105 shadow-lg shadow-[#00ff9d]/20">
            🌟 Today's Challenge
          </button>
          <button onClick={() => navigate(user ? "game" : "login")}
            className="px-8 py-4 border-2 border-white/20 text-white font-bold text-lg rounded-xl hover:border-[#00ff9d]/50 hover:text-[#00ff9d] transition-all">
            ⚡ Generate Puzzle
          </button>
        </div>

        {/* Stats row */}
        <div className="flex gap-12 mt-20">
          {[["10K+","Puzzles Generated"],["2.4K","Daily Players"],["#1","AI Puzzle Platform"]].map(([n,l]) => (
            <div key={l} className="text-center">
              <div className="text-3xl font-black text-[#00ff9d]">{n}</div>
              <div className="text-xs text-gray-500 mt-1 tracking-wider uppercase">{l}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom feature cards */}
      <div className="relative z-10 max-w-6xl mx-auto w-full px-6 pb-16 mt-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "🧠", title: "AI Generator", desc: "Claude-powered unique puzzles" },
            { icon: "📅", title: "Daily Challenge", desc: "New puzzle every midnight" },
            { icon: "🏆", title: "Leaderboard", desc: "Compete globally in real time" },
            { icon: "🔗", title: "LinkedIn Share", desc: "Flex your score to network" },
          ].map(c => (
            <div key={c.title} className="p-5 rounded-xl border border-white/8 bg-white/2 hover:border-[#00ff9d]/30 hover:bg-[#00ff9d]/3 transition-all cursor-default group">
              <div className="text-3xl mb-3">{c.icon}</div>
              <div className="text-sm font-bold text-white group-hover:text-[#00ff9d] transition-colors">{c.title}</div>
              <div className="text-xs text-gray-500 mt-1">{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
