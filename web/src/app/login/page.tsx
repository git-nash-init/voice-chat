import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { LoginForms } from "./LoginForms";

// Genuinely dynamic -- reads searchParams and cookies()/auth, is the entry
// point into an authenticated session, must not be cached across users.
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string }>;
}) {
  const params = await searchParams;
  const initialMode = params.mode === "register" ? "signup" : "signin";
  const next = params.next || "/dashboard";

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <LoginForms initialMode={initialMode} next={next} />
      </main>
      <SiteFooter />
    </>
  );
}
