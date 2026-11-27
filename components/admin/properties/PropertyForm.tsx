

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export interface PropertyFormData {
  title: string;
  city: string;
  address: string;
  monthly_rent: string;
  bedrooms: string;
  bathrooms: string;
  description: string;
  is_available: boolean;
}

interface PropertyFormProps {
  mode: "create" | "edit";
  propertyId?: number;
  initialData?: PropertyFormData;
}

const emptyForm: PropertyFormData = {
  title: "",
  city: "",
  address: "",
  monthly_rent: "",
  bedrooms: "1",
  bathrooms: "1",
  description: "",
  is_available: true,
};

export default function PropertyForm({
  mode,
  propertyId,
  initialData,
}: PropertyFormProps) {
  const router = useRouter();

  const [form, setForm] = useState<PropertyFormData>(
    initialData || emptyForm
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (
    field: keyof PropertyFormData,
    value: string | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/properties"
          : `/api/admin/properties/${propertyId}`;

      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          monthly_rent: Number(form.monthly_rent),
          bedrooms: Number(form.bedrooms),
          bathrooms: Number(form.bathrooms),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save property.");
      }

      router.push("/admin/properties");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save property."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          {mode === "create" ? "Property Information" : "Edit Property"}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Enter the property details below.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="title" className="mb-2 block text-sm font-medium text-gray-700">
            Property Title *
          </label>
          <input
            id="title"
            required
            maxLength={200}
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            className={inputClass}
            placeholder="Enter property title"
          />
        </div>

        <div>
          <label htmlFor="city" className="mb-2 block text-sm font-medium text-gray-700">
            City *
          </label>
          <input
            id="city"
            required
            maxLength={100}
            value={form.city}
            onChange={(e) => updateField("city", e.target.value)}
            className={inputClass}
            placeholder="Enter city"
          />
        </div>

        <div>
          <label htmlFor="address" className="mb-2 block text-sm font-medium text-gray-700">
            Address *
          </label>
          <input
            id="address"
            required
            maxLength={255}
            value={form.address}
            onChange={(e) => updateField("address", e.target.value)}
            className={inputClass}
            placeholder="Enter complete address"
          />
        </div>

        <div>
          <label htmlFor="monthly_rent" className="mb-2 block text-sm font-medium text-gray-700">
            Monthly Rent (₹) *
          </label>
          <input
            id="monthly_rent"
            type="number"
            required
            min="1"
            step="0.01"
            value={form.monthly_rent}
            onChange={(e) => updateField("monthly_rent", e.target.value)}
            className={inputClass}
            placeholder="Enter monthly rent"
          />
        </div>

        <div>
          <label htmlFor="bedrooms" className="mb-2 block text-sm font-medium text-gray-700">
            Bedrooms *
          </label>
          <input
            id="bedrooms"
            type="number"
            required
            min="0"
            max="100"
            step="1"
            value={form.bedrooms}
            onChange={(e) => updateField("bedrooms", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="bathrooms" className="mb-2 block text-sm font-medium text-gray-700">
            Bathrooms *
          </label>
          <input
            id="bathrooms"
            type="number"
            required
            min="0"
            max="100"
            step="1"
            value={form.bathrooms}
            onChange={(e) => updateField("bathrooms", e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-700">
            Description *
          </label>
          <textarea
            id="description"
            required
            maxLength={5000}
            rows={5}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className={inputClass}
            placeholder="Describe the property..."
          />
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => updateField("is_available", e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            Property is available for rent
          </label>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
        <Link
          href="/admin/properties"
          className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading
            ? "Saving..."
            : mode === "create"
              ? "Add Property"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
