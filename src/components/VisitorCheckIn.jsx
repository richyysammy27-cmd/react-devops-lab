import { useEffect, useState } from "react";
import "./VisitorCheckIn.css";

export default function VisitorCheckIn({
  apiUrl,
  visitor,
  onVisitorConfirmed,
  onOpenAdminLogin,
  onStageChange,
  replayKey,
  onReplay,
}) {
  const [stage, setStage] = useState(visitor ? "confirmed" : "banner");
  const [nameInput, setNameInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  useEffect(() => {
    if (replayKey > 0 && visitor) {
      setStage("revealing");
      const timer = setTimeout(() => {
        setStage("confirmed");
      }, 2400);
      return () => clearTimeout(timer);
    }
  }, [replayKey, visitor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setErrorMsg("Please enter your name to enter.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const postRes = await fetch(`${apiUrl}/visitors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleaned }),
      });
      const postData = await postRes.json();

      if (!postRes.ok) {
        throw new Error(postData.error || "Could not save check-in.");
      }

      const getRes = await fetch(`${apiUrl}/visitors`);
      const getData = await getRes.json();
      if (!getRes.ok) {
        throw new Error(getData.error || "Could not fetch check-in record.");
      }

      const confirmedEntry =
        postData.visitor ||
        (Array.isArray(getData.visitors) && getData.visitors[getData.visitors.length - 1]) || {
          name: cleaned,
          checked_in_at: new Date().toISOString(),
        };

      onVisitorConfirmed(confirmedEntry);
      setStage("revealing");

      setTimeout(() => {
        setStage("confirmed");
      }, 2400);
    } catch (err) {
      setErrorMsg(err.message || "Network error talking to backend.");
    } finally {
      setSubmitting(false);
    }
  };

  if (stage === "banner") {
    return (
      <div className="visitor-stage">
        <div className="square-banner" role="dialog" aria-label="Lab check-in">
          <p className="banner-kicker">LAB ACCESS</p>
          <h1 className="banner-title">Welcome to our Lab</h1>
          <p className="banner-subtitle">Please input your name</p>

          <form className="banner-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="banner-input"
              placeholder="Your name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={60}
              autoComplete="name"
              disabled={submitting}
            />
            <button type="submit" className="banner-btn" disabled={submitting}>
              {submitting ? "Checking in..." : "Continue"}
            </button>
          </form>

          {errorMsg && <p className="banner-error">{errorMsg}</p>}
        </div>

        <button
          type="button"
          className="subtle-admin-trigger corner-trigger"
          onClick={onOpenAdminLogin}
        >
          Admin
        </button>
      </div>
    );
  }

  if (stage === "revealing" && visitor) {
    return (
      <div className="visitor-stage reveal-stage">
        <div className="reveal-scrim">
          <p className="reveal-eyebrow">WELCOME TO THE LAB</p>
          <div className="animated-name" aria-live="polite">
            {visitor.name}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="visitor-stage dark-confirmed-backdrop">
      <div className="confirmed-card">
        <div className="confirmed-badge">CHECK-IN CONFIRMED</div>
        <h2 className="confirmed-name">{visitor?.name || "Visitor"}</h2>
        <p className="confirmed-copy">
          Your entry has been logged. Welcome in.
        </p>

        <div className="confirmed-actions">
          <button
            type="button"
            className="subtle-action-btn"
            onClick={onReplay}
          >
            Replay Animation
          </button>
        </div>
      </div>

      <button
        type="button"
        className="subtle-admin-trigger corner-trigger"
        onClick={onOpenAdminLogin}
      >
        Admin
      </button>
    </div>
  );
}
