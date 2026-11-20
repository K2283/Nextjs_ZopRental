

"use client";

import { useMemo, useState } from "react";

interface Property {
  id: number;
  title: string;
  city: string;
  address: string;
  monthly_rent: number;
  bedrooms: number;
  bathrooms: number;
  description?: string | null;
}

export default function PropertiesList({
  properties,
}: {
  properties: Property[];
}) {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [sortOrder, setSortOrder] = useState("default");

  const cities = useMemo(
    () => ["All", ...Array.from(new Set(properties.map((p) => p.city)))],
    [properties]
  );

  const filteredProperties = useMemo(() => {
    let result = properties.filter((property) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        property.title.toLowerCase().includes(searchText) ||
        property.city.toLowerCase().includes(searchText) ||
        property.address.toLowerCase().includes(searchText);

      const matchesCity =
        selectedCity === "All" || property.city === selectedCity;

      return matchesSearch && matchesCity;
    });

    if (sortOrder === "low-high") {
      result = [...result].sort(
        (a, b) => a.monthly_rent - b.monthly_rent
      );
    } else if (sortOrder === "high-low") {
      result = [...result].sort(
        (a, b) => b.monthly_rent - a.monthly_rent
      );
    }

    return result;
  }, [properties, search, selectedCity, sortOrder]);

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
          Find your next home
        </p>

        <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
          Available Rental Properties
        </h1>

        <p className="mt-3 text-gray-600">
          Explore available homes and find one that suits your needs.
        </p>
      </div>

      {/* Search and filters */}
      <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-3">
        <input
          type="text"
          placeholder="Search by title, city or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        />

        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        >
          {cities.map((city) => (
            <option key={city} value={city}>
              {city === "All" ? "All Cities" : city}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        >
          <option value="default">Sort by: Default</option>
          <option value="low-high">Rent: Low to High</option>
          <option value="high-low">Rent: High to Low</option>
        </select>
      </div>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Rental Listings
        </h2>

        <span className="text-sm text-gray-600">
          {filteredProperties.length} properties found
        </span>
      </div>

      {/* Property cards */}
      {filteredProperties.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center">
          <h3 className="text-xl font-semibold text-gray-900">
            No properties found
          </h3>
          <p className="mt-2 text-gray-600">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((property) => (
            <article
              key={property.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-36 items-center justify-center bg-linear-to-br from-blue-100 to-indigo-100">
                <span className="text-5xl">🏠</span>
              </div>

              <div className="p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    {property.title}
                  </h3>

                  <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Available
                  </span>
                </div>

                <p className="mb-4 text-sm text-gray-600">
                  📍 {property.address}, {property.city}
                </p>

                <div className="mb-4 flex gap-5 border-y border-gray-200 py-3 text-sm text-gray-700">
                  <span>🛏️ {property.bedrooms} Bedrooms</span>
                  <span>🛁 {property.bathrooms} Bathrooms</span>
                </div>

                {property.description && (
                  <p className="mb-4 text-sm text-gray-600">
                    {property.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Monthly Rent</p>
                    <p className="text-xl font-bold text-blue-600">
                      ₹{Number(property.monthly_rent).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <span className="text-sm font-medium text-blue-600">
                    Rental Home
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}