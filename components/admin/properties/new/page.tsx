


import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import AdminLayout from "@/components/admin/AdminLayout";
import PropertyForm from "@/components/admin/properties/PropertyForm";

function Loading() {
  return <p className="p-8 text-center text-gray-500">Loading...</p>;
}

export default function NewPropertyPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NewPropertyContent />
    </Suspense>
  );
}

async function NewPropertyContent() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  return (
    <AdminLayout userName={user.name}>
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold text-blue-600">
          PROPERTY MANAGEMENT
        </p>
        <h1 className="text-3xl font-bold text-gray-900">
          Add New Property
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Add a new rental property to ZopRental Homes.
        </p>
      </div>

      <PropertyForm mode="create" />
    </AdminLayout>
  );
}
