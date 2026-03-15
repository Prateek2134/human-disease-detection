import { useState, useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import GamePage from "./pages/GamePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import LoginPage from "./pages/LoginPage";
import DailyChallengePage from "./pages/DailyChallengePage";
import NavBar from "./components/NavBar";
import { AuthProvider } from "./hooks/useAuth";

export default function App() {
  const [page, setPage] = useState("landing");
  const [currentPuzzle, setCurrentPuzzle] = useState(null);

  const navigate = (p, data = null) => {
    setPage(p);
    if (data) setCurrentPuzzle(data);
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0a0a0f] text-white font-mono">
        {page !== "landing" && page !== "login" && (
          <NavBar currentPage={page} navigate={navigate} />
        )}
        {page === "landing"   && <LandingPage navigate={navigate} />}
        {page === "login"     && <LoginPage navigate={navigate} />}
        {page === "game"      && <GamePage puzzle={currentPuzzle} navigate={navigate} />}
        {page === "daily"     && <DailyChallengePage navigate={navigate} />}
        {page === "leaderboard" && <LeaderboardPage navigate={navigate} />}
      </div>
    </AuthProvider>
  );
}
