
"use client";

import { useEffect, useRef, useState } from "react";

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

interface Pagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface PropertiesListProps {
  initialProperties: Property[];
  initialCities: string[];
  initialPagination: Pagination;
}

export default function PropertiesList({
  initialProperties,
  initialCities,
  initialPagination,
}: PropertiesListProps) {
  const [properties, setProperties] = useState(initialProperties);
  const [cities] = useState(initialCities);
  const [pagination, setPagination] = useState(initialPagination);

  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [sortOrder, setSortOrder] = useState("default");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const controller = new AbortController();

    // Debounce text search to avoid an API request on every keystroke.
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: String(pagination.limit),
          city: selectedCity,
          search,
          sort: sortOrder,
        });

        const response = await fetch(
          `/api/properties?${params.toString()}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load properties");
        }

        setProperties(result.data);
        setPagination(result.pagination);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    pagination.page,
    pagination.limit,
    selectedCity,
    search,
    sortOrder,
  ]);

  const changeCity = (city: string) => {
    setSelectedCity(city);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const changeSort = (value: string) => {
    setSortOrder(value);
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const goToPage = (page: number) => {
    if (
      page >= 1 &&
      page <= pagination.totalPages &&
      page !== pagination.page
    ) {
      setPagination((current) => ({ ...current, page }));
    }
  };

  const startRecord =
    pagination.totalRecords === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const endRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.totalRecords
  );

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

      <div className="mb-8 grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-3">
        <input
          type="text"
          placeholder="Search by title, city or address..."
          value={search}
          onChange={(e) => changeSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        />

        <select
          value={selectedCity}
          onChange={(e) => changeCity(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        >
          <option value="All">All Cities</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => changeSort(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500"
        >
          <option value="default">Sort by: Default</option>
          <option value="low-high">Rent: Low to High</option>
          <option value="high-low">Rent: High to Low</option>
        </select>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-gray-900">
          Rental Listings
        </h2>

        <span className="text-sm text-gray-600">
          Showing {startRecord}–{endRecord} of {pagination.totalRecords} properties
        </span>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <p className="mb-4 text-sm text-blue-600">
          Loading properties...
        </p>
      )}

      {!loading && properties.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <h3 className="text-xl font-semibold text-gray-900">
            No properties found
          </h3>
          <p className="mt-2 text-gray-600">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <article
              key={property.id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex h-36 items-center justify-center bg-blue-50">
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

                <div className="mb-4 flex flex-wrap gap-4 border-y border-gray-200 py-3 text-sm text-gray-700">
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

      {pagination.totalPages > 1 && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => goToPage(pagination.page - 1)}
            disabled={!pagination.hasPreviousPage || loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          {Array.from(
            { length: pagination.totalPages },
            (_, index) => index + 1
          ).map((page) => (
            <button
              key={page}
              onClick={() => goToPage(page)}
              disabled={loading}
              className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-medium ${
                pagination.page === page
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => goToPage(pagination.page + 1)}
            disabled={!pagination.hasNextPage || loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
