
import "server-only";

import pool from "./db";
import type { RowDataPacket } from "mysql2";

export interface Property {
  id: number;
  title: string;
  city: string;
  address: string;
  monthly_rent: number;
  bedrooms: number;
  bathrooms: number;
  description: string | null;
}

export interface PaginationResult {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PropertiesResult {
  data: Property[];
  cities: string[];
  pagination: PaginationResult;
}

interface CountRow extends RowDataPacket {
  totalRecords: number;
}

interface CityRow extends RowDataPacket {
  city: string;
}

export async function getProperties(): Promise<Property[]> {
  const [rows] = await pool.execute(
    `SELECT id, title, city, address, monthly_rent,
            bedrooms, bathrooms, description
     FROM properties
     WHERE is_available = TRUE
     ORDER BY created_at DESC`
  );

  return rows as Property[];
}

export async function getPaginatedProperties(
  page = 1,
  limit = 10,
  city = "All",
  search = "",
  sortOrder = "default"
): Promise<PropertiesResult> {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Invalid page number");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Invalid page limit");
  }

  if (!["default", "low-high", "high-low"].includes(sortOrder)) {
    throw new Error("Invalid sort order");
  }

  const offset = (page - 1) * limit;
  const conditions: string[] = ["is_available = TRUE"];
  const values: (string | number)[] = [];

  if (city !== "All") {
    conditions.push("city = ?");
    values.push(city);
  }

  const searchTerm = search.trim();

  if (searchTerm) {
    conditions.push(
      "(title LIKE ? OR city LIKE ? OR address LIKE ?)"
    );

    const searchValue = `%${searchTerm}%`;
    values.push(searchValue, searchValue, searchValue);
  }

  const whereClause = conditions.join(" AND ");

  // Count only the records matching the selected filters.
  const [countRows] = await pool.execute<CountRow[]>(
    `SELECT COUNT(*) AS totalRecords
     FROM properties
     WHERE ${whereClause}`,
    values
  );

  const totalRecords = Number(countRows[0].totalRecords);
  const totalPages = Math.ceil(totalRecords / limit);

  // Load every available city for the filter dropdown.
  const [cityRows] = await pool.execute<CityRow[]>(
    `SELECT DISTINCT city
     FROM properties
     WHERE is_available = TRUE
     ORDER BY city ASC`
  );

  // Only use predefined SQL sort expressions.
  let orderClause = "created_at DESC, id DESC";

  if (sortOrder === "low-high") {
    orderClause = "monthly_rent ASC, created_at DESC, id DESC";
  } else if (sortOrder === "high-low") {
    orderClause = "monthly_rent DESC, created_at DESC, id DESC";
  }

  const [rows] = await pool.execute(
    `SELECT id, title, city, address, monthly_rent,
            bedrooms, bathrooms, description
     FROM properties
     WHERE ${whereClause}
     ORDER BY ${orderClause}
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  return {
    data: rows as Property[],
    cities: cityRows.map((row) => row.city),
    pagination: {
      page,
      limit,
      totalRecords,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  };
}
