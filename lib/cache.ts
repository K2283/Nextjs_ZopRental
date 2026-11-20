import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getProperties } from "./properties";

export async function getCachedProperties() {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 60,
    expire: 3600,
  });

  cacheTag("properties");

  return getProperties();
}