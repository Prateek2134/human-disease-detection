import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage({ navigate }) {
  const { login } = useAuth();
  const [mode, setMode] = useState("login"); // login | signup
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    if (!form.email || !form.password) { setError("Please fill all fields"); return; }
    if (mode === "signup" && !form.name)  { setError("Name is required"); return; }
    setLoading(true);
    // Simulate API call — replace with real Supabase/Firebase auth
    await new Promise(r => setTimeout(r, 1200));
    login({ name: form.name || form.email.split("@")[0], email: form.email, score: 0, rank: "Novice" });
    setLoading(false);
    navigate("game");
  };

  const handleGoogle = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    login({ name: "Google User", email: "user@gmail.com", score: 150, rank: "Solver" });
    setLoading(false);
    navigate("game");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#00ff9d]/3 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        {/* Back */}
        <button onClick={() => navigate("landing")} className="mb-8 text-gray-500 hover:text-white transition-colors text-sm flex items-center gap-2">
          ← Back to home
        </button>

        <div className="border border-white/10 rounded-2xl bg-white/2 backdrop-blur-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-3xl font-black tracking-wider text-[#00ff9d] mb-1">PUZZL<span className="text-white">AI</span></div>
            <p className="text-gray-400 text-sm">{mode === "login" ? "Welcome back, solver." : "Join the puzzle community."}</p>
          </div>

          {/* Toggle */}
          <div className="flex rounded-lg bg-white/5 p-1 mb-6">
            {["login","signup"].map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-bold rounded-md transition-all capitalize ${mode === m ? "bg-[#00ff9d] text-black" : "text-gray-400 hover:text-white"}`}>
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Google */}
          <button onClick={handleGoogle} disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition-all text-sm font-medium text-white mb-6 disabled:opacity-50">
            <svg width="18" height="18" viewBox="0 0 18 18"><path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.259c-.806.54-1.836.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/></svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-gray-600">or email</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Form */}
          <div className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="text-xs text-gray-400 font-bold tracking-wider uppercase block mb-1.5">Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  placeholder="Your display name"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-[#00ff9d]/50 text-sm transition-colors" />
              </div>
            )}
            <div>
              <label className="text-xs text-gray-400 font-bold tracking-wider uppercase block mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-[#00ff9d]/50 text-sm transition-colors" />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-bold tracking-wider uppercase block mb-1.5">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-[#00ff9d]/50 text-sm transition-colors" />
            </div>
          </div>

          {error && <p className="text-red-400 text-xs mt-3">{error}</p>}

          <button onClick={handleSubmit} disabled={loading}
            className="w-full mt-6 py-3.5 bg-[#00ff9d] text-black font-black rounded-xl hover:bg-white transition-all disabled:opacity-50 text-sm tracking-wider">
            {loading ? "..." : mode === "login" ? "SIGN IN →" : "CREATE ACCOUNT →"}
          </button>
        </div>
      </div>
    </div>
  );
}
