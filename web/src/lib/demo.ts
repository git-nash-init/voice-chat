// Demo mode: the site is running without a Supabase project (e.g. a public
// preview deployment with no backend keys). The Supabase client factories then
// return a stand-in that serves the sample account in ./demo-data.ts, the proxy
// lets every request through, and the call screen stays idle. With both
// variables set this is false and nothing about the real paths changes.
export const isDemo =
  !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
