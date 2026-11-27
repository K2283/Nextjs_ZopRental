


"use client";

import { useCallback, useEffect, useState } from "react";

interface User {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  is_active: number | boolean;
  created_at: string;
}

interface Pagination {
  currentPage: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
}

interface UsersResponse {
  success: boolean;
  message?: string;
  users: User[];
  pagination: Pagination;
}

const INITIAL_PAGINATION: Pagination = {
  currentPage: 1,
  limit: 10,
  totalUsers: 0,
  totalPages: 0,
};

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(INITIAL_PAGINATION);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const activeUsers = users.filter((user) => Boolean(user.is_active)).length;
  const inactiveUsers = users.length - activeUsers;

  const fetchUsers = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          search,
          role,
          page: String(pagination.currentPage),
          limit: String(pagination.limit),
        });

        const response = await fetch(
          `/api/admin/users?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal,
          }
        );

        const data: UsersResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch users.");
        }

        setUsers(data.users);
        setPagination(data.pagination);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [search, role, pagination.currentPage, pagination.limit]
  );

  // Fetch users when search, role or page changes.
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      void fetchUsers(controller.signal);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchUsers]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const handleRoleChange = (value: string) => {
    setRole(value);
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const handleStatusChange = async (user: User) => {
    const isCurrentlyActive = Boolean(user.is_active);
    const newStatus = !isCurrentlyActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`
    );

    if (!confirmed) return;

    setUpdatingId(user.id);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: user.id,
          is_active: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update account.");
      }

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update user account."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">

      {/* USER STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Users
          </p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {pagination.totalUsers.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Active Users (Current Page)
          </p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {activeUsers}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Inactive Users (Current Page)
          </p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {inactiveUsers}
          </h2>
        </div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Registered Users
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search and manage user accounts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchUsers()}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <label
              htmlFor="user-search"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Search Users
            </label>

            <input
              id="user-search"
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="role-filter"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Filter by Role
            </label>

            <select
              id="role-filter"
              value={role}
              onChange={(event) => handleRoleChange(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">All Roles</option>
              <option value="USER">Users</option>
              <option value="ADMIN">Admins</option>
            </select>
          </div>
        </div>
      </section>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* USERS TABLE */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            User Accounts
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-medium text-gray-700">
              No users found.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Joined Date</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {users.map((user) => {
                  const isActive = Boolean(user.is_active);
                  const isUpdating = updatingId === user.id;

                  return (
                    <tr
                      key={user.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {user.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            user.role === "ADMIN"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        {user.role === "USER" ? (
                          <button
                            type="button"
                            onClick={() => void handleStatusChange(user)}
                            disabled={isUpdating}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              isActive
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-green-600 hover:bg-green-700"
                            }`}
                          >
                            {isUpdating
                              ? "Updating..."
                              : isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Admin account
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
            {" · "}
            {pagination.totalUsers} users
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  currentPage: previous.currentPage - 1,
                }))
              }
              disabled={pagination.currentPage <= 1 || loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  currentPage: previous.currentPage + 1,
                }))
              }
              disabled={
                pagination.currentPage >= pagination.totalPages || loading
              }
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
