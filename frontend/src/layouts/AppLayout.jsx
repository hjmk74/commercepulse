import { Outlet, useLocation, Link } from "react-router-dom";
import { Sun, Moon, ArrowRight } from "lucide-react";
import Sidebar from "../components/Sidebar";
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
    <div className="min-h-screen w-full">
      <Sidebar />
      <main className="ms-[248px] flex min-h-screen min-w-0 flex-col transition-[margin] duration-[250ms] max-[1100px]:ms-[210px] max-[820px]:ms-[68px]">
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-[var(--line)] bg-[rgba(255,253,250,0.9)] px-[42px] backdrop-blur-[14px] dark:bg-[rgba(33,30,43,0.92)] max-[1100px]:px-6 max-[820px]:px-4">
          <div className="flex min-w-0 items-center gap-[11px] text-sm text-[var(--muted)] max-[560px]:gap-[7px] max-[560px]:text-[11px]">
            <span>{t("Workspace")}</span>
            <b className="font-normal text-[#c3c6bd]">/</b>
            <strong className="truncate text-sm font-semibold text-[var(--ink)] md:text-lg">
              {t(titles[location.pathname] || "Workspace")}
            </strong>
          </div>

          <div className="flex shrink-0 items-center gap-[17px] max-[560px]:gap-2">
            <select
              className="cursor-pointer rounded-[9px] border border-[var(--line)] bg-[var(--surface)] px-[10px] py-2 text-xs text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[#9a7ac1]"
              aria-label={t("Language")}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="ar">ع</option>
            </select>

            <button
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-[9px] border border-[var(--line)] bg-[var(--surface)] p-[7px] text-[var(--ink)] transition duration-200 hover:border-[#a58ac8] hover:bg-[rgba(139,112,180,0.08)] hover:text-[#8b70b4]"
              onClick={() => setDark(!dark)}
              title={t("Toggle theme")}
              aria-label={t("Toggle theme")}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              to="/profile"
              className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-[#d8b69a] text-[10px] font-bold text-[#4e3b2d] no-underline transition duration-200 hover:-translate-y-px hover:shadow-[0_0_0_3px_rgba(139,112,180,0.18)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#9a7ac1]"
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

        <div className="mx-auto w-full max-w-[1600px] flex-1 px-[42px] pb-7 pt-9 max-[1100px]:px-6 max-[820px]:px-4 max-[820px]:py-[25px]">
          <Outlet />
        </div>

        <footer className="flex shrink-0 items-center justify-between border-t border-[var(--line)] px-[42px] py-[17px] text-xs text-[var(--muted)] max-[1100px]:px-6 max-[820px]:px-4">
          <span>© 2026 CommercePulse</span>
          <span className="flex items-center gap-1">
            {t("Turn data into decisions")}
            <b className="text-[15px] text-[#89a941]">
              <ArrowRight className="directional-arrow" size={14} />
            </b>
          </span>
        </footer>
      </main>
    </div>
  );
}
