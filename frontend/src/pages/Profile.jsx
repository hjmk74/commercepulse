import { useApp } from "../context/AppContext";
import {
  UserRound,
  Mail,
  Store,
  Languages,
  Moon,
  Sun,
  ShieldCheck,
} from "lucide-react";

export default function Profile() {
  const { user, stores, storeId, language, setLanguage, dark, setDark, t } =
    useApp();

  const selectedStore = stores.find(
    (store) => String(store.id) === String(storeId),
  );

  const initials = (user?.name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const cardClass =
    "min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm sm:p-6";
  const iconClass =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent-strong)]";
  const detailClass =
    "flex min-w-0 flex-col gap-1 border-b border-[var(--line)] py-3 last:border-b-0";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 text-[10px] font-bold tracking-[0.16em] text-[var(--accent-strong)]">
            {t("ACCOUNT & PREFERENCES")}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            {t("My profile")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            {t(
              "View your account details and manage your workspace preferences.",
            )}
          </p>
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--accent-strong)] shadow-sm">
          <UserRound size={22} />
        </div>
      </header>

      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#c6e96a] text-xl font-extrabold text-[#26351e] shadow-sm">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-bold tracking-[0.15em] text-[var(--muted)]">
            {t("COMMERCEPULSE ACCOUNT")}
          </span>
          <h2 className="mt-1 truncate text-xl font-bold text-[var(--text)]">
            {user?.name || t("Guest account")}
          </h2>
          <p className="mt-1 flex min-w-0 items-center gap-2 text-sm text-[var(--muted)]">
            <Mail size={15} className="shrink-0" />
            <span className="truncate">{user?.email || "—"}</span>
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <i className="h-1.5 w-1.5 rounded-full bg-current" />
            {t("Active account")}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <section className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconClass}>
              <UserRound size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-[var(--text)]">
                {t("Account information")}
              </h2>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                {t(
                  "These details are managed by the project owner and are view-only.",
                )}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[var(--line)]">
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Full name")}
              </span>
              <b className="break-words text-sm font-semibold text-[var(--text)]">
                {user?.name || "—"}
              </b>
            </div>
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Email address")}
              </span>
              <b className="break-all text-sm font-semibold text-[var(--text)]">
                {user?.email || "—"}
              </b>
            </div>
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Password")}
              </span>
              <b className="text-sm font-semibold tracking-widest text-[var(--text)]">
                ••••••••••••
              </b>
            </div>
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Account ID")}
              </span>
              <b className="text-sm font-semibold text-[var(--text)]">
                #{user?.id ?? "—"}
              </b>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-3 text-xs leading-5 text-[var(--muted)]">
            <ShieldCheck
              size={17}
              className="mt-0.5 shrink-0 text-[var(--accent-strong)]"
            />
            <span>
              {t(
                "Name, email and password cannot be changed from this guest account.",
              )}
            </span>
          </div>
        </section>

        <section className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconClass}>
              <Store size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-[var(--text)]">
                {t("Workspace information")}
              </h2>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                {t("Your current store workspace.")}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[var(--line)]">
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Current store")}
              </span>
              <b className="text-sm font-semibold text-[var(--text)]">
                {selectedStore?.name || "—"}
              </b>
            </div>
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Currency")}
              </span>
              <b className="text-sm font-semibold text-[var(--text)]">
                {selectedStore?.currency || "—"}
              </b>
            </div>
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Timezone")}
              </span>
              <b className="text-sm font-semibold text-[var(--text)]">
                {selectedStore?.timezone || "—"}
              </b>
            </div>
            <div className={detailClass}>
              <span className="text-xs text-[var(--muted)]">
                {t("Account status")}
              </span>
              <b className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                <i className="h-1.5 w-1.5 rounded-full bg-current" />
                {t("Active")}
              </b>
            </div>
          </div>
        </section>

        <section className={`${cardClass} xl:col-span-2`}>
          <div className="mb-5 flex items-center gap-3">
            <div className={iconClass}>
              <Languages size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-[var(--text)]">
                {t("Preferences")}
              </h2>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                {t("Personalize the language and appearance of CommercePulse.")}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[var(--line)]">
            <div className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <b className="block text-sm font-semibold text-[var(--text)]">
                  {t("Language")}
                </b>
                <small className="mt-1 block text-xs text-[var(--muted)]">
                  {t("Choose your interface language.")}
                </small>
              </div>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label={t("Language")}
                className="h-10 min-w-36 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
              >
                <option value="en">{t("English")}</option>
                <option value="ar">العربية</option>
              </select>
            </div>

            <div className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <b className="block text-sm font-semibold text-[var(--text)]">
                  {t("Appearance")}
                </b>
                <small className="mt-1 block text-xs text-[var(--muted)]">
                  {t("Switch between light and dark mode.")}
                </small>
              </div>
              <button
                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] shadow-sm transition hover:border-[var(--accent)] hover:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:self-auto"
                type="button"
                onClick={() => setDark(!dark)}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
                {dark ? t("Light mode") : t("Dark mode")}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
