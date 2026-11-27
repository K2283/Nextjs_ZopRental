
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface AdminSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}

const navigation = [
  { label: "Overview", href: "/dashboard" },
  { label: "Properties", href: "/admin/properties"},
  { label: "Users", href: "/admin/users"},
  { label: "Admin Management", href: "/admin/admins"},
  { label: "Contact Messages", href: "/admin/messages" },
  { label: "Analytics", href: "/admin/analytics"},
];

export default function AdminSidebar({
  collapsed,
  mobileOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <button
        className={`admin-backdrop ${mobileOpen ? "is-visible" : ""}`}
        onClick={onClose}
        aria-label="Close navigation"
        tabIndex={mobileOpen ? 0 : -1}
      />

      <aside
        className={[
          "admin-sidebar",
          collapsed ? "is-collapsed" : "",
          mobileOpen ? "is-mobile-open" : "",
        ].join(" ")}
      >
        <div className="admin-brand">
          <span className="admin-brand-mark">Z</span>
          <span className="admin-brand-name">
            Zop<span>Rentals</span>
          </span>

          <button
            className="admin-mobile-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="admin-workspace">
          <span className="admin-workspace-avatar">ZR</span>
          <span className="admin-workspace-copy">
            <strong>ZopRentals</strong>
            <small>Admin workspace</small>
          </span>
          <span className="admin-workspace-chevron">⌄</span>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navigation.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`admin-nav-link ${active ? "is-active" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <span className="admin-nav-text">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <nav className="admin-nav" aria-label="Preferences">
          <Link
            href="/admin/settings"
            className="admin-nav-link"
            onClick={onClose}
            title={collapsed ? "Settings" : undefined}
          >
            <span className="admin-nav-text">Settings</span>
          </Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-help-card">
            <strong>Need assistance?</strong>
            <p>
              Visit the support page if you need help managing your platform.
            </p>
            <Link href="/contact" onClick={onClose}>
              Contact support <span>→</span>
            </Link>
          </div>

          <div className="admin-sidebar-caption">
            ZopRentals Admin Panel
          </div>
        </div>
      </aside>
    </>
  );
}
