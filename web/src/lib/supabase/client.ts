import { createBrowserClient } from "@supabase/ssr";
import { isDemo } from "../demo";
import type { Database } from "./database.types";
import { createDemoClient } from "./demo-client";

export function createClient() {
  if (isDemo) return createDemoClient();

  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
