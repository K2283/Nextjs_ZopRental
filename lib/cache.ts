
import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getPaginatedProperties } from "@/lib/properties";

export async function getCachedPaginatedProperties(
  page = 1,
  limit = 10,
  city = "All",
  search = "",
  sortOrder = "default"
) {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 120,
    expire: 3600,
  });

  cacheTag("properties");

  return getPaginatedProperties(
    page,
    limit,
    city,
    search,
    sortOrder
  );
}
