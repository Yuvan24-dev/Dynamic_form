import { cookies } from "next/headers";

const OWNER_COOKIE = "dynamic_form_owner";

// The cookie is created by middleware. Server Components only read it.
export async function getOwnerId() {
  const store = await cookies();
  const ownerId = store.get(OWNER_COOKIE)?.value;
  if (!ownerId) throw new Error("OWNER_SESSION_REQUIRED");
  return ownerId;
}

export async function requireOwner() {
  return getOwnerId();
}
