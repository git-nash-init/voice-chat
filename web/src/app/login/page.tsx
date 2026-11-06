"use cache";

import { ComingSoon } from "@/components/ComingSoon";

export default async function LoginPage() {
  return (
    <ComingSoon
      title="Accounts aren't built yet"
      body="Login and registration need the backend (database, password hashing, age verification) that hasn't been built yet. For now you can try the voice demo without an account."
    />
  );
}
