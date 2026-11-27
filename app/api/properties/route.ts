
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getPaginatedProperties } from "@/lib/properties";
import pool from "@/lib/db";
import type { ResultSetHeader } from "mysql2";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);
    const city = searchParams.get("city") ?? "All";
    const search = searchParams.get("search") ?? "";
    const sort = searchParams.get("sort") ?? "default";

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100 ||
      city.length > 100 ||
      search.length > 150 ||
      !["default", "low-high", "high-low"].includes(sort)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination or filter parameters",
        },
        { status: 400 }
      );
    }

    const result = await getPaginatedProperties(
      page,
      limit,
      city,
      search,
      sort
    );

    return NextResponse.json({
      success: true,
      data: result.data,
      cities: result.cities,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Properties API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch properties",
      },
      { status: 500 }
    );
  }
}


export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first",
        },
        { status: 401 }
      );
    }

    //Allow ADMIN users
    if (user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Admin permission required.",
        },
        { status: 403 }
      );
    }

    //Validates req body
    const body = await request.json();
    const id = Number(body.id);
    const monthlyRent = Number(body.monthly_rent);
    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !Number.isFinite(monthlyRent) ||
      monthlyRent <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid property ID or rent",
        },
        { status: 400 }
      );
    }

    //Update property rent
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE properties
       SET monthly_rent = ?
       WHERE id = ?`,
      [monthlyRent, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Property not found",
        },
        { status: 404 }
      );
    }

    //Revalidate property cache
    revalidateTag("properties", "max");
    return NextResponse.json({
      success: true,
      message: "Property rent updated successfully",
    });
  } catch (error) {
    console.error("Property Update Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to update property",
      },
      { status: 500 }
    );
  }
}