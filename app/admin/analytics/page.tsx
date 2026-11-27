
import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";

import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminCharts from "@/components/admin/AdminCharts";

interface RevenueByCityRow extends RowDataPacket {
  city: string;
  total_rent: number | string;
}

interface UserTrendRow extends RowDataPacket {
  month: string;
  total: number;
}

function AnalyticsLoading() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <p className="text-gray-500">Loading analytics...</p>
    </div>
  );
}

// PAGE ENTRY
export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AnalyticsLoading />}>
      <AnalyticsContent />
    </Suspense>
  );
}

// DYNAMIC ANALYTICS CONTENT
async function AnalyticsContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [
    [revenueByCityRows],
    [availableRows],
    [unavailableRows],
    [userTrendRows],
  ] = await Promise.all([
    pool.execute<RevenueByCityRow[]>(
      `SELECT
         city,
         COALESCE(SUM(monthly_rent), 0) AS total_rent
       FROM properties
       WHERE is_available = TRUE
       GROUP BY city
       ORDER BY total_rent DESC`
    ),

    pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total
       FROM properties
       WHERE is_available = TRUE`
    ),

    pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total
       FROM properties
       WHERE is_available = FALSE`
    ),

    pool.execute<UserTrendRow[]>(
      `SELECT
         DATE_FORMAT(created_at, '%Y-%m') AS month,
         COUNT(*) AS total
       FROM users
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY month ASC`
    ),
  ]);

  const chartRevenue = revenueByCityRows.map((row) => ({
    city: row.city,
    total_rent: Number(row.total_rent),
  }));

  const chartAvailability = [
    {
      name: "Available",
      value: Number(availableRows[0].total),
    },
    {
      name: "Unavailable",
      value: Number(unavailableRows[0].total),
    },
  ];

  const chartUserTrends = userTrendRows.map((row) => ({
    month: row.month,
    total: Number(row.total),
  }));

  return (
    <AdminLayout userName={user.name}>
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold text-blue-600">
          ADMIN ANALYTICS
        </p>

        <h1 className="text-3xl font-bold text-gray-900">
          Analytics & Reports
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View rental value, property availability and user registration trends.
        </p>
      </div>

      <AdminCharts
        cityRevenue={chartRevenue}
        availability={chartAvailability}
        userTrends={chartUserTrends}
      />
    </AdminLayout>
  );
}

interface CountRow extends RowDataPacket {
  total: number;
}
