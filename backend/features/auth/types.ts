/**
 * Shared auth shapes. The JWT never carries the role; the database does.
 */
export type UserRole = "admin" | "user";

export type PublicUser = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
};
