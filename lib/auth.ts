
import "server-only";

import { cookies } from "next/headers";
import { createHash } from "crypto";
import pool from "@/lib/db";
import type { RowDataPacket } from "mysql2";

interface SessionUser extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  role: string;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("rentease_session")?.value;

  if (!sessionToken) {
    return null;
  }

  const tokenHash = createHash("sha256")
    .update(sessionToken)
    .digest("hex");

  try {
    const [rows] = await pool.execute<SessionUser[]>(
      `SELECT
         u.id,
         u.name,
         u.email,
         u.role
       FROM sessions s
       INNER JOIN users u ON s.user_id = u.id
       WHERE s.token_hash = ?
         AND s.expires_at > CURRENT_TIMESTAMP
         AND s.last_activity_at >
          DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 MINUTE)
         AND u.is_active = TRUE
       LIMIT 1`,
      [tokenHash]
    );

    if (rows.length === 0) {
      await pool.execute(
        "DELETE FROM sessions WHERE token_hash = ?",
        [tokenHash]
      );

      cookieStore.delete("rentease_session");
      return null;
    }

    // Update the user's last activity time
    await pool.execute(
      `UPDATE sessions
       SET last_activity_at = CURRENT_TIMESTAMP
       WHERE token_hash = ?`,
      [tokenHash]
    );

    const user = rows[0];

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    console.error("Current user validation error:", error);
    throw error;
  }
}
