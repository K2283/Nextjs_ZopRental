


import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import AdminLayout from "@/components/admin/AdminLayout";
import UsersManagement from "@/components/admin/UserManagement";

function UsersLoading() {
  return (
    <div className="flex min-h-100 items-center justify-center">
      <p className="text-gray-500">Loading user management...</p>
    </div>
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<UsersLoading />}>
      <UsersPageContent />
    </Suspense>
  );
}

async function UsersPageContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <AdminLayout userName={user.name}>
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold text-blue-600">
          ADMIN MANAGEMENT
        </p>

        <h1 className="text-3xl font-bold text-gray-900">
          User Management
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View, search and manage registered user accounts.
        </p>
      </div>

      <UsersManagement />
    </AdminLayout>
  );
}
