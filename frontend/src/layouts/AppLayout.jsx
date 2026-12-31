import { Outlet, useLocation, Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { Sun, Moon, ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useEffect } from "react";
const titles = {
  "/": "Overview",
  "/analytics": "Sales analytics",
  "/imports": "Data imports",
  "/orders": "Orders",
  "/products": "Products",
  "/reports": "Reports",
  "/settings": "Settings",
  "/profile": "My profile",
};
export default function AppLayout() {
  const location = useLocation();
  const { dark, setDark, user, language, setLanguage, t } = useApp();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>{t("Workspace")}</span>
            <b>/</b>
            <strong className="text-base md:text-lg">{t(titles[location.pathname] || "Workspace")}</strong>
          </div>
          <div className="top-actions">
            <select
              className="language-select"
              aria-label={t("Language")}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="ar">ع</option>
            </select>
            <button
              className="icon-btn"
              onClick={() => setDark(!dark)}
              title={t("Toggle theme")}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              to="/profile"
              className="top-avatar top-avatar-link"
              aria-label={t("My profile")}
              title={t("My profile")}
            >
              {user?.name
                ?.split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2) || "AM"}
            </Link>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
        <footer className="app-footer">
          <span>© 2026 CommercePulse</span>
          <span>
            {t("Turn data into decisions")}{" "}
            <b>
              <ArrowRight className="directional-arrow" size={14} />
            </b>
          </span>
        </footer>
      </main>
    </div>
  );
}
