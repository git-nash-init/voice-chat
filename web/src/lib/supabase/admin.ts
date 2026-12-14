import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { isDemo } from "../demo";
import type { Database } from "./database.types";
import { createDemoClient } from "./demo-client";

/**
 * Service-role client -- bypasses RLS entirely. Server-only, never import
 * from a Client Component. Used only for operations RLS can't express:
 * forcing sign-out on account deletion, and the admin user list (auth.users
 * isn't queryable via the regular client even for admins).
 *
 * Returns null if SUPABASE_SERVICE_ROLE_KEY isn't set -- that key can't be
 * fetched via MCP (correctly locked down) and must be pasted into
 * web/.env.local by hand from the Supabase dashboard. Callers must handle
 * the null case rather than assume this always works.
 */
export function createAdminClient() {
  if (isDemo) return createDemoClient();

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) return null;

  return createSupabaseJsClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
