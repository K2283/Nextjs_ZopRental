
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminPropertiesList from "@/components/admin/properties/AdminPropertiesList";

function Loading() {
  return (
    <div className="flex min-h-87.5 items-center justify-center">
      <p className="text-gray-500">Loading properties...</p>
    </div>
  );
}

export default function AdminPropertiesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminPropertiesContent />
    </Suspense>
  );
}

async function AdminPropertiesContent() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  return (
    <AdminLayout userName={user.name}>
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold text-blue-600">
          PROPERTY MANAGEMENT
        </p>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Properties
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Add, edit, manage and monitor all rental properties.
        </p>
      </div>

      <AdminPropertiesList />
    </AdminLayout>
  );
}
