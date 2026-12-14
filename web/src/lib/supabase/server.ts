import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { isDemo } from "../demo";
import type { Database } from "./database.types";
import { createDemoClient } from "./demo-client";

/**
 * For Server Components, Server Actions and Route Handlers. Reads the
 * session from request cookies; writes (token refresh) are buffered and
 * best-effort here -- the proxy (web/src/proxy.ts) is what actually keeps
 * the session cookie fresh across requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  // Demo mode: no Supabase project. io() stands in for the network round-trip
  // a real client makes, so Next keeps treating what follows as request-time
  // work (the demo data's timestamps are relative to "now").
  if (isDemo) {
    await io();
    return createDemoClient();
  }

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component, which can't set cookies.
            // Fine as long as the proxy is refreshing sessions.
          }
        },
      },
    }
  );
}
