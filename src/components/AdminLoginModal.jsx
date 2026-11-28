import { useState } from "react";
import "./AdminModal.css";

export default function AdminLoginModal({ apiUrl, onSuccess, onClose }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password) {
      setError("Enter admin password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${apiUrl}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.error || "Authentication failed.");
      }
      onSuccess(data.token);
    } catch (err) {
      setError(err.message || "Unable to reach auth endpoint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label="Admin Login">
      <div className="admin-modal-card">
        <div className="admin-modal-top">
          <h3>Admin Sign In</h3>
          <button type="button" className="close-x" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleLogin} className="admin-login-form">
          <input
            type="password"
            className="admin-password-input"
            placeholder="Admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
          />
          <button type="submit" className="admin-submit-btn" disabled={loading}>
            {loading ? "Verifying..." : "Unlock Dashboard"}
          </button>
        </form>

        {error && <p className="admin-error-text">{error}</p>}
      </div>
    </div>
  );
}
