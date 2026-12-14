import { redirect } from "next/navigation";
import { isDemo } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import { CallClient } from "./CallClient";

// Genuinely dynamic: reads the session via cookies() on every request. The
// proxy's redirect is a UX convenience, not the real boundary -- this is the
// defense-in-depth re-check (same pattern as the other protected pages).
export const instant = false;

export default async function CallPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/call");

  return <CallClient characterSlug="saanvi" characterName="Saanvi" demo={isDemo} />;
}
