import { NavLink } from "react-router-dom";
import {
  Activity,
  ChartNoAxesCombined,
  CloudUpload,
  ShoppingBag,
  Package,
  FileBarChart2,
  UserRound,
  LogOut,
  Command,
} from "lucide-react";

import { useApp } from "../context/AppContext";

const links = [
  { to: "/", label: "Overview", icon: ChartNoAxesCombined },
  { to: "/analytics", label: "Analytics", icon: Activity },
  { to: "/imports", label: "Data imports", icon: CloudUpload },
  { to: "/orders", label: "Orders", icon: ShoppingBag },
  { to: "/products", label: "Products", icon: Package },
  { to: "/reports", label: "Reports", icon: FileBarChart2 },
];

export default function Sidebar() {
  const { user, logout, t } = useApp();

  return (
    <aside className="sidebar fixed inset-y-0 left-0 z-20 flex w-[248px] min-w-0 flex-col overflow-y-auto overscroll-contain bg-[#202e27] px-[17px] pb-[17px] pt-[27px] text-[#e9eee7] transition-[width] duration-300 dark:bg-[#14121b] max-[1100px]:w-[210px] max-[820px]:w-[68px] max-[820px]:px-2 max-[820px]:py-[18px] max-[760px]:inset-x-0 max-[760px]:bottom-0 max-[760px]:top-auto max-[760px]:h-[68px] max-[760px]:w-full max-[760px]:flex-row max-[760px]:items-center max-[760px]:justify-center max-[760px]:overflow-visible max-[760px]:px-2 max-[760px]:pb-[calc(6px+env(safe-area-inset-bottom))] max-[760px]:pt-[6px]">
      {/* Brand */}
      <div className="brand mb-[42px] flex w-full min-w-0 items-center justify-start gap-[9px] px-[6px] py-5 max-[820px]:mb-7 max-[820px]:justify-center max-[820px]:p-0 max-[760px]:hidden">
        <div className="brand-mark flex h-10 w-10 min-w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#d5f36a] text-[#26382e]">
          <ChartNoAxesCombined size={24} strokeWidth={2.2} />
        </div>

        <div className="flex min-w-0 flex-col gap-1 overflow-hidden">
          <b className="block max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-['Manrope',sans-serif] text-[clamp(14px,1.1vw,18px)] font-extrabold leading-[1.2] tracking-[-0.65px]">
            commerce<span className="text-[#c9e96d]">pulse</span>
          </b>
          <small className="block whitespace-nowrap text-[clamp(7px,.65vw,9px)] leading-[1.4] tracking-[.8px] text-[#94a398]">
            COMMERCE INTELLIGENCE
          </small>
        </div>
      </div>

      {/* Workspace */}
      <div className="side-label px-[11px] pb-3 text-[11px] font-bold tracking-[1.35px] text-[#819188] max-[820px]:hidden max-[760px]:hidden">
        {t("WORKSPACE")}
      </div>

      {/* Main Navigation */}
      <nav className="grid gap-[5px] max-[760px]:flex max-[760px]:h-full max-[760px]:w-full max-[760px]:items-center max-[760px]:justify-around max-[760px]:gap-[3px]">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            end={to === "/"}
            to={to}
            key={to}
            className={({ isActive }) =>
              `nav-link flex min-h-12 items-center gap-[14px] rounded-lg px-3 text-sm font-medium text-[#b3beb5] transition-colors duration-200 hover:bg-[#2a3b32] hover:text-white ${
                isActive
                  ? "active !bg-[#d5f36a] !font-bold !text-[#26382e]"
                  : ""
              } max-[820px]:min-h-[46px] max-[820px]:justify-center max-[820px]:px-0 max-[760px]:h-[52px] max-[760px]:min-w-0 max-[760px]:flex-1 max-[760px]:flex-col max-[760px]:justify-center max-[760px]:gap-1 max-[760px]:px-0.5 max-[760px]:py-1 max-[760px]:text-[9px]`
            }
          >
            <Icon className="h-[19px] w-[19px] shrink-0" />
            <span className="max-[820px]:hidden max-[760px]:block max-[760px]:max-w-full max-[760px]:overflow-hidden max-[760px]:text-ellipsis max-[760px]:whitespace-nowrap">
              {t(label)}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="sidebar-bottom mt-auto max-[760px]:hidden">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `nav-link flex min-h-12 items-center gap-[14px] rounded-lg px-3 text-sm font-medium text-[#b3beb5] transition-colors duration-200 hover:bg-[#2a3b32] hover:text-white ${
              isActive ? "active !bg-[#d5f36a] !font-bold !text-[#26382e]" : ""
            }`
          }
        >
          <UserRound className="h-[19px] w-[19px] shrink-0" />
          <span>{t("My profile")}</span>
        </NavLink>

        {/* User Information */}
        <div className="user-mini mt-3 flex items-center gap-[9px] border-t border-[#3b4b42] px-1.5 pb-[9px] pt-[14px] max-[820px]:justify-center max-[820px]:px-0">
          <div className="avatar grid h-[31px] w-[31px] shrink-0 place-items-center rounded-full bg-[#d8b69a] text-[10px] font-bold text-[#4e3b2d]">
            {user?.name
              ?.split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2) || "AM"}
          </div>

          <div className="user-info min-w-0 flex-1 max-[820px]:hidden">
            <b className="block overflow-hidden text-ellipsis whitespace-nowrap text-xs">
              {user?.name || "Alex Morgan"}
            </b>
            <small className="mt-[3px] block overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-[#9eaaa1]">
              {t("Store owner")}
            </small>
          </div>

          <button
            onClick={logout}
            title={t("Sign out")}
            className="border-0 bg-transparent p-[5px] text-[#a9b5ab] max-[820px]:hidden"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-foot flex items-center gap-[7px] px-2 py-[9px] text-[10px] text-[#829188] max-[820px]:hidden max-[760px]:hidden">
        <Command size={13} />
        CommercePulse · v1.0
      </div>
    </aside>
  );
}
