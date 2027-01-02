import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChartNoAxesCombined, Eye, EyeOff, ArrowRight, LockKeyhole, Moon, Sun } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Login() {
  const [email, setEmail] = useState("demo@commercepulse.dev"),
    [password, setPassword] = useState("PulseDemo2026!"),
    [show, setShow] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [showDemoNotice, setShowDemoNotice] = useState(false),
    [demoConfirmed, setDemoConfirmed] = useState(false);

  const { login, dark, setDark, language, setLanguage, t } = useApp();
  const nav = useNavigate();

  const performLogin = async () => {
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      nav("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === "demo@commercepulse.dev" && !demoConfirmed) {
      setShowDemoNotice(true);
      return;
    }
    performLogin();
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        {/* Brand Logo */}
        <div
          className="auth-brand"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            className="brand-mark"
            style={{
              width: "58px",
              height: "58px",
              minWidth: "58px",
              borderRadius: "17px",
            }}
          >
            <ChartNoAxesCombined size={30} strokeWidth={2.2} />
          </div>

          <b style={{ fontSize: "27px", letterSpacing: "-1px" }}>
            commerce<span>pulse</span>
          </b>
        </div>

        <div className="auth-art-copy">
          <div className="eyebrow light">{t("THE COMMERCE INTELLIGENCE PLATFORM")}</div>

          <h1>
            {t("See the signal.")}
            <br />
            <em>{t("Shape what’s next.")}</em>
          </h1>

          <p>
            {t(
              "Bring every order, product and customer into focus. Make your next move with confidence.",
            )}
          </p>
        </div>

        <div className="auth-art-card">
          <div className="art-card-head">
            <span>{t("REVENUE PERFORMANCE")}</span>
            <span className="live-dot">● {t("LIVE")}</span>
          </div>

          <div className="art-revenue">
            $48,290 <span>+18.6%</span>
          </div>

          <div className="art-bars">
            {[
              30, 45, 38, 62, 48, 75, 58, 90, 66, 80, 100, 74, 88, 65, 94, 76, 100, 83, 91, 68, 86,
              100, 72, 94,
            ].map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </div>

          <div className="art-card-foot">
            <span>{t("MON")}</span>
            <span>{t("WED")}</span>
            <span>{t("FRI")}</span>
            <span>{t("SUN")}</span>
          </div>
        </div>

        <div className="auth-orbit orbit-one" />
        <div className="auth-orbit orbit-two" />
      </div>

      <div className="auth-form-wrap">
        <div className="auth-controls" dir="ltr">
          <button
            className="auth-theme-toggle"
            type="button"
            onClick={() => setDark(!dark)}
            aria-label={dark ? t("Switch to light mode") : t("Switch to dark mode")}
            title={dark ? t("Light mode") : t("Dark mode")}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <select
            className="auth-language-select"
            aria-label={t("Language")}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="en">{t("English")}</option>
            <option value="ar">العربية</option>
          </select>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <div className="eyebrow">{t("WELCOME BACK")}</div>

          <h2>{t("Sign in to your store")}</h2>

          <p className="auth-sub">{t("Your business, at a glance. Pick up where you left off.")}</p>

          {error && <div className="alert-error">{error}</div>}

          <label>{t("Email address")}</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@company.com"
          />

          <label>{t("Password")}</label>

          <div className="password-field">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="button" onClick={() => setShow(!show)}>
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button className="primary-btn full" disabled={busy}>
            {busy ? t("Signing in...") : t("Sign in")}
            <ArrowRight className="directional-arrow" size={17} />
          </button>

          <div className="demo-note">
            <LockKeyhole size={15} />
            <span>{t("Demo access is pre-filled. Explore with sample store data.")}</span>
          </div>

          <div className="auth-switch">
            {t("Access is invitation-only. Contact the project owner to request a guest account.")}
          </div>
        </form>

        <div className="auth-copyright">
          © 2026 CommercePulse · {t("Built for better decisions")}
        </div>
        {showDemoNotice && (
          <div className="demo-notice-backdrop" role="presentation">
            <section
              className="demo-notice-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-notice-title"
            >
              <div className="demo-notice-icon">
                <LockKeyhole size={22} />
              </div>
              <div className="eyebrow">COMMERCEPULSE DEMO</div>
              <h2 id="demo-notice-title">Demo Account — Read Only</h2>
              <p>
                You are accessing a read-only demo account. You can explore the platform and view
                its features, but creating, editing, deleting, changing order statuses, and
                importing data are disabled.
              </p>
              <p>Need a full-access account? Contact me:</p>
              <div className="demo-contact-links">
                <a href="mailto:hudajasim74mk@gmail.com">hudajasim74mk@gmail.com</a>
                <a
                  href="https://www.linkedin.com/in/huda-jasim-5b399a3a7/"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn profile
                </a>
              </div>
              <div className="product-modal-actions">
                <button
                  className="secondary-btn"
                  type="button"
                  onClick={() => setShowDemoNotice(false)}
                >
                  Cancel
                </button>
                <button
                  className="primary-btn"
                  type="button"
                  onClick={() => {
                    setDemoConfirmed(true);
                    setShowDemoNotice(false);
                    performLogin();
                  }}
                >
                  Continue to demo
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
