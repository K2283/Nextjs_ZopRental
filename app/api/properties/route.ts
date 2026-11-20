
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getProperties } from "@/lib/properties";
import pool from "@/lib/db";
import type { ResultSetHeader } from "mysql2";

// export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const properties = await getProperties();
    return NextResponse.json({
      success: true,
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch properties" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    const monthlyRent = Number(body.monthly_rent);
    if (!Number.isInteger(id) || id <= 0 || !Number.isFinite(monthlyRent) || monthlyRent <= 0){
      return NextResponse.json(
        { success: false, message: "Invalid property ID or rent" },
        { status: 400 }
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(`UPDATE properties SET monthly_rent = ? WHERE id = ?`,[monthlyRent, id]);
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Property not found" },
        { status: 404 }
      );
    }

    revalidateTag("properties", "max");
    return NextResponse.json({
      success: true,
      message: "Rent updated and property cache marked for revalidation",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Unable to update property" },
      { status: 500 }
    );
  }
}