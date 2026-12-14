import { headers } from "next/headers";
import { getSiteUrl } from "@/lib/supabase/config";

/** Origen absoluto de la petición, usado en enlaces de confirmación y recuperación. */
export async function getRequestOrigin(): Promise<string> {
  try {
    const headerList = await headers();
    const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
    if (!host) return getSiteUrl();
    const proto =
      headerList.get("x-forwarded-proto") ??
      (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
    return `${proto}://${host}`;
  } catch {
    return getSiteUrl();
  }
}
