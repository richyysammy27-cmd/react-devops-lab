import { useState } from "react";
import AdminDashboard from "./components/AdminDashboard";
import AdminLoginModal from "./components/AdminLoginModal";
import KaleidoscopeCanvas from "./components/KaleidoscopeCanvas";
import VisitorCheckIn from "./components/VisitorCheckIn";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "https://devops-starter-lab.onrender.com";
const APP_NAME = import.meta.env.VITE_APP_NAME || "React Docker Lab";
const TOKEN_STORAGE_KEY = "lab_admin_token";

export default function App() {
  const [visitor, setVisitor] = useState(null);
  const [stage, setStage] = useState("banner");
  const [replayKey, setReplayKey] = useState(0);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminToken, setAdminToken] = useState(
    () => sessionStorage.getItem(TOKEN_STORAGE_KEY) || ""
  );
  const [viewAdminDash, setViewAdminDash] = useState(false);

  const handleAdminAuthSuccess = (token) => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    setAdminToken(token);
    setShowAdminLogin(false);
    setViewAdminDash(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setAdminToken("");
    setViewAdminDash(false);
  };

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
  };

  const isAdminUnlocked = Boolean(adminToken) && viewAdminDash;
  const canvasIntensity = stage === "revealing" ? 0.25 : visitor ? 0.45 : 0.68;

  return (
    <main className="app-root">
      {!isAdminUnlocked && <KaleidoscopeCanvas intensity={canvasIntensity} />}

      {isAdminUnlocked ? (
        <AdminDashboard
          apiUrl={API_URL}
          appName={APP_NAME}
          onLogout={handleLogout}
          onBackToVisitor={() => setViewAdminDash(false)}
        />
      ) : (
        <VisitorCheckIn
          apiUrl={API_URL}
          visitor={visitor}
          onVisitorConfirmed={setVisitor}
          onStageChange={setStage}
          onOpenAdminLogin={() => {
            if (adminToken) {
              setViewAdminDash(true);
            } else {
              setShowAdminLogin(true);
            }
          }}
          replayKey={replayKey}
          onReplay={handleReplay}
        />
      )}

      {showAdminLogin && (
        <AdminLoginModal
          apiUrl={API_URL}
          onSuccess={handleAdminAuthSuccess}
          onClose={() => setShowAdminLogin(false)}
        />
      )}
    </main>
  );
}
