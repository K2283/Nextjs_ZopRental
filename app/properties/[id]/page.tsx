
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";

interface PropertyRow extends RowDataPacket {
  id: number;
  title: string;
  city: string;
  address: string;
  monthly_rent: number | string;
  bedrooms: number;
  bathrooms: number;
  description: string;
  is_available: number | boolean;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

function Loading() {
  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-4xl animate-pulse rounded-xl bg-white p-8 dark:bg-gray-900">
        <div className="h-7 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
        <div className="mt-4 h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
        <div className="mt-8 h-28 rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </main>
  );
}

export default function PropertyDetailsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<Loading />}>
      <PropertyDetailsContent params={params} />
    </Suspense>
  );
}

async function PropertyDetailsContent({ params }: PageProps) {
  const { id: rawId } = await params;

  if (!/^[1-9]\d*$/.test(rawId)) {
    notFound();
  }

  const [rows] = await pool.execute<PropertyRow[]>(
    `SELECT
      id, title, city, address, monthly_rent,
      bedrooms, bathrooms, description, is_available
     FROM properties
     WHERE id = ?
     LIMIT 1`,
    [Number(rawId)]
  );

  if (rows.length === 0) {
    notFound();
  }

  const property = rows[0];

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/properties"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Properties
        </Link>

        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {property.title}
              </h1>
              <p className="mt-2 text-gray-500">
                {property.address}, {property.city}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                Boolean(property.is_available)
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {Boolean(property.is_available) ? "Available" : "Unavailable"}
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
              <p className="text-sm text-gray-500">Monthly Rent</p>
              <p className="mt-1 text-xl font-bold text-blue-600">
                ₹{Number(property.monthly_rent).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
              <p className="text-sm text-gray-500">Bedrooms</p>
              <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                {property.bedrooms}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
              <p className="text-sm text-gray-500">Bathrooms</p>
              <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                {property.bathrooms}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Property Description
            </h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-gray-600 dark:text-gray-300">
              {property.description}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
