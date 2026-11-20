

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "crypto";
import pool from "@/lib/db";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("rentease_session")?.value;

    // Delete the session from the database
    if (sessionToken) {
      const tokenHash = createHash("sha256")
        .update(sessionToken)
        .digest("hex");

      await pool.execute(
        "DELETE FROM sessions WHERE token_hash = ?",
        [tokenHash]
      );
    }

    // Remove the session cookie from the browser
    cookieStore.delete("rentease_session");

    return NextResponse.json(
      {
        success: true,
        message: "Logout successful",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Logout failed",
      },
      { status: 500 }
    );
  }
}
