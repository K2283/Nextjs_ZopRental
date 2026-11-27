

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface Property {
  id: number;
  title: string;
  city: string;
  address: string;
  monthly_rent: number | string;
  bedrooms: number;
  bathrooms: number;
  description: string;
  is_available: number | boolean;
  created_at: string;
}

interface Pagination {
  currentPage: number;
  limit: number;
  totalProperties: number;
  totalPages: number;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  properties: Property[];
  cities: string[];
  pagination: Pagination;
}

const initialPagination: Pagination = {
  currentPage: 1,
  limit: 10,
  totalProperties: 0,
  totalPages: 0,
};

export default function AdminPropertiesList() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("default");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchProperties = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        search,
        city,
        status,
        sort,
        page: String(pagination.currentPage),
        limit: String(pagination.limit),
      });

      const response = await fetch(
        `/api/admin/properties?${params.toString()}`,
        { cache: "no-store", signal }
      );

      const data: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch properties.");
      }

      setProperties(data.properties);
      setCities(data.cities);
      setPagination(data.pagination);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [
    search,
    city,
    status,
    sort,
    pagination.currentPage,
    pagination.limit,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      void fetchProperties(controller.signal);
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchProperties]);

  const resetPage = () => {
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const handleDelete = async (property: Property) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${property.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingId(property.id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/properties/${property.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete property.");
      }

      // If the last row on a page was deleted, go to the previous page.
      if (properties.length === 1 && pagination.currentPage > 1) {
        setPagination((previous) => ({
          ...previous,
          currentPage: previous.currentPage - 1,
        }));
      } else {
        await fetchProperties();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete property."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleAvailability = async (property: Property) => {
    const nextStatus = !Boolean(property.is_available);

    setUpdatingId(property.id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/properties/${property.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...property,
            monthly_rent: Number(property.monthly_rent),
            is_available: nextStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update availability.");
      }

      await fetchProperties();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update availability."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* SUMMARY */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Properties</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {pagination.totalProperties.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Available (Current Page)</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {properties.filter((p) => Boolean(p.is_available)).length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Unavailable (Current Page)</p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {properties.filter((p) => !Boolean(p.is_available)).length}
          </p>
        </div>
      </section>

      {/* FILTERS */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Property Listings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage all properties on the platform.
            </p>
          </div>

          <Link
            href="/admin/properties/new"
            className="inline-flex justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Add Property
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              resetPage();
            }}
            placeholder="Search title, city, address..."
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 sm:col-span-2"
          />

          <select
            value={city}
            onChange={(event) => {
              setCity(event.target.value);
              resetPage();
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="All">All Cities</option>
            {cities.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              resetPage();
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="ALL">All Status</option>
            <option value="AVAILABLE">Available</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>

          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              resetPage();
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="default">Newest First</option>
            <option value="low-high">Rent: Low to High</option>
            <option value="high-low">Rent: High to Low</option>
          </select>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* TABLE */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading properties...
          </div>
        ) : properties.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-semibold text-gray-800">No properties found.</p>
            <p className="mt-1 text-sm text-gray-500">
              Try another search or add a property.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-250 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Property</th>
                  <th className="px-5 py-4">City</th>
                  <th className="px-5 py-4">Monthly Rent</th>
                  <th className="px-5 py-4">Details</th>
                  <th className="px-5 py-4">Availability</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {properties.map((property) => {
                  const available = Boolean(property.is_available);

                  return (
                    <tr key={property.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {property.title}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {property.address}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {property.city}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        ₹{Number(property.monthly_rent).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {property.bedrooms} Beds · {property.bathrooms} Baths
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          available
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {available ? "Available" : "Unavailable"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/properties/edit/${property.id}`}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            onClick={() => void handleAvailability(property)}
                            disabled={updatingId === property.id}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                          >
                            {updatingId === property.id
                              ? "Updating..."
                              : available ? "Mark Unavailable" : "Mark Available"}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(property)}
                            disabled={deletingId === property.id}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            {deletingId === property.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
            {" · "}
            {pagination.totalProperties} properties
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPagination((p) => ({
                ...p,
                currentPage: p.currentPage - 1,
              }))}
              disabled={pagination.currentPage <= 1 || loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => setPagination((p) => ({
                ...p,
                currentPage: p.currentPage + 1,
              }))}
              disabled={
                pagination.currentPage >= pagination.totalPages || loading
              }
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
