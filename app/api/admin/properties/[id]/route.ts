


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

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function authorizeAdmin() {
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

// GET: Fetch one property for editing
export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorizeAdmin();
    if (auth.response) return auth.response;

    const { id: rawId } = await params;
    const id = Number(rawId);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid property ID." },
        { status: 400 }
      );
    }

    const [rows] = await pool.execute<PropertyRow[]>(
      `SELECT
         id, title, city, address, monthly_rent,
         bedrooms, bathrooms, description,
         is_available, created_at
       FROM properties
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Property not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      property: rows[0],
    });
  } catch (error) {
    console.error("Admin property GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch property." },
      { status: 500 }
    );
  }
}

// PATCH: Update property details
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorizeAdmin();
    if (auth.response) return auth.response;

    const { id: rawId } = await params;
    const id = Number(rawId);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid property ID." },
        { status: 400 }
      );
    }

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
    const isAvailable = body.is_available;

    if (
      !title || title.length > 200 ||
      !city || city.length > 100 ||
      !address || address.length > 255 ||
      !description || description.length > 5000 ||
      !Number.isFinite(rent) || rent <= 0 ||
      !Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 100 ||
      !Number.isInteger(bathrooms) || bathrooms < 0 || bathrooms > 100 ||
      typeof isAvailable !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid property details." },
        { status: 400 }
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE properties
       SET title = ?,
           city = ?,
           address = ?,
           monthly_rent = ?,
           bedrooms = ?,
           bathrooms = ?,
           description = ?,
           is_available = ?
       WHERE id = ?`,
      [
        title,
        city,
        address,
        rent,
        bedrooms,
        bathrooms,
        description,
        isAvailable ? 1 : 0,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.execute<RowDataPacket[]>(
        "SELECT id FROM properties WHERE id = ? LIMIT 1",
        [id]
      );

      if (existing.length === 0) {
        return NextResponse.json(
          { success: false, message: "Property not found." },
          { status: 404 }
        );
      }
    }

    revalidateTag("properties", "max");

    return NextResponse.json({
      success: true,
      message: "Property updated successfully.",
    });
  } catch (error) {
    console.error("Admin property PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update property." },
      { status: 500 }
    );
  }
}

// DELETE: Delete a property
export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = await authorizeAdmin();
    if (auth.response) return auth.response;

    const { id: rawId } = await params;
    const id = Number(rawId);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid property ID." },
        { status: 400 }
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM properties WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Property not found." },
        { status: 404 }
      );
    }

    revalidateTag("properties", "max");

    return NextResponse.json({
      success: true,
      message: "Property deleted successfully.",
    });
  } catch (error) {
    console.error("Admin property DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete property." },
      { status: 500 }
    );
  }
}
