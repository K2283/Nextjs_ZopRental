

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";

import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";
import AdminLayout from "@/components/admin/AdminLayout";
import PropertyForm from "@/components/admin/properties/PropertyForm";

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
    <div className="p-8 text-center text-gray-500">
      Loading property...
    </div>
  );
}

export default function EditPropertyPage({ params }: PageProps) {
  return (
    <Suspense fallback={<Loading />}>
      <EditPropertyContent params={params} />
    </Suspense>
  );
}

async function EditPropertyContent({ params }: PageProps) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { id: rawId } = await params;

  if (!/^[1-9]\d*$/.test(rawId)) {
    notFound();
  }

  const id = Number(rawId);

  const [rows] = await pool.execute<PropertyRow[]>(
    `SELECT
      id, title, city, address, monthly_rent,
      bedrooms, bathrooms, description, is_available
     FROM properties
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  if (rows.length === 0) {
    notFound();
  }

  const property = rows[0];

  return (
    <AdminLayout userName={user.name}>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Edit Property
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Update the property information.
        </p>
      </div>

      <PropertyForm
        mode="edit"
        propertyId={property.id}
        initialData={{
          title: property.title,
          city: property.city,
          address: property.address,
          monthly_rent: String(property.monthly_rent),
          bedrooms: String(property.bedrooms),
          bathrooms: String(property.bathrooms),
          description: property.description,
          is_available: Boolean(property.is_available),
        }}
      />
    </AdminLayout>
  );
}
