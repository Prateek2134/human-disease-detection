import { useAuth } from "../hooks/useAuth";

export default function NavBar({ currentPage, navigate }) {
  const { user, logout } = useAuth();

  const links = [
    { id: "game",        label: "⚡ Play" },
    { id: "daily",       label: "🌟 Daily" },
    { id: "leaderboard", label: "🏆 Board" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1e1e2e] bg-[#0a0a0f]/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => navigate("landing")}
          className="text-xl font-bold tracking-wider text-[#00ff9d] hover:text-white transition-colors">
          PUZZL<span className="text-white">AI</span>
        </button>

        {/* Links */}
        <div className="flex items-center gap-1">
          {links.map(l => (
            <button key={l.id} onClick={() => navigate(l.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentPage === l.id
                  ? "bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}>
              {l.label}
            </button>
          ))}
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#00ff9d] to-[#0066ff] flex items-center justify-center text-xs font-bold text-black">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </div>
                <span className="text-sm text-gray-300">{user.name}</span>
                <span className="text-xs text-[#00ff9d] font-bold">{user.score || 0}pts</span>
              </div>
              <button onClick={logout}
                className="text-xs text-gray-500 hover:text-red-400 transition-colors px-2 py-1">
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => navigate("login")}
              className="px-4 py-2 bg-[#00ff9d] text-black text-sm font-bold rounded-lg hover:bg-[#00ff9d]/80 transition-all">
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
