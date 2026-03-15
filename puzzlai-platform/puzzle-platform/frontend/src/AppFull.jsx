import { useState, useEffect, useRef, createContext, useContext } from "react";

// ── Auth Context ──────────────────────────────────────────────────────────
const AuthCtx = createContext(null);
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  return <AuthCtx.Provider value={{ user, login: setUser, logout: () => setUser(null) }}>{children}</AuthCtx.Provider>;
}
const useAuth = () => useContext(AuthCtx);

// ── Mock AI puzzle generator ──────────────────────────────────────────────
const PUZZLES = {
  logic: [
    { title:"The Missing Dollar",question:"Three friends split a $30 hotel bill ($10 each). The manager returns $5 — they each take $1 back, and tip the bellboy $2. They each paid $9 × 3 = $27. Plus $2 tip = $29. Where's the missing dollar?",options:["A) The manager kept it","B) There is no missing dollar — the math is wrong","C) The bellboy has it","D) Accounting error"],answer:"B",explanation:"$27 includes the $2 tip. $25 (hotel) + $2 (bellboy) + $3 refund = $30. The 'missing dollar' is an accounting trick.",hint:"Don't add the tip twice.",points:120},
    { title:"Two Doors",question:"Two doors: one leads to freedom, one to doom. One guard always lies, one always tells truth. You don't know which is which. What single question guarantees you pick the freedom door?",options:["A) 'Are you a liar?'","B) 'Which door does the other guard say leads to freedom?'","C) 'Does this door lead to freedom?'","D) 'Which door leads to doom?'"],answer:"B",explanation:"Both guards will point to the doom door. So pick the OTHER one. This works regardless of who you ask.",hint:"Ask about what the OTHER guard would say.",points:140},
  ],
  wordgame: [
    { title:"I Speak Without a Mouth",question:"I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?",options:["A) A shadow","B) A thought","C) An echo","D) A dream"],answer:"C",explanation:"An echo has no physical form but repeats sound carried by air — it 'speaks' and 'hears' without organs.",hint:"Think about sound reflecting.",points:100},
    { title:"The More You Take",question:"The more you take, the more you leave behind. What am I?",options:["A) Memories","B) Footsteps","C) Time","D) Breath"],answer:"B",explanation:"Every step you take leaves a footprint behind. The more steps you take, the more footprints you leave.",hint:"Think about walking.",points:90},
  ],
  math: [
    { title:"Number Sequence",question:"What number comes next in the sequence? 2, 6, 12, 20, 30, 42, __",options:["A) 52","B) 54","C) 56","D) 58"],answer:"C",explanation:"Differences: 4,6,8,10,12,14. Each gap increases by 2. Next: 42+14=56.",hint:"Look at the differences between consecutive numbers.",points:110},
    { title:"Clock Puzzle",question:"A clock shows 3:15. What is the angle between the hour and minute hands?",options:["A) 0°","B) 7.5°","C) 15°","D) 22.5°"],answer:"B",explanation:"At 3:15, minute hand is at 90°. Hour hand: 3×30 + 15×0.5 = 90+7.5 = 97.5°. Difference = 7.5°.",hint:"The hour hand moves 0.5° per minute.",points:130},
  ],
};

function getPuzzle(type, difficulty) {
  const pool = PUZZLES[type] || PUZZLES.logic;
  const p = pool[Math.floor(Math.random() * pool.length)];
  const bonusMap = { easy: 0.7, medium: 1, hard: 1.4 };
  return { ...p, type, difficulty, id: Date.now(), points: Math.round(p.points * (bonusMap[difficulty]||1)) };
}

const LEADERBOARD = [
  {rank:1,name:"AlphaZen",score:4820,streak:14,badge:"🥇"},
  {rank:2,name:"ByteWise",score:4210,streak:9,badge:"🥈"},
  {rank:3,name:"NeuralNex",score:3980,streak:7,badge:"🥉"},
  {rank:4,name:"LogicLord",score:3450,streak:5,badge:"⭐"},
  {rank:5,name:"PuzzleKing",score:3120,streak:3,badge:"⭐"},
  {rank:6,name:"MindMatrix",score:2900,streak:2,badge:"⭐"},
  {rank:7,name:"QuickQuill",score:2650,streak:1,badge:"⭐"},
  {rank:8,name:"DataDiver",score:2400,streak:0,badge:"⭐"},
  {rank:9,name:"CodeCrack",score:2100,streak:0,badge:"⭐"},
  {rank:10,name:"BrainBoost",score:1850,streak:0,badge:"⭐"},
];

// ── NavBar ────────────────────────────────────────────────────────────────
function NavBar({ page, setPage }) {
  const { user, logout } = useAuth();
  return (
    <nav style={{fontFamily:"'JetBrains Mono',monospace"}} className="fixed top-0 left-0 right-0 z-50 border-b border-white/8 bg-[#0a0a0f]/95 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
        <button onClick={() => setPage("landing")} className="text-lg font-black tracking-widest text-[#00ff9d] hover:text-white transition-colors">
          PUZZL<span className="text-white">AI</span>
        </button>
        <div className="flex items-center gap-1">
          {[["game","⚡ Play"],["daily","🌟 Daily"],["leaderboard","🏆 Ranks"]].map(([id,lbl]) => (
            <button key={id} onClick={() => setPage(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${page===id?"bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/25":"text-gray-400 hover:text-white"}`}>
              {lbl}
            </button>
          ))}
        </div>
        {user ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-white/5 border border-white/8">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#00ff9d] to-[#0066ff] flex items-center justify-center text-[10px] font-black text-black">
                {user.name[0]}
              </div>
              <span className="text-xs text-gray-300">{user.name}</span>
              <span className="text-[10px] text-[#00ff9d] font-black">{user.score}pts</span>
            </div>
            <button onClick={logout} className="text-[10px] text-gray-600 hover:text-red-400 transition-colors">out</button>
          </div>
        ) : (
          <button onClick={() => setPage("login")}
            className="px-3 py-1.5 bg-[#00ff9d] text-black text-xs font-black rounded-lg hover:bg-white transition-all">
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}

// ── Landing Page ─────────────────────────────────────────────────────────
function Landing({ setPage }) {
  const { user } = useAuth();
  const tags = ["Logic Puzzles","Word Games","Math Challenges","AI-Generated","Daily Quests"];
  const [ti, setTi] = useState(0);
  useEffect(() => { const id = setInterval(() => setTi(i => (i+1)%tags.length), 2000); return () => clearInterval(id); }, []);

  return (
    <div style={{fontFamily:"'JetBrains Mono',monospace",background:"#0a0a0f",minHeight:"100vh",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,opacity:.03,backgroundImage:"linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)",backgroundSize:"36px 36px"}}/>
      <div style={{position:"absolute",top:"25%",left:"20%",width:400,height:400,background:"radial-gradient(circle,rgba(0,255,157,.06) 0%,transparent 70%)",borderRadius:"50%",filter:"blur(40px)"}}/>
      <div style={{position:"absolute",bottom:"20%",right:"15%",width:350,height:350,background:"radial-gradient(circle,rgba(0,102,255,.05) 0%,transparent 70%)",borderRadius:"50%",filter:"blur(40px)"}}/>

      {/* Nav */}
      <nav style={{position:"relative",zIndex:10,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 40px",maxWidth:1100,margin:"0 auto"}}>
        <span style={{fontSize:22,fontWeight:900,letterSpacing:4,color:"#00ff9d"}}>PUZZL<span style={{color:"white"}}>AI</span></span>
        <button onClick={() => setPage(user ? "game" : "login")}
          style={{padding:"8px 20px",border:"1.5px solid rgba(0,255,157,.3)",color:"#00ff9d",background:"transparent",borderRadius:8,fontFamily:"inherit",fontSize:11,fontWeight:900,letterSpacing:2,cursor:"pointer"}}>
          {user ? "PLAY NOW" : "SIGN IN"}
        </button>
      </nav>

      {/* Hero */}
      <main style={{position:"relative",zIndex:10,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"60px 24px 40px"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"6px 16px",borderRadius:99,border:"1px solid rgba(0,255,157,.2)",background:"rgba(0,255,157,.04)",marginBottom:32}}>
          <span style={{width:7,height:7,borderRadius:"50%",background:"#00ff9d",animation:"pulse 2s infinite"}}/>
          <span style={{color:"#00ff9d",fontSize:10,fontWeight:900,letterSpacing:3}}>AI-POWERED PUZZLE ENGINE</span>
        </div>

        <h1 style={{fontSize:"clamp(40px,8vw,80px)",fontWeight:900,lineHeight:1.05,margin:0,letterSpacing:-2}}>
          <span style={{color:"white"}}>TRAIN YOUR</span><br/>
          <span style={{background:"linear-gradient(90deg,#00ff9d,#00ccff,#0066ff)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
            MIND DAILY
          </span>
        </h1>

        <div style={{height:32,marginTop:16,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{color:"#666",fontSize:15,transition:"opacity .3s"}}>{tags[ti]}</span>
        </div>

        <div style={{display:"flex",gap:12,marginTop:40,flexWrap:"wrap",justifyContent:"center"}}>
          <button onClick={() => setPage("daily")}
            style={{padding:"14px 32px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:14,fontWeight:900,cursor:"pointer",letterSpacing:1,boxShadow:"0 8px 32px rgba(0,255,157,.2)"}}>
            🌟 TODAY'S CHALLENGE
          </button>
          <button onClick={() => setPage(user ? "game" : "login")}
            style={{padding:"14px 32px",background:"transparent",color:"white",border:"2px solid rgba(255,255,255,.15)",borderRadius:12,fontFamily:"inherit",fontSize:14,fontWeight:900,cursor:"pointer",letterSpacing:1}}>
            ⚡ GENERATE PUZZLE
          </button>
        </div>

        {/* Stats */}
        <div style={{display:"flex",gap:48,marginTop:60}}>
          {[["10K+","Puzzles"],["2.4K","Players"],["#1","AI Platform"]].map(([n,l]) => (
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontSize:28,fontWeight:900,color:"#00ff9d"}}>{n}</div>
              <div style={{fontSize:10,color:"#444",letterSpacing:2,marginTop:4}}>{l.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Feature cards */}
      <div style={{position:"relative",zIndex:10,maxWidth:900,margin:"0 auto",padding:"0 24px 60px",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12}}>
        {[
          {i:"🧠",t:"AI Generator",d:"Claude-powered unique puzzles"},
          {i:"📅",t:"Daily Challenge",d:"New puzzle every midnight"},
          {i:"🏆",t:"Leaderboard",d:"Compete globally"},
          {i:"🔗",t:"LinkedIn Share",d:"Flex your score"},
        ].map(c => (
          <div key={c.t} style={{padding:20,borderRadius:16,border:"1px solid rgba(255,255,255,.06)",background:"rgba(255,255,255,.01)",transition:"all .2s",cursor:"default"}}>
            <div style={{fontSize:28,marginBottom:10}}>{c.i}</div>
            <div style={{fontSize:12,fontWeight:700,color:"white",marginBottom:4}}>{c.t}</div>
            <div style={{fontSize:11,color:"#555"}}>{c.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Login Page ────────────────────────────────────────────────────────────
function Login({ setPage }) {
  const { login } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({name:"",email:"",password:""});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.email || !form.password) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    login({ name: form.name || form.email.split("@")[0], email: form.email, score: 0 });
    setLoading(false);
    setPage("game");
  };

  const googleLogin = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    login({ name: "Google User", email: "user@gmail.com", score: 320 });
    setLoading(false);
    setPage("game");
  };

  const s = {fontFamily:"'JetBrains Mono',monospace",background:"#0a0a0f",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24,position:"relative"};

  return (
    <div style={s}>
      <div style={{position:"absolute",inset:0,opacity:.025,backgroundImage:"linear-gradient(#00ff9d 1px,transparent 1px),linear-gradient(90deg,#00ff9d 1px,transparent 1px)",backgroundSize:"28px 28px"}}/>
      <div style={{position:"relative",zIndex:1,width:"100%",maxWidth:400}}>
        <button onClick={() => setPage("landing")} style={{color:"#555",background:"none",border:"none",fontFamily:"inherit",fontSize:12,cursor:"pointer",marginBottom:24}}>← Back</button>
        <div style={{border:"1px solid rgba(255,255,255,.08)",borderRadius:20,background:"rgba(255,255,255,.02)",padding:32,backdropFilter:"blur(20px)"}}>
          <div style={{textAlign:"center",marginBottom:28}}>
            <div style={{fontSize:24,fontWeight:900,letterSpacing:4,color:"#00ff9d"}}>PUZZL<span style={{color:"white"}}>AI</span></div>
            <p style={{color:"#555",fontSize:12,marginTop:6}}>{mode==="login"?"Welcome back, solver.":"Join the puzzle community."}</p>
          </div>

          {/* Toggle */}
          <div style={{display:"flex",background:"rgba(255,255,255,.04)",borderRadius:10,padding:4,marginBottom:20}}>
            {["login","signup"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{flex:1,padding:"8px",borderRadius:8,border:"none",fontFamily:"inherit",fontSize:11,fontWeight:900,cursor:"pointer",transition:"all .2s",background:mode===m?"#00ff9d":"transparent",color:mode===m?"black":"#666",letterSpacing:1}}>
                {m==="login"?"SIGN IN":"SIGN UP"}
              </button>
            ))}
          </div>

          {/* Google */}
          <button onClick={googleLogin} disabled={loading} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:"12px",borderRadius:12,border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.04)",color:"white",fontFamily:"inherit",fontSize:12,fontWeight:700,cursor:"pointer",marginBottom:20}}>
            <svg width="16" height="16" viewBox="0 0 18 18"><path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.259c-.806.54-1.836.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/></svg>
            Continue with Google
          </button>

          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
            <div style={{flex:1,height:1,background:"rgba(255,255,255,.06)"}}/>
            <span style={{color:"#444",fontSize:10}}>or email</span>
            <div style={{flex:1,height:1,background:"rgba(255,255,255,.06)"}}/>
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {mode==="signup" && (
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Display name"
                style={{padding:"12px 16px",borderRadius:10,border:"1px solid rgba(255,255,255,.08)",background:"rgba(255,255,255,.04)",color:"white",fontFamily:"inherit",fontSize:12,outline:"none"}}/>
            )}
            <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email"
              style={{padding:"12px 16px",borderRadius:10,border:"1px solid rgba(255,255,255,.08)",background:"rgba(255,255,255,.04)",color:"white",fontFamily:"inherit",fontSize:12,outline:"none"}}/>
            <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Password"
              onKeyDown={e=>e.key==="Enter"&&submit()}
              style={{padding:"12px 16px",borderRadius:10,border:"1px solid rgba(255,255,255,.08)",background:"rgba(255,255,255,.04)",color:"white",fontFamily:"inherit",fontSize:12,outline:"none"}}/>
          </div>

          <button onClick={submit} disabled={loading} style={{width:"100%",marginTop:20,padding:"14px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:"pointer",letterSpacing:2,opacity:loading?.6:1}}>
            {loading?"...":(mode==="login"?"SIGN IN →":"CREATE ACCOUNT →")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Game Page ─────────────────────────────────────────────────────────────
function GamePg({ setPage }) {
  const { user } = useAuth();
  const [ptype, setPtype] = useState("logic");
  const [diff, setDiff] = useState("medium");
  const [puzzle, setPuzzle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [ms, setMs] = useState(0);
  const timerRef = useRef(null); const startRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const generate = async () => {
    setLoading(true); setPuzzle(null); setSelected(null); setRevealed(false); setScore(null); setMs(0); setHintShown(false);
    clearInterval(timerRef.current);
    await new Promise(r => setTimeout(r, 900));
    const p = getPuzzle(ptype, diff);
    setPuzzle(p);
    startRef.current = Date.now();
    timerRef.current = setInterval(() => setMs(Date.now()-startRef.current), 100);
    setLoading(false);
  };

  const submit = () => {
    if (!selected || !puzzle) return;
    clearInterval(timerRef.current);
    setRevealed(true);
    const correct = selected[0] === puzzle.answer;
    const timeSec = ms/1000;
    const timeBonus = Math.max(0, Math.floor((60-timeSec)*2));
    const hintPen = hintShown ? Math.floor(puzzle.points*.2) : 0;
    const earned = correct ? Math.max(10, puzzle.points + timeBonus - hintPen) : 0;
    setScore({ correct, earned, timeSec: timeSec.toFixed(1) });
  };

  const fmt = (m) => `${Math.floor(m/1000)}.${Math.floor((m%1000)/100)}s`;

  const diffColor = {easy:"#4ade80",medium:"#fbbf24",hard:"#f87171"};

  return (
    <div style={{fontFamily:"'JetBrains Mono',monospace",background:"#0a0a0f",minHeight:"100vh",paddingTop:56}}>
      <div style={{maxWidth:700,margin:"0 auto",padding:"32px 20px"}}>

        {/* Config */}
        <div style={{padding:24,borderRadius:20,border:"1px solid rgba(255,255,255,.07)",background:"rgba(255,255,255,.015)",marginBottom:24}}>
          <div style={{fontSize:10,fontWeight:900,color:"#444",letterSpacing:3,marginBottom:14}}>CONFIGURE PUZZLE</div>

          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
            {[["logic","🧠 Logic","#00ff9d"],["wordgame","📝 Word","#00ccff"],["math","🔢 Math","#ff6b6b"]].map(([id,lbl,clr]) => (
              <button key={id} onClick={() => setPtype(id)} style={{padding:"8px 16px",borderRadius:8,border:`1.5px solid ${ptype===id?clr:"rgba(255,255,255,.1)"}`,background:ptype===id?`${clr}18`:"transparent",color:ptype===id?clr:"#666",fontFamily:"inherit",fontSize:11,fontWeight:900,cursor:"pointer",transition:"all .2s"}}>
                {lbl}
              </button>
            ))}
          </div>

          <div style={{display:"flex",gap:8,marginBottom:18}}>
            {["easy","medium","hard"].map(d => (
              <button key={d} onClick={() => setDiff(d)} style={{padding:"6px 14px",borderRadius:8,border:`1.5px solid ${diff===d?diffColor[d]:"rgba(255,255,255,.08)"}`,background:diff===d?`${diffColor[d]}15`:"transparent",color:diff===d?diffColor[d]:"#555",fontFamily:"inherit",fontSize:10,fontWeight:900,cursor:"pointer",transition:"all .2s",textTransform:"uppercase",letterSpacing:1}}>
                {d}
              </button>
            ))}
          </div>

          <button onClick={generate} disabled={loading} style={{width:"100%",padding:"14px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:"pointer",letterSpacing:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:loading?.7:1}}>
            {loading ? <><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}>⟳</span> GENERATING...</> : "⚡ GENERATE PUZZLE"}
          </button>
        </div>

        {/* Puzzle */}
        {puzzle && (
          <div style={{borderRadius:20,border:"1px solid rgba(255,255,255,.1)",background:"rgba(255,255,255,.015)",overflow:"hidden"}}>
            {/* Header */}
            <div style={{padding:"16px 24px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <span style={{fontSize:9,fontWeight:900,letterSpacing:2,padding:"3px 8px",borderRadius:5,background:`${diffColor[diff]}18`,color:diffColor[diff]}}>{diff.toUpperCase()}</span>
                <div style={{fontSize:16,fontWeight:900,color:"white",marginTop:6}}>{puzzle.title}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:24,fontWeight:900,color:"#00ff9d",fontVariantNumeric:"tabular-nums"}}>{fmt(ms)}</div>
                <div style={{fontSize:9,color:"#444"}}>TIME</div>
              </div>
            </div>

            <div style={{padding:24}}>
              <p style={{color:"#ccc",fontSize:14,lineHeight:1.7,marginBottom:20}}>{puzzle.question}</p>

              {!revealed && (
                <button onClick={() => setHintShown(true)} style={{background:"none",border:"none",cursor:"pointer",color:hintShown?"#fbbf24":"#444",fontFamily:"inherit",fontSize:11,marginBottom:16,display:"block",transition:"color .2s"}}>
                  {hintShown ? `💡 ${puzzle.hint}` : "💡 Show hint (−20% pts)"}
                </button>
              )}

              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {puzzle.options.map((opt, i) => {
                  const letter = opt[0];
                  const isSel = selected===opt;
                  const isCorr = revealed && letter===puzzle.answer;
                  const isWrong = revealed && isSel && letter!==puzzle.answer;
                  return (
                    <button key={i} onClick={() => !revealed && setSelected(opt)} style={{textAlign:"left",padding:"14px 18px",borderRadius:12,border:`1.5px solid ${isCorr?"#4ade80":isWrong?"#f87171":isSel?"rgba(0,255,157,.5)":"rgba(255,255,255,.08)"}`,background:isCorr?"rgba(74,222,128,.1)":isWrong?"rgba(248,113,113,.1)":isSel?"rgba(0,255,157,.06)":"rgba(255,255,255,.02)",color:isCorr?"#4ade80":isWrong?"#f87171":isSel?"white":"#aaa",fontFamily:"inherit",fontSize:13,fontWeight:isSel||isCorr||isWrong?700:400,cursor:revealed?"default":"pointer",transition:"all .15s"}}>
                      {isCorr&&"✓ "}{isWrong&&"✗ "}{opt}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div style={{marginTop:18,padding:16,borderRadius:12,background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)"}}>
                  <div style={{fontSize:9,fontWeight:900,color:"#555",letterSpacing:2,marginBottom:8}}>EXPLANATION</div>
                  <p style={{color:"#bbb",fontSize:12,lineHeight:1.6,margin:0}}>{puzzle.explanation}</p>
                </div>
              )}

              {score && (
                <div style={{marginTop:14,padding:"16px 20px",borderRadius:12,border:`1px solid ${score.correct?"rgba(74,222,128,.25)":"rgba(248,113,113,.25)"}`,background:score.correct?"rgba(74,222,128,.06)":"rgba(248,113,113,.06)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <div>
                    <div style={{fontSize:16,fontWeight:900,color:score.correct?"#4ade80":"#f87171"}}>{score.correct?"🎉 Correct!":"❌ Wrong!"}</div>
                    <div style={{fontSize:10,color:"#555",marginTop:3}}>Solved in {score.timeSec}s</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:32,fontWeight:900,color:"#00ff9d"}}>+{score.earned}</div>
                    <div style={{fontSize:10,color:"#555"}}>points</div>
                  </div>
                </div>
              )}

              <div style={{display:"flex",gap:10,marginTop:20}}>
                {!revealed ? (
                  <button onClick={submit} disabled={!selected} style={{flex:1,padding:"14px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:selected?"pointer":"not-allowed",opacity:selected?1:.4,letterSpacing:1}}>
                    SUBMIT ANSWER →
                  </button>
                ) : (
                  <>
                    <button onClick={generate} style={{flex:1,padding:"14px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:"pointer",letterSpacing:1}}>
                      ⚡ NEXT PUZZLE
                    </button>
                    <button onClick={() => setShowShare(true)} style={{padding:"14px 20px",background:"rgba(0,119,181,.15)",color:"#38bdf8",border:"1px solid rgba(0,119,181,.35)",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:"pointer"}}>
                      🔗 SHARE
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {!puzzle && !loading && (
          <div style={{textAlign:"center",padding:"60px 0",color:"#333"}}>
            <div style={{fontSize:56,marginBottom:12}}>🧩</div>
            <p style={{fontSize:14}}>Configure settings above and generate your first puzzle.</p>
          </div>
        )}
      </div>

      {showShare && puzzle && score && (
        <ShareMod puzzle={puzzle} score={score} user={user} onClose={() => setShowShare(false)} />
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );
}

// ── Daily Challenge Page ──────────────────────────────────────────────────
function Daily({ setPage }) {
  const { user } = useAuth();
  const [puzzle] = useState(() => getPuzzle("logic", "hard"));
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date(), mid = new Date(now); mid.setHours(24,0,0,0);
      const d = mid-now;
      setTimeLeft(`${String(Math.floor(d/3600000)).padStart(2,"0")}:${String(Math.floor((d%3600000)/60000)).padStart(2,"0")}:${String(Math.floor((d%60000)/1000)).padStart(2,"0")}`);
    };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);

  const submit = () => {
    if (!selected) return;
    setRevealed(true);
    const correct = selected[0] === puzzle.answer;
    setScore({ correct, earned: correct ? 150 : 0 });
  };

  const today = new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});

  return (
    <div style={{fontFamily:"'JetBrains Mono',monospace",background:"#0a0a0f",minHeight:"100vh",paddingTop:56}}>
      <div style={{maxWidth:640,margin:"0 auto",padding:"32px 20px"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"5px 14px",borderRadius:99,border:"1px solid rgba(0,255,157,.2)",background:"rgba(0,255,157,.04)",marginBottom:14}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:"#00ff9d",animation:"pulse 2s infinite",display:"inline-block"}}/>
            <span style={{color:"#00ff9d",fontSize:10,fontWeight:900,letterSpacing:3}}>DAILY CHALLENGE</span>
          </div>
          <h1 style={{fontSize:28,fontWeight:900,color:"white",margin:0}}>{today}</h1>
          <p style={{color:"#555",fontSize:12,margin:"8px 0 16px"}}>One puzzle. One chance. Everyone plays the same.</p>
          <div style={{display:"inline-flex",alignItems:"center",gap:12,padding:"10px 24px",borderRadius:12,border:"1px solid rgba(255,255,255,.08)",background:"rgba(255,255,255,.02)"}}>
            <span style={{color:"#555",fontSize:10,letterSpacing:2}}>NEXT PUZZLE</span>
            <span style={{fontSize:20,fontWeight:900,color:"#00ff9d",fontVariantNumeric:"tabular-nums"}}>{timeLeft}</span>
          </div>
        </div>

        <div style={{borderRadius:20,border:"1px solid rgba(0,255,157,.2)",background:"rgba(0,255,157,.02)",overflow:"hidden"}}>
          <div style={{padding:"18px 24px",borderBottom:"1px solid rgba(255,255,255,.07)",background:"rgba(0,255,157,.03)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <span style={{fontSize:9,fontWeight:900,color:"#f87171",letterSpacing:2}}>HARD · 150 PTS MAX</span>
              <h3 style={{fontSize:18,fontWeight:900,color:"white",margin:"6px 0 0"}}>{puzzle.title}</h3>
            </div>
            <span style={{fontSize:36}}>🌟</span>
          </div>

          <div style={{padding:24}}>
            <p style={{color:"#ccc",fontSize:14,lineHeight:1.7,marginBottom:20}}>{puzzle.question}</p>

            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {puzzle.options.map((opt,i) => {
                const isCorr = revealed && opt[0]===puzzle.answer;
                const isWrong = revealed && selected===opt && opt[0]!==puzzle.answer;
                const isSel = selected===opt;
                return (
                  <button key={i} onClick={() => !revealed && setSelected(opt)} style={{textAlign:"left",padding:"14px 18px",borderRadius:12,border:`1.5px solid ${isCorr?"#4ade80":isWrong?"#f87171":isSel?"rgba(0,255,157,.5)":"rgba(255,255,255,.08)"}`,background:isCorr?"rgba(74,222,128,.1)":isWrong?"rgba(248,113,113,.1)":isSel?"rgba(0,255,157,.06)":"rgba(255,255,255,.02)",color:isCorr?"#4ade80":isWrong?"#f87171":isSel?"white":"#aaa",fontFamily:"inherit",fontSize:13,fontWeight:isSel||isCorr||isWrong?700:400,cursor:revealed?"default":"pointer",transition:"all .15s"}}>
                    {isCorr&&"✓ "}{isWrong&&"✗ "}{opt}
                  </button>
                );
              })}
            </div>

            {revealed && (
              <div style={{marginTop:18,padding:16,borderRadius:12,background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)"}}>
                <div style={{fontSize:9,fontWeight:900,color:"#555",letterSpacing:2,marginBottom:8}}>EXPLANATION</div>
                <p style={{color:"#bbb",fontSize:12,lineHeight:1.6,margin:0}}>{puzzle.explanation}</p>
              </div>
            )}

            {score && (
              <div style={{marginTop:14,padding:"16px 20px",borderRadius:12,border:`1px solid ${score.correct?"rgba(74,222,128,.25)":"rgba(248,113,113,.25)"}`,background:score.correct?"rgba(74,222,128,.06)":"rgba(248,113,113,.06)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{fontSize:18,fontWeight:900,color:score.correct?"#4ade80":"#f87171"}}>{score.correct?"🎉 Correct!":"❌ Wrong!"}</div>
                <div style={{fontSize:32,fontWeight:900,color:"#00ff9d"}}>+{score.earned}</div>
              </div>
            )}

            <div style={{display:"flex",gap:10,marginTop:20}}>
              {!revealed ? (
                <button onClick={submit} disabled={!selected} style={{flex:1,padding:"14px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:selected?"pointer":"not-allowed",opacity:selected?1:.4,letterSpacing:1}}>
                  LOCK IN ANSWER →
                </button>
              ) : (
                <>
                  <button onClick={() => setPage("leaderboard")} style={{flex:1,padding:"14px",background:"#00ff9d",color:"black",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:"pointer"}}>
                    🏆 LEADERBOARD
                  </button>
                  <button onClick={() => setShowShare(true)} style={{padding:"14px 20px",background:"rgba(0,119,181,.15)",color:"#38bdf8",border:"1px solid rgba(0,119,181,.35)",borderRadius:12,fontFamily:"inherit",fontSize:12,fontWeight:900,cursor:"pointer"}}>
                    🔗 SHARE
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {showShare && score && (
        <ShareMod puzzle={puzzle} score={score} user={user} isDaily onClose={() => setShowShare(false)} />
      )}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );
}

// ── Leaderboard Page ──────────────────────────────────────────────────────
function Board({ setPage }) {
  const { user } = useAuth();
  const [filter, setFilter] = useState("alltime");

  return (
    <div style={{fontFamily:"'JetBrains Mono',monospace",background:"#0a0a0f",minHeight:"100vh",paddingTop:56}}>
      <div style={{maxWidth:600,margin:"0 auto",padding:"32px 20px"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <h1 style={{fontSize:32,fontWeight:900,color:"white",margin:0}}>🏆 Leaderboard</h1>
          <p style={{color:"#555",fontSize:12,margin:"8px 0 16px"}}>Top minds on PuzzlAI</p>
          <div style={{display:"flex",gap:8,justifyContent:"center"}}>
            {[["alltime","All Time"],["weekly","This Week"],["daily","Today"]].map(([id,lbl]) => (
              <button key={id} onClick={() => setFilter(id)} style={{padding:"7px 16px",borderRadius:8,border:`1px solid ${filter===id?"rgba(0,255,157,.3)":"rgba(255,255,255,.08)"}`,background:filter===id?"rgba(0,255,157,.08)":"transparent",color:filter===id?"#00ff9d":"#555",fontFamily:"inherit",fontSize:10,fontWeight:900,cursor:"pointer",letterSpacing:1,transition:"all .2s"}}>
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Podium */}
        <div style={{display:"flex",alignItems:"flex-end",justifyContent:"center",gap:16,marginBottom:28}}>
          {[1,0,2].map(idx => {
            const r = LEADERBOARD[idx];
            const heights = [56,80,44];
            const sizes = [52,64,52];
            const colors = ["#9ca3af","#00ff9d","#d97706"];
            const h = heights[idx===0?1:idx===1?0:2];
            const sz = sizes[idx===0?1:idx===1?0:2];
            const clr = colors[idx===0?1:idx===1?0:2];
            return (
              <div key={idx} style={{textAlign:"center"}}>
                <div style={{width:sz,height:sz,borderRadius:"50%",background:`linear-gradient(135deg,${clr},${clr}88)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:sz*.35,fontWeight:900,color:"black",margin:"0 auto 6px",boxShadow:idx===0?`0 0 20px ${clr}40`:undefined}}>
                  {r.name[0]}
                </div>
                <div style={{fontSize:11,fontWeight:700,color:"white"}}>{r.name}</div>
                <div style={{fontSize:10,color:clr,fontWeight:900}}>{r.score.toLocaleString()}</div>
                <div style={{marginTop:6,height:h,width:sz+12,background:`linear-gradient(to top,${clr}30,${clr}15)`,borderRadius:"8px 8px 0 0",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>
                  {["🥈","🥇","🥉"][idx===0?1:idx===1?0:2]}
                </div>
              </div>
            );
          })}
        </div>

        {/* List */}
        <div style={{borderRadius:20,border:"1px solid rgba(255,255,255,.07)",background:"rgba(255,255,255,.015)",overflow:"hidden"}}>
          <div style={{padding:"12px 20px",borderBottom:"1px solid rgba(255,255,255,.06)",display:"grid",gridTemplateColumns:"32px 1fr 80px 64px",fontSize:9,fontWeight:900,color:"#444",letterSpacing:2}}>
            <span>#</span><span>PLAYER</span><span style={{textAlign:"right"}}>SCORE</span><span style={{textAlign:"right"}}>STREAK</span>
          </div>
          {LEADERBOARD.map((row,i) => {
            const isMe = user && row.name === user.name;
            return (
              <div key={i} style={{padding:"14px 20px",display:"grid",gridTemplateColumns:"32px 1fr 80px 64px",alignItems:"center",borderBottom:"1px solid rgba(255,255,255,.04)",background:isMe?"rgba(0,255,157,.04)":"transparent",transition:"background .15s"}}>
                <span style={{fontSize:12,fontWeight:900,color:i<3?"#00ff9d":"#555"}}>
                  {i===0?"🥇":i===1?"🥈":i===2?"🥉":row.rank}
                </span>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:isMe?"linear-gradient(135deg,#00ff9d,#00cc7a)":"rgba(255,255,255,.08)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,color:isMe?"black":"white"}}>
                    {row.name[0]}
                  </div>
                  <span style={{fontSize:12,fontWeight:isMe?700:400,color:isMe?"#00ff9d":"#ccc"}}>
                    {row.name}{isMe&&<span style={{fontSize:9,color:"#555"}}> (you)</span>}
                  </span>
                </div>
                <div style={{textAlign:"right",fontSize:13,fontWeight:900,color:"#00ff9d"}}>{row.score.toLocaleString()}</div>
                <div style={{textAlign:"right",fontSize:11,color:row.streak>0?"#fb923c":"#444"}}>
                  {row.streak>0?`🔥${row.streak}d`:"—"}
                </div>
              </div>
            );
          })}
        </div>

        {!user && (
          <div style={{marginTop:20,textAlign:"center",padding:20,borderRadius:16,border:"1px solid rgba(255,255,255,.07)",background:"rgba(255,255,255,.01)"}}>
            <p style={{color:"#555",fontSize:12,marginBottom:14}}>Sign in to appear on the leaderboard</p>
            <button onClick={() => setPage("login")} style={{padding:"10px 24px",background:"#00ff9d",color:"black",border:"none",borderRadius:10,fontFamily:"inherit",fontSize:11,fontWeight:900,cursor:"pointer",letterSpacing:1}}>
              JOIN NOW →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Share Modal ───────────────────────────────────────────────────────────
function ShareMod({ puzzle, score, user, isDaily, onClose }) {
  const [copied, setCopied] = useState(false);
  const name = user?.name || "A PuzzlAI player";
  const text = `${score.correct?"🎉":"🤔"} I just solved a ${puzzle.difficulty||"hard"} AI puzzle on PuzzlAI${isDaily?" (Daily Challenge)":""}!

🧩 "${puzzle.title}"
${score.correct?`✅ Correct! +${score.earned} points`:`❌ Missed it — I'll get the next one!`}
${score.timeSec?`⏱️ Solved in ${score.timeSec}s`:""}

Think you can beat me? 👇
🔗 Try PuzzlAI: https://puzzlai.app

#PuzzlAI #BrainTraining #DailyPuzzle`;

  const url = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent("https://puzzlai.app")}&summary=${encodeURIComponent(text)}`;

  return (
    <div style={{position:"fixed",inset:0,zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:20,background:"rgba(0,0,0,.75)",backdropFilter:"blur(8px)"}} onClick={onClose}>
      <div style={{width:"100%",maxWidth:420,borderRadius:20,border:"1px solid rgba(255,255,255,.1)",background:"#0f0f18",padding:24,fontFamily:"'JetBrains Mono',monospace"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:900,color:"white"}}>Share Your Result</h3>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#555",fontSize:18,cursor:"pointer"}}>✕</button>
        </div>

        {/* Preview */}
        <div style={{borderRadius:12,border:"1px solid rgba(0,119,181,.25)",background:"rgba(0,119,181,.06)",padding:16,marginBottom:18}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#00ff9d,#0066ff)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,color:"black"}}>
              {name[0]}
            </div>
            <div>
              <div style={{fontSize:12,fontWeight:700,color:"white"}}>{name}</div>
              <div style={{fontSize:10,color:"#555"}}>via PuzzlAI</div>
            </div>
          </div>
          <pre style={{fontSize:11,color:"#bbb",whiteSpace:"pre-wrap",fontFamily:"sans-serif",lineHeight:1.6,margin:0}}>{text}</pre>
        </div>

        <div style={{display:"flex",gap:10}}>
          <a href={url} target="_blank" rel="noopener noreferrer" style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"12px",background:"#0077b5",color:"white",borderRadius:12,fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:900,textDecoration:"none",letterSpacing:1}}>
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            POST TO LINKEDIN
          </a>
          <button onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),2000); }} style={{padding:"12px 16px",borderRadius:12,border:`1px solid ${copied?"rgba(74,222,128,.4)":"rgba(255,255,255,.1)"}`,background:copied?"rgba(74,222,128,.08)":"rgba(255,255,255,.04)",color:copied?"#4ade80":"#aaa",fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:900,cursor:"pointer",transition:"all .2s"}}>
            {copied?"✓ COPIED":"📋 COPY"}
          </button>
        </div>
        <p style={{fontSize:10,color:"#444",textAlign:"center",marginTop:12}}>LinkedIn will open in a new tab. Paste the copied text for best results.</p>
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  return (
    <AuthProvider>
      <div style={{fontFamily:"'JetBrains Mono',monospace"}}>
        {page !== "landing" && page !== "login" && <NavBar page={page} setPage={setPage} />}
        {page === "landing"     && <Landing setPage={setPage} />}
        {page === "login"       && <Login setPage={setPage} />}
        {page === "game"        && <GamePg setPage={setPage} />}
        {page === "daily"       && <Daily setPage={setPage} />}
        {page === "leaderboard" && <Board setPage={setPage} />}
      </div>
    </AuthProvider>
  );
}
