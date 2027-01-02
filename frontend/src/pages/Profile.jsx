import { useApp } from "../context/AppContext";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Store,
  Languages,
  Moon,
  Sun,
  ShieldCheck,
} from "lucide-react";
import { SectionTitle } from "../components/Ui";

export default function Profile() {
  const { user, stores, storeId, language, setLanguage, dark, setDark, t } = useApp();
  const selectedStore = stores.find((store) => String(store.id) === String(storeId));
  const initials = (user?.name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <div className="eyebrow">{t("ACCOUNT & PREFERENCES")}</div>
          <h1>{t("My profile")}</h1>
          <p>{t("View your account details and manage your workspace preferences.")}</p>
        </div>
        <div className="profile-heading-icon">
          <UserRound size={22} />
        </div>
      </div>
      <section className="profile-hero">
        <div className="profile-avatar">{initials}</div>
        <div className="profile-identity">
          <span className="profile-kicker">{t("COMMERCEPULSE ACCOUNT")}</span>
          <h2>{user?.name || t("Guest account")}</h2>
          <p>
            <Mail size={15} />
            {user?.email || "—"}
          </p>
          <div className="profile-status">
            <i />
            {t("Active account")}
          </div>
        </div>
      </section>
      <div className="profile-grid">
        <section className="panel profile-card">
          <div className="profile-card-title">
            <div className="profile-card-icon">
              <UserRound size={18} />
            </div>
            <div>
              <h2>{t("Account information")}</h2>
              <p>{t("These details are managed by the project owner and are view-only.")}</p>
            </div>
          </div>
          <div className="profile-details">
            <div>
              <span>{t("Full name")}</span>
              <b>{user?.name || "—"}</b>
            </div>
            <div>
              <span>{t("Email address")}</span>
              <b>{user?.email || "—"}</b>
            </div>
            <div>
              <span>{t("Password")}</span>
              <b className="masked-password">••••••••••••</b>
            </div>
            <div>
              <span>{t("Account ID")}</span>
              <b>#{user?.id ?? "—"}</b>
            </div>
          </div>
          <div className="profile-readonly-note">
            <ShieldCheck size={17} />
            {t("Name, email and password cannot be changed from this guest account.")}
          </div>
        </section>
        <section className="panel profile-card">
          <div className="profile-card-title">
            <div className="profile-card-icon workspace">
              <Store size={18} />
            </div>
            <div>
              <h2>{t("Workspace information")}</h2>
              <p>{t("Your current store workspace.")}</p>
            </div>
          </div>
          <div className="profile-details">
            <div>
              <span>{t("Current store")}</span>
              <b>{selectedStore?.name || "—"}</b>
            </div>
            <div>
              <span>{t("Currency")}</span>
              <b>{selectedStore?.currency || "—"}</b>
            </div>
            <div>
              <span>{t("Timezone")}</span>
              <b>{selectedStore?.timezone || "—"}</b>
            </div>
            <div>
              <span>{t("Account status")}</span>
              <b className="profile-active">
                <i />
                {t("Active")}
              </b>
            </div>
          </div>
        </section>
        <section className="panel profile-card">
          <div className="profile-card-title">
            <div className="profile-card-icon">
              <Languages size={18} />
            </div>
            <div>
              <h2>{t("Preferences")}</h2>
              <p>{t("Personalize the language and appearance of CommercePulse.")}</p>
            </div>
          </div>
          <div className="profile-preference-row">
            <div>
              <b>{t("Language")}</b>
              <small>{t("Choose your interface language.")}</small>
            </div>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label={t("Language")}
            >
              <option value="en">{t("English")}</option>
              <option value="ar">العربية</option>
            </select>
          </div>
          <div className="profile-preference-row">
            <div>
              <b>{t("Appearance")}</b>
              <small>{t("Switch between light and dark mode.")}</small>
            </div>
            <button className="secondary-btn" type="button" onClick={() => setDark(!dark)}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}{" "}
              {dark ? t("Light mode") : t("Dark mode")}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
