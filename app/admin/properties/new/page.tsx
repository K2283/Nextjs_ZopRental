

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminLayout from "@/components/admin/AdminLayout";
import PropertyForm from "@/components/admin/properties/PropertyForm";

function Loading() {
  return (
    <div className="p-8 text-center text-gray-500">
      Loading property form...
    </div>
  );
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Add New Property
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Enter the property details below.
        </p>
      </div>

      <PropertyForm mode="create" />
    </AdminLayout>
  );
}
