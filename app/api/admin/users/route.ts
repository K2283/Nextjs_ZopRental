

import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  is_active: number | boolean;
  created_at: Date;
}

interface CountRow extends RowDataPacket {
  total: number;
}

// GET: Fetch users with search, role filter and pagination
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    if (currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const search = (searchParams.get("search") || "").trim();
    const requestedRole = (
      searchParams.get("role") || "ALL"
    ).toUpperCase();

    if (!["ALL", "USER", "ADMIN"].includes(requestedRole)) {
      return NextResponse.json(
        { success: false, message: "Invalid role filter." },
        { status: 400 }
      );
    }

    const role = requestedRole;

    const requestedPage = Number(searchParams.get("page") || 1);
    const requestedLimit = Number(searchParams.get("limit") || 10);

    const page =
      Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const limit =
      Number.isSafeInteger(requestedLimit) && requestedLimit > 0
        ? Math.min(requestedLimit, 50)
        : 10;

    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (search) {
      conditions.push("(name LIKE ? OR email LIKE ?)");
      values.push(`%${search}%`, `%${search}%`);
    }

    if (role !== "ALL") {
      conditions.push("role = ?");
      values.push(role);
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const [countRows] = await pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total
       FROM users
       ${whereClause}`,
      values
    );

    const [users] = await pool.execute<UserRow[]>(
      `SELECT
         id,
         name,
         email,
         role,
         is_active,
         created_at
       FROM users
       ${whereClause}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    const totalUsers = Number(countRows[0].total);

    return NextResponse.json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        limit,
        totalUsers,
        totalPages: Math.ceil(totalUsers / limit),
      },
    });
  } catch (error) {
    console.error("Admin users GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch users." },
      { status: 500 }
    );
  }
}

// PATCH: Activate or deactivate normal USER accounts
export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    if (currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const id = Number(body.id);
    const isActive = body.is_active;

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof isActive !== "boolean"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user ID or account status.",
        },
        { status: 400 }
      );
    }

    // Only normal USER accounts can be managed here.
    const [targetRows] = await pool.execute<UserRow[]>(
      `SELECT id, name, email, role, is_active, created_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (targetRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    if (targetRows[0].role !== "USER") {
      return NextResponse.json(
        {
          success: false,
          message: "Admin accounts must be managed separately.",
        },
        { status: 403 }
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE users
       SET is_active = ?
       WHERE id = ? AND role = 'USER'`,
      [isActive ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "User status was not updated." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: isActive
        ? "User account activated successfully."
        : "User account deactivated successfully.",
    });
  } catch (error) {
    console.error("Admin users PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update user account." },
      { status: 500 }
    );
  }
}
