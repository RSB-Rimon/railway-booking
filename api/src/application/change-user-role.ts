import { isUserRole } from "../modules/identity/user.domain.ts";
import type { ManagedUser } from "../modules/identity/user.repository.ts";
import { updateUserRole } from "../modules/identity/user.repository.ts";

export type ChangeUserRoleResult =
  | { kind: "updated"; user: ManagedUser }
  | { kind: "not-found" }
  | { kind: "invalid-role" };

export async function changeUserRole(
  userId: string,
  requestedRole: unknown,
): Promise<ChangeUserRoleResult> {
  if (!isUserRole(requestedRole)) {
    return { kind: "invalid-role" };
  }

  const user = await updateUserRole(userId, requestedRole);

  return user ? { kind: "updated", user } : { kind: "not-found" };
}
