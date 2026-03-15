import { useState, useEffect } from "react";
import { fetchLeaderboard } from "../lib/api";
import { useAuth } from "../hooks/useAuth";

const MEDAL = { 1:"🥇", 2:"🥈", 3:"🥉" };

export default function LeaderboardPage({ navigate }) {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("alltime"); // alltime | daily | weekly

  useEffect(() => {
    fetchLeaderboard().then(d => { setData(d); setLoading(false); });
  }, [filter]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-16">
      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white">🏆 Leaderboard</h1>
          <p className="text-gray-500 text-sm mt-2">Top minds on the platform</p>

          {/* Filters */}
          <div className="flex justify-center gap-2 mt-6">
            {[["alltime","All Time"],["weekly","This Week"],["daily","Today"]].map(([id,label]) => (
              <button key={id} onClick={() => setFilter(id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  filter === id
                    ? "bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30"
                    : "text-gray-500 border border-white/10 hover:text-white"
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Top 3 podium */}
        {!loading && data.length >= 3 && (
          <div className="flex items-end justify-center gap-4 mb-10">
            {/* 2nd */}
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-2xl font-black text-black mx-auto mb-2">
                {data[1].name[0]}
              </div>
              <div className="text-sm font-bold text-gray-300">{data[1].name}</div>
              <div className="text-xs text-gray-500">{data[1].score} pts</div>
              <div className="mt-2 h-16 w-20 bg-gradient-to-t from-gray-700 to-gray-600 rounded-t-lg flex items-center justify-center text-2xl">🥈</div>
            </div>
            {/* 1st */}
            <div className="text-center -mt-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00ff9d] to-[#00cc7a] flex items-center justify-center text-3xl font-black text-black mx-auto mb-2 ring-4 ring-[#00ff9d]/30">
                {data[0].name[0]}
              </div>
              <div className="text-base font-black text-white">{data[0].name}</div>
              <div className="text-sm text-[#00ff9d] font-bold">{data[0].score} pts</div>
              <div className="mt-2 h-24 w-24 bg-gradient-to-t from-[#00ff9d]/30 to-[#00ff9d]/20 rounded-t-lg flex items-center justify-center text-3xl">🥇</div>
            </div>
            {/* 3rd */}
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-2xl font-black text-black mx-auto mb-2">
                {data[2].name[0]}
              </div>
              <div className="text-sm font-bold text-gray-300">{data[2].name}</div>
              <div className="text-xs text-gray-500">{data[2].score} pts</div>
              <div className="mt-2 h-10 w-20 bg-gradient-to-t from-amber-900 to-amber-800 rounded-t-lg flex items-center justify-center text-2xl">🥉</div>
            </div>
          </div>
        )}

        {/* Full list */}
        <div className="rounded-2xl border border-white/10 bg-white/2 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/8 grid grid-cols-12 text-xs font-bold uppercase tracking-widest text-gray-600">
            <span className="col-span-1">#</span>
            <span className="col-span-5">Player</span>
            <span className="col-span-3 text-right">Score</span>
            <span className="col-span-3 text-right">Streak</span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-600">
              <span className="text-3xl animate-spin block">⟳</span>
            </div>
          ) : (
            data.map((row, i) => {
              const isMe = user && row.name === user.name;
              return (
                <div key={i}
                  className={`px-6 py-4 grid grid-cols-12 items-center border-b border-white/5 last:border-0 transition-colors ${isMe ? "bg-[#00ff9d]/5 border-[#00ff9d]/10" : "hover:bg-white/2"}`}>
                  <span className="col-span-1 text-sm font-black">
                    {MEDAL[row.rank] || <span className="text-gray-600">{row.rank}</span>}
                  </span>
                  <div className="col-span-5 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${isMe ? "bg-[#00ff9d] text-black" : "bg-white/10 text-white"}`}>
                      {row.name[0]}
                    </div>
                    <div>
                      <div className={`text-sm font-bold ${isMe ? "text-[#00ff9d]" : "text-white"}`}>
                        {row.name} {isMe && <span className="text-xs">(you)</span>}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-3 text-right font-black text-[#00ff9d]">{row.score.toLocaleString()}</div>
                  <div className="col-span-3 text-right text-sm text-gray-500">
                    {row.streak > 0 ? <span className="text-orange-400">🔥 {row.streak}d</span> : "—"}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* CTA */}
        {!user && (
          <div className="mt-8 text-center p-6 rounded-xl border border-white/10 bg-white/2">
            <p className="text-gray-400 text-sm mb-4">Sign in to appear on the leaderboard</p>
            <button onClick={() => navigate("login")}
              className="px-6 py-2.5 bg-[#00ff9d] text-black font-black text-sm rounded-lg hover:bg-white transition-all">
              Join Now →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
