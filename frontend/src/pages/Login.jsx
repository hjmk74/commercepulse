import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChartNoAxesCombined,
  Eye,
  EyeOff,
  ArrowRight,
  LockKeyhole,
  Moon,
  Sun,
} from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Login() {
  const [email, setEmail] = useState("demo@commercepulse.dev");
  const [password, setPassword] = useState("PulseDemo2026!");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { login, dark, setDark, language, setLanguage, t } = useApp();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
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

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#f6f8f7] text-slate-900 dark:bg-[#101714] dark:text-slate-100">
      {/* Brand / visual panel */}
      <section className="relative hidden w-[52%] flex-col overflow-hidden bg-[#10251f] px-12 py-10 text-white lg:flex xl:px-16">
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-[58px] w-[58px] min-w-[58px] items-center justify-center rounded-[17px] bg-[#b8f36b] text-[#10251f]">
            <ChartNoAxesCombined size={30} strokeWidth={2.2} />
          </div>
          <b className="text-[27px] tracking-[-1px]">
            commerce<span className="text-[#b8f36b]">pulse</span>
          </b>
        </div>

        <div className="relative z-10 mt-20 max-w-[560px]">
          <div className="mb-5 text-[11px] font-semibold tracking-[2px] text-[#b8f36b]">
            {t("THE COMMERCE INTELLIGENCE PLATFORM")}
          </div>
          <h1 className="text-5xl font-semibold leading-[1.12] tracking-[-2px] xl:text-[58px]">
            {t("See the signal.")}
            <br />
            <em className="font-medium text-[#b8f36b]">
              {t("Shape what’s next.")}
            </em>
          </h1>
          <p className="mt-6 max-w-[460px] text-base leading-7 text-white/65">
            {t(
              "Bring every order, product and customer into focus. Make your next move with confidence.",
            )}
          </p>
        </div>

        <div className="relative z-10 mt-14 max-w-[510px] rounded-[22px] border border-white/10 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-sm">
          <div className="flex items-center justify-between text-[10px] font-semibold tracking-[1.5px] text-white/60">
            <span>{t("REVENUE PERFORMANCE")}</span>
            <span className="flex items-center gap-2 text-[#b8f36b]">
              <span className="h-2 w-2 rounded-full bg-[#b8f36b]" />
              {t("LIVE")}
            </span>
          </div>
          <div className="mt-5 text-[34px] font-semibold tracking-[-1.5px]">
            $48,290{" "}
            <span className="ml-2 text-sm font-semibold text-[#b8f36b]">
              +18.6%
            </span>
          </div>
          <div className="mt-5 flex h-[90px] items-end gap-[5px]">
            {[
              30, 45, 38, 62, 48, 75, 58, 90, 66, 80, 100, 74, 88, 65, 94, 76,
              100, 83, 91, 68, 86, 100, 72, 94,
            ].map((h, i) => (
              <i
                key={i}
                style={{ height: `${h}%` }}
                className="min-w-0 flex-1 rounded-t-[3px] bg-[#a9e85f]/80"
              />
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[10px] tracking-wider text-white/40">
            <span>{t("MON")}</span>
            <span>{t("WED")}</span>
            <span>{t("FRI")}</span>
            <span>{t("SUN")}</span>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-32 top-24 h-[430px] w-[430px] rounded-full border border-[#b8f36b]/10" />
        <div className="pointer-events-none absolute -right-20 top-36 h-[300px] w-[300px] rounded-full border border-[#b8f36b]/10" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-[#b8f36b]/[0.04] blur-3xl" />
      </section>

      {/* Sign-in panel */}
      <section className="relative flex min-h-screen w-full flex-col items-center justify-center px-6 py-20 sm:px-10 lg:w-[48%]">
        <div
          className="absolute right-6 top-6 flex items-center gap-3 sm:right-10 sm:top-8"
          dir="ltr"
        >
          <button
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#9bcf58] hover:text-[#5d8c2d] dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            type="button"
            onClick={() => setDark(!dark)}
            aria-label={
              dark ? t("Switch to light mode") : t("Switch to dark mode")
            }
            title={dark ? t("Light mode") : t("Dark mode")}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <select
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#9bcf58] dark:border-white/10 dark:bg-[#18231e] dark:text-slate-200"
            aria-label={t("Language")}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="en">{t("English")}</option>
            <option value="ar">العربية</option>
          </select>
        </div>

        <form onSubmit={submit} className="w-full max-w-[430px]">
          <div className="mb-3 text-[11px] font-bold tracking-[2px] text-[#719b3d] dark:text-[#b8e879]">
            {t("WELCOME BACK")}
          </div>
          <h2 className="text-[30px] font-semibold tracking-[-1px] text-slate-900 dark:text-white sm:text-[34px]">
            {t("Sign in to your store")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {t("Your business, at a glance. Pick up where you left off.")}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <label className="mb-2 mt-8 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t("Email address")}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@company.com"
            className="h-[50px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#8fbd4e] focus:ring-4 focus:ring-[#8fbd4e]/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
          />

          <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t("Password")}
          </label>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-[50px] w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm text-slate-900 outline-none transition focus:border-[#8fbd4e] focus:ring-4 focus:ring-[#8fbd4e]/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? t("Hide password") : t("Show password")}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-7 flex h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-[#a9df61] px-5 text-sm font-bold text-[#17251a] shadow-[0_8px_24px_rgba(169,223,97,0.18)] transition hover:-translate-y-0.5 hover:bg-[#b8ed70] hover:shadow-[0_12px_28px_rgba(169,223,97,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? t("Signing in...") : t("Sign in")}
            <ArrowRight className="directional-arrow" size={17} />
          </button>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-xs leading-5 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
            <LockKeyhole size={15} className="mt-0.5 shrink-0 text-[#83ad46]" />
            <span>
              {t("Demo access is pre-filled. Explore with sample store data.")}
            </span>
          </div>
          <div className="mt-6 text-center text-xs leading-5 text-slate-400 dark:text-slate-500">
            {t(
              "Access is invitation-only. Contact the project owner to request a guest account.",
            )}
          </div>
        </form>

        <div className="absolute bottom-6 text-center text-[11px] text-slate-400 dark:text-slate-500">
          © 2026 CommercePulse · {t("Built for better decisions")}
        </div>
      </section>
    </div>
  );
}
