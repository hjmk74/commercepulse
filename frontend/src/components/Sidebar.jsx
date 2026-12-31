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
    <aside className="sidebar">
      {/* Brand */}
      <div
        className="brand"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: "11px",
          padding: "20px 12px",
          margin: 0,
          width: "100%",
          boxSizing: "border-box",
          minWidth: 0,
        }}
      >
        <div
          className="brand-mark"
          style={{
            width: "44px",
            height: "44px",
            minWidth: "44px",
            borderRadius: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <ChartNoAxesCombined size={24} strokeWidth={2.2} />
        </div>

        <div
          style={{
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <b
            style={{
              fontSize: "19px",
              lineHeight: "1.2",
              letterSpacing: "-0.8px",
              whiteSpace: "nowrap",
            }}
          >
            commerce<span>pulse</span>
          </b>

          <small
            style={{
              display: "block",
              fontSize: "9px",
              letterSpacing: "1.1px",
              lineHeight: "1.4",
              whiteSpace: "nowrap",
            }}
          >
            COMMERCE INTELLIGENCE
          </small>
        </div>
      </div>

      {/* Workspace */}
      <div className="side-label">{t("WORKSPACE")}</div>



      {/* Main Navigation */}
      <nav>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            end={to === "/"}
            to={to}
            key={to}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={18} />
            <span>{t(label)}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="sidebar-bottom">
        <NavLink
          to="/profile"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <UserRound size={18} />
          <span>{t("My profile")}</span>
        </NavLink>



        {/* User Information */}
        <div className="user-mini">
          <div className="avatar">
            {user?.name
              ?.split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2) || "AM"}
          </div>

          <div className="user-info">
            <b>{user?.name || "Alex Morgan"}</b>
            <small>{t("Store owner")}</small>
          </div>

          <button onClick={logout} title={t("Sign out")}>
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-foot">
        <Command size={13} />
        CommercePulse · v1.0
      </div>
    </aside>
  );
}
