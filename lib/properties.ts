import "server-only";

import pool from "./db";

export interface Property {
  id: number;
  title: string;
  city: string;
  address: string;
  monthly_rent: string;
  bedrooms: number;
  bathrooms: number;
  description: string | null;
}

export async function getProperties(): Promise<Property[]> {
  const [rows] = await pool.execute(`SELECT id, title, city, address, monthly_rent, bedrooms,
                 bathrooms, description FROM properties WHERE is_available = TRUE ORDER BY created_at DESC`);
  return rows as Property[];
}