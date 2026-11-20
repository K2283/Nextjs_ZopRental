
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";

interface Property extends RowDataPacket {
  id: number;
  title: string;
  city: string;
  address: string;
  monthly_rent: number;
  bedrooms: number;
  bathrooms: number;
  description: string | null;
}

// Dashboard loading component
function DashboardLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <p className="text-lg text-gray-600">
        Loading dashboard...
      </p>
    </div>
  );
}

// Main dashboard page
export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}

// Dashboard content with dynamic database access
async function DashboardContent() {
  // Validate logged-in user
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Retrieve available properties from MySQL
  const [properties] = await pool.execute<Property[]>(`SELECT id, title, city, address, monthly_rent, bedrooms, bathrooms, description
                        FROM properties WHERE is_available = TRUE ORDER BY created_at DESC`);

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <Link href="/dashboard" className="text-2xl font-bold text-blue-700">ZopRental Homes</Link>

          <div className="flex flex-wrap items-center gap-5">
            <Link href="/dashboard" className="text-blue-600 font-semibold">Home</Link>
            <Link href="/properties"className="text-gray-600 hover:text-blue-600">Properties</Link>
            <Link href="/about" className="text-gray-600 hover:text-blue-600">About</Link>
            <Link href="/contact" className="text-gray-600 hover:text-blue-600">Contact</Link>

            <ThemeToggle />
            <LogoutButton />

          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Welcome Section */}
        <section className="mb-10 rounded-xl bg-blue-700 p-8 text-white">

          <h2 className="text-3xl font-bold">Welcome, {user.name}!</h2>

          <p className="mt-3 text-blue-100">
            Find your perfect rental home with ZopRental Homes
          </p>
        </section>

        {/* Property Section */}
        <section>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Available Properties
              </h2>

              <p className="mt-1 text-gray-500">
                Explore our available rental properties
              </p>
            </div>

            <span className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
              {properties.length} Properties Available
            </span>

          </div>

          {/* Property Cards */}
          {properties.length === 0 ? (

            <div className="rounded-xl bg-white p-10 text-center shadow-sm">
              <h3 className="text-xl font-semibold text-gray-700">
                No Properties Available
              </h3>

              <p className="mt-2 text-gray-500">
                Please check again later.
              </p>
            </div>

          ) : (

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {properties.map((property) => (

                <div
                  key={property.id}
                  className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
                >

                  <div className="mb-4 rounded-lg bg-blue-50 p-5 text-center">
                    <span className="text-4xl">🏠</span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-800">
                    {property.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    📍 {property.address}, {property.city}
                  </p>

                  <p className="mt-4 text-2xl font-bold text-blue-700">
                    ₹
                    {Number(property.monthly_rent).toLocaleString("en-IN")}
                    <span className="text-sm font-normal text-gray-500">
                      {" "}/ month
                    </span>
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 border-y py-4 text-sm text-gray-600">

                    <span>
                      🛏️ {property.bedrooms} Bedrooms
                    </span>

                    <span>
                      🛁 {property.bathrooms} Bathrooms
                    </span>

                  </div>

                  <p className="mt-4 text-sm leading-6 text-gray-600">
                    {property.description ||
                      "No description available."}
                  </p>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

      {/* Footer */}
      <footer className="mt-12 bg-white py-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} ZopRental Homes. All rights reserved.
      </footer>

    </div>
  );
}
