
"use client";

import { useState, type ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

interface AdminLayoutProps {
  children: ReactNode;
  userName: string;
}

export default function AdminLayout({
  children,
  userName,
}: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className={`admin-shell ${collapsed ? "admin-shell-collapsed" : ""}`}>
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="admin-main">
        <AdminHeader
          userName={userName}
          onMenuClick={() => setMobileOpen(true)}
          onCollapseClick={() => setCollapsed((current) => !current)}
          collapsed={collapsed}
        />

        <main className="admin-content">
          {children}
        </main>

        <footer className="admin-footer">
          © {new Date().getFullYear()} ZopRentals. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
