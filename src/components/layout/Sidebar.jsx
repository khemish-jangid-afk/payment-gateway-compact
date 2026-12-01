import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutGrid, Code, ArrowDownToLine, ArrowUpFromLine, Wallet, CirclePlus,
  Landmark, Building2, User, LogOut, Menu, X,
} from "lucide-react";

const menu = [
  { section: "OVERVIEW", items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutGrid }] },
  { section: "INTEGRATION", items: [{ to: "/developer", label: "Developer", icon: Code }] },
  { section: "LIVE LEDGER", items: [
    { to: "/payin", label: "Pay-in", icon: ArrowDownToLine },
    { to: "/payout", label: "Payout", icon: ArrowUpFromLine }] },
  { section: "FUNDS", items: [
    { to: "/transfer2w-logs", label: "transfer2w Logs", icon: Wallet },
    { to: "/add-transfer2w", label: "Add transfer2w", icon: CirclePlus }] },
  { section: "OPERATIONS", items: [
    { to: "/manual-payin", label: "Manual Pay-In", icon: Wallet },
    { to: "/manual-payout", label: "Manual Pay-Out", icon: Landmark },
  ] },
  { section: "BANKING", items: [
    { to: "/my-accounts", label: "My Accounts", icon: Building2 },
    { to: "/add-new-bank", label: "Add New Bank", icon: CirclePlus }] },
  { section: "SETTINGS", items: [
    { to: "/profile", label: "Profile", icon: User },
    { to: "/logout", label: "Logout", icon: LogOut }] },
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-logo">PG</div>
        <div>
          <div className="brand-name">Payment<span>Gateway</span></div>
          <div className="brand-sub">MERCHANT PANEL</div>
        </div>
        <button
          className="sidebar-toggle"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <nav className="menu">
        {menu.map((group) => (
          <div key={group.section} className="menu-group">
            <div className="menu-section">{group.section}</div>
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">ME</div>
        <div>
          <div className="footer-name">Merchant Account</div>
          <div className="footer-env">LIVE PRODUCTION</div>
        </div>
      </div>
    </aside>
  );
}
