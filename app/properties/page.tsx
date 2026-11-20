import Link from "next/link";
import { getCachedProperties } from "@/lib/cache";
import PropertiesList from "../../components/PropertiesList";
import ThemeToggle from "@/components/ThemeToggle";
import LogoutButton from "@/components/LogoutButton";

export default async function PropertiesPage() {
  const properties = await getCachedProperties();

  return (
    <main className="min-h-screen">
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
        properties={properties.map((property) => ({
          ...property,
          monthly_rent: Number(property.monthly_rent),
        }))}
      />
    </main>
  );
}