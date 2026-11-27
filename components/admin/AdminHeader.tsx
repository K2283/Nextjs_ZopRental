
"use client";

import ThemeToggle from "../ThemeToggle";

interface AdminHeaderProps {
  userName: string;
  onMenuClick: () => void;
  onCollapseClick: () => void;
  collapsed: boolean;
}

export default function AdminHeader({
  userName,
  onMenuClick,
  onCollapseClick,
  collapsed,
}: AdminHeaderProps) {
  const firstName = userName?.trim().split(" ")[0] || "Admin";

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          className="admin-menu-button admin-mobile-menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          ☰
        </button>

        <button
          className="admin-menu-button admin-desktop-menu"
          onClick={onCollapseClick}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "»" : "«"}
        </button>

        <div className="admin-breadcrumb">
          <span>Workspace</span>
          <span className="admin-breadcrumb-separator">/</span>
          <strong>Overview</strong>
        </div>
      </div>

      <div className="admin-header-right">
        <div className="admin-header-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search..."
            aria-label="Search"
          />
          <kbd>⌘ K</kbd>
        </div>

        <button
          className="admin-notification-button"
          type="button"
          aria-label="Notifications"
          title="Notifications"
        >
          ♧
          <span className="admin-notification-dot" />
        </button>

        <ThemeToggle />

        <div className="admin-header-divider" />

        <div className="admin-header-user">
          <div className="admin-user-avatar">
            {firstName.charAt(0).toUpperCase()}
          </div>

          <div className="admin-user-details">
            <strong>{firstName}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
