import { useCallback, useEffect, useState } from "react";
import "./AdminDashboard.css";

export default function AdminDashboard({ apiUrl, appName, onLogout, onBackToVisitor }) {
  const [statusInfo, setStatusInfo] = useState(null);
  const [bannerState, setBannerState] = useState("CHECKING");
  const [visitors, setVisitors] = useState([]);
  const [echoInput, setEchoInput] = useState("");
  const [echoResponse, setEchoResponse] = useState(null);

  const loadAdminData = useCallback(async () => {
    setBannerState("CHECKING");
    try {
      const [statusRes, visitorsRes] = await Promise.all([
        fetch(`${apiUrl}/status`),
        fetch(`${apiUrl}/visitors`),
      ]);
      if (!statusRes.ok) throw new Error("Status check failed");
      const statusData = await statusRes.json();
      setStatusInfo(statusData);
      setBannerState("ONLINE");

      if (visitorsRes.ok) {
        const visitorsData = await visitorsRes.json();
        setVisitors(Array.isArray(visitorsData.visitors) ? visitorsData.visitors : []);
      }
    } catch {
      setBannerState("OFFLINE");
    }
  }, [apiUrl]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleEcho = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${apiUrl}/echo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: echoInput }),
      });
      const data = await res.json();
      setEchoResponse(data);
    } catch (err) {
      setEchoResponse({ error: err.message });
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="admin-kicker">ADMIN CONSOLE</p>
          <h1>{appName}</h1>
        </div>
        <div className="admin-header-actions">
          <button type="button" onClick={loadAdminData} className="dash-btn">
            Refresh
          </button>
          <button type="button" onClick={onBackToVisitor} className="dash-btn">
            Visitor View
          </button>
          <button type="button" onClick={onLogout} className="dash-btn danger">
            Logout
          </button>
        </div>
      </header>

      <div className={`status-banner status-${bannerState.toLowerCase()}`}>
        <strong>API STATUS: {bannerState}</strong>
        {statusInfo && (
          <span>
            Env: {statusInfo.environment} · v{statusInfo.api_version} · Host: {statusInfo.host}
          </span>
        )}
      </div>

      <section className="admin-panel">
        <h2>Visitors Log (JSON)</h2>
        <pre className="json-block">{JSON.stringify(visitors, null, 2)}</pre>
      </section>

      <section className="admin-panel">
        <h2>Quick Echo Test</h2>
        <form onSubmit={handleEcho} className="echo-row">
          <input
            type="text"
            className="echo-input"
            placeholder="Send test payload to /echo"
            value={echoInput}
            onChange={(e) => setEchoInput(e.target.value)}
          />
          <button type="submit" className="dash-btn primary">
            POST /echo
          </button>
        </form>
        {echoResponse && <pre className="json-block">{JSON.stringify(echoResponse, null, 2)}</pre>}
      </section>
    </div>
  );
}
