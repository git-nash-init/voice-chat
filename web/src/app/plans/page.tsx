"use cache";

import { ComingSoon } from "@/components/ComingSoon";

export default async function PlansPage() {
  return (
    <ComingSoon
      title="Plans aren't set yet"
      body="This will be a display-only pricing page -- no payment integration in the first release. Pricing hasn't been decided."
    />
  );
}
