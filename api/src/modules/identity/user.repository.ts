import { db } from "../../config/db.ts";
import type { UserRole } from "./user.domain.ts";

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

const userCollection = db.collection<UserRecord>("user");

export async function updateUserRole(
  userId: string,
  role: UserRole,
): Promise<ManagedUser | null> {
  const result = await userCollection.updateOne(
    { _id: userId },
    { $set: { role, updatedAt: new Date() } },
  );

  if (result.matchedCount === 0) {
    return null;
  }

  const user = await userCollection.findOne(
    { _id: userId },
    { projection: { _id: 1, name: 1, email: 1, role: 1 } },
  );

  if (!user) {
    return null;
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
