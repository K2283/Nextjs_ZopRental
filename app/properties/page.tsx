
import Link from "next/link";
import PropertiesList from "../../components/PropertiesList";
import ThemeToggle from "@/components/ThemeToggle";
import LogoutButton from "@/components/LogoutButton";
import PropertiesAutoRefresh from "@/components/PropertiesAutoRefresh";
import { getCachedPaginatedProperties } from "@/lib/cache";

export default async function PropertiesPage() {
  const result = await getCachedPaginatedProperties(1, 10,"All","","default");

  return (
    <main className="min-h-screen">
      <PropertiesAutoRefresh />

      <nav className="border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-blue-600">
            ZopRental Homes
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-gray-700">
            <Link href="/dashboard">Home</Link>
            <Link href="/properties">Properties</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </nav>

      <PropertiesList
        initialProperties={result.data}
        initialCities={result.cities}
        initialPagination={result.pagination}
      />
    </main>
  );
}
