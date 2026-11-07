"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Bump this and prompt re-consent if the terms materially change.
const CONSENT_VERSION = "2026-11-07";

function calculateAge(dobString: string): number | null {
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export type SignUpState = { error: string | null; pendingConfirmation?: boolean };

export async function signUpAction(
  _prevState: SignUpState,
  formData: FormData
): Promise<SignUpState> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const displayName = String(formData.get("displayName") || "");
  const dateOfBirth = String(formData.get("dateOfBirth") || "");
  const consent = formData.get("consent") === "on";

  if (!email || !password || !displayName || !dateOfBirth) {
    return { error: "All fields are required." };
  }
  if (!consent) {
    return { error: "You must agree to the terms to continue." };
  }

  // Age check happens before signUp is ever called -- Supabase has no
  // native age gate, so this stays entirely app-level. Still
  // self-declared DOB, not verified against an ID -- logged as an open
  // item, not something this closes.
  const age = calculateAge(dateOfBirth);
  if (age === null) {
    return { error: "Enter a valid date of birth." };
  }
  if (age < 18) {
    return { error: "You must be 18 or older to create an account." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        date_of_birth: dateOfBirth,
        age_verification_method: "self_declared_dob",
        consent_version: CONSENT_VERSION,
      },
    },
  });

  if (error) return { error: error.message };
  if (!data.user) return { error: "Sign up failed. Please try again." };

  if (!data.session) {
    // Email confirmation is required before a session exists.
    return { error: null, pendingConfirmation: true };
  }

  redirect("/dashboard");
}

export async function signInAction(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/dashboard");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: "Incorrect email or password." };

  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
