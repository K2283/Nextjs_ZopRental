
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { RowDataPacket } from "mysql2";

import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import AdminLayout from "@/components/admin/AdminLayout";

interface CountRow extends RowDataPacket {
  total: number;
}

interface MessageRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  subject: string;
  created_at: Date;
}

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <p className="text-gray-600">Loading dashboard...</p>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const isAdmin = user.role === "ADMIN";

  // ADMIN DASHBOARD
  if (isAdmin) {
    return (
      <AdminLayout userName={user.name}>
        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            ADMIN DASHBOARD
          </p>

          <h1 className="text-3xl font-bold">
            Welcome, {user.name}!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your rental platform and monitor activity.
          </p>
        </section>

        <AdminDashboard />
      </AdminLayout>
    );
  }

  // NORMAL USER DASHBOARD
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/dashboard"
            className="text-2xl font-bold text-blue-700"
          >
            ZopRental Homes
          </Link>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <Link
              href="/dashboard"
              className="font-semibold text-blue-600"
            >
              Dashboard
            </Link>

            <Link
              href="/properties"
              className="text-gray-600 hover:text-blue-600"
            >
              Properties
            </Link>

            <Link
              href="/about"
              className="text-gray-600 hover:text-blue-600"
            >
              About
            </Link>

            <Link
              href="/contact"
              className="text-gray-600 hover:text-blue-600"
            >
              Contact
            </Link>

            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <section className="mb-8 rounded-xl bg-blue-700 p-8 text-white">
          <p className="mb-2 text-sm font-medium text-blue-100">
            USER DASHBOARD
          </p>

          <h1 className="text-3xl font-bold">
            Welcome, {user.name}!
          </h1>

          <p className="mt-3 text-blue-100">
            Manage your account and discover your next rental home.
          </p>
        </section>

        <UserDashboard email={user.email} />
      </main>

      <footer className="mt-12 bg-white py-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} ZopRental Homes. All rights reserved.
      </footer>
    </div>
  );
}

// ADMIN DASHBOARD
async function AdminDashboard() {
  const [
    [totalPropertyRows],
    [availablePropertyRows],
    [unavailablePropertyRows],
    [userRows],
    [messageRows],
    [recentMessages],
  ] = await Promise.all([
    pool.execute<CountRow[]>(
      "SELECT COUNT(*) AS total FROM properties"
    ),

    pool.execute<CountRow[]>(
      "SELECT COUNT(*) AS total FROM properties WHERE is_available = TRUE"
    ),

    pool.execute<CountRow[]>(
      "SELECT COUNT(*) AS total FROM properties WHERE is_available = FALSE"
    ),

    pool.execute<CountRow[]>(
      "SELECT COUNT(*) AS total FROM users"
    ),

    pool.execute<CountRow[]>(
      "SELECT COUNT(*) AS total FROM contact_messages"
    ),

    pool.execute<MessageRow[]>(
      `SELECT id, name, email, subject, created_at
       FROM contact_messages
       ORDER BY created_at DESC
       LIMIT 5`
    ),
  ]);

  // STATISTICS VALUES
  const totalProperties = Number(totalPropertyRows[0].total);
  const availableProperties = Number(availablePropertyRows[0].total);
  const unavailableProperties = Number(unavailablePropertyRows[0].total);
  const totalUsers = Number(userRows[0].total);
  const totalMessages = Number(messageRows[0].total);

  // STATISTICS CARDS
  const stats = [
    {
      label: "Total Properties",
      value: totalProperties,
      icon: "🏠",
    },
    {
      label: "Available Properties",
      value: availableProperties,
      icon: "✓",
    },
    {
      label: "Unavailable Properties",
      value: unavailableProperties,
      icon: "⌂",
    },
    {
      label: "Registered Users",
      value: totalUsers,
      icon: "👥",
    },
    {
      label: "Contact Messages",
      value: totalMessages,
      icon: "✉",
    },
  ];

  return (
    <div className="space-y-8">

      {/* PLATFORM STATISTICS */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold">
            Platform Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Monitor your rental platform activity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {stat.label}
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-xl text-blue-700">
                  {stat.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-gray-900">
                {stat.value.toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ADMIN QUICK ACTIONS */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          Admin Quick Actions
        </h2>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/properties"
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            View Properties
          </Link>

          <Link
            href="/admin/analytics"
            className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            View Analytics
          </Link>

          <Link
            href="/contact"
            className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            View Contact Page
          </Link>
        </div>
      </section>

      {/* RECENT CONTACT MESSAGES */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-gray-900">
          Recent Contact Messages
        </h2>

        {recentMessages.length === 0 ? (
          <p className="text-sm text-gray-500">
            No contact messages received yet.
          </p>
        ) : (
          <div className="space-y-4">
            {recentMessages.map((message) => (
              <div
                key={message.id}
                className="border-b border-gray-100 pb-4 last:border-0 last:pb-0"
              >
                <p className="font-semibold text-gray-800">
                  {message.subject}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {message.name} · {message.email}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {new Date(message.created_at).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

// NORMAL USER DASHBOARD
function UserDashboard({ email }: { email: string }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">
          My Account
        </h2>

        <p className="mt-4 text-sm text-gray-500">
          Registered email
        </p>

        <p className="mt-1 break-all font-medium text-gray-800">
          {email}
        </p>

        <p className="mt-4 text-sm text-gray-600">
          Your account is ready. Browse available rental homes whenever
          you need them.
        </p>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">
          Find Your Next Home
        </h2>

        <p className="mt-3 text-sm text-gray-600">
          Explore properties by city, search by address and compare
          monthly rents.
        </p>

        <Link
          href="/properties"
          className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse Properties
        </Link>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:col-span-2">
        <h2 className="text-xl font-bold text-gray-800">
          Need Help?
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Have a question about renting or using the platform?
          Contact our team.
        </p>

        <Link
          href="/contact"
          className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
        >
          Contact Support →
        </Link>
      </section>
    </div>
  );
}
