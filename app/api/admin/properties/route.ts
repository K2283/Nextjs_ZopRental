
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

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
  created_at: Date;
}

interface CountRow extends RowDataPacket {
  total: number;
}

async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      ),
    };
  }

  if (user.role !== "ADMIN") {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Admin permission required." },
        { status: 403 }
      ),
    };
  }

  return { user, response: null };
}

// GET: List all properties, including unavailable properties
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const params = request.nextUrl.searchParams;

    const search = (params.get("search") || "").trim();
    const city = (params.get("city") || "All").trim();
    const status = (params.get("status") || "ALL").toUpperCase();
    const sort = params.get("sort") || "default";

    const rawPage = Number(params.get("page") || 1);
    const rawLimit = Number(params.get("limit") || 10);

    const page =
      Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

    const limit =
      Number.isSafeInteger(rawLimit) && rawLimit > 0
        ? Math.min(rawLimit, 100)
        : 10;

    if (
      search.length > 150 ||
      city.length > 100 ||
      !["ALL", "AVAILABLE", "UNAVAILABLE"].includes(status) ||
      !["default", "low-high", "high-low"].includes(sort)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid filter parameters." },
        { status: 400 }
      );
    }

    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (search) {
      conditions.push("(title LIKE ? OR city LIKE ? OR address LIKE ?)");
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (city !== "All") {
      conditions.push("city = ?");
      values.push(city);
    }

    if (status === "AVAILABLE") {
      conditions.push("is_available = TRUE");
    } else if (status === "UNAVAILABLE") {
      conditions.push("is_available = FALSE");
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const orderBy =
      sort === "low-high"
        ? "monthly_rent ASC, id DESC"
        : sort === "high-low"
          ? "monthly_rent DESC, id DESC"
          : "created_at DESC, id DESC";

    const offset = (page - 1) * limit;

    const [countRows] = await pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS total
       FROM properties ${whereClause}`,
      values
    );

    const [properties] = await pool.execute<PropertyRow[]>(
      `SELECT
         id, title, city, address, monthly_rent,
         bedrooms, bathrooms, description,
         is_available, created_at
       FROM properties
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    const [cityRows] = await pool.execute<RowDataPacket[]>(
      `SELECT DISTINCT city
       FROM properties
       ORDER BY city ASC`
    );

    const totalProperties = Number(countRows[0].total);

    return NextResponse.json({
      success: true,
      properties,
      cities: cityRows.map((row) => String(row.city)),
      pagination: {
        currentPage: page,
        limit,
        totalProperties,
        totalPages: Math.ceil(totalProperties / limit),
      },
    });
  } catch (error) {
    console.error("Admin properties GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch properties." },
      { status: 500 }
    );
  }
}

// POST: Add a property
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (auth.response) return auth.response;

    const body = await request.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const address =
      typeof body.address === "string" ? body.address.trim() : "";
    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const rent = Number(body.monthly_rent);
    const bedrooms = Number(body.bedrooms);
    const bathrooms = Number(body.bathrooms);

    const isAvailable =
      body.is_available === undefined ? true : body.is_available;

    if (
      !title || title.length > 200 ||
      !city || city.length > 100 ||
      !address || address.length > 255 ||
      !description ||
      description.length > 5000 ||
      !Number.isFinite(rent) || rent <= 0 ||
      !Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 100 ||
      !Number.isInteger(bathrooms) || bathrooms < 0 || bathrooms > 100 ||
      typeof isAvailable !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid property details." },
        { status: 400 }
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO properties
       (title, city, address, monthly_rent, bedrooms, bathrooms,
        description, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        city,
        address,
        rent,
        bedrooms,
        bathrooms,
        description,
        isAvailable ? 1 : 0,
      ]
    );

    revalidateTag("properties", "max");

    return NextResponse.json(
      {
        success: true,
        message: "Property added successfully.",
        propertyId: result.insertId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin property POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add property." },
      { status: 500 }
    );
  }
}
