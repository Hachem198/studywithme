/**
 * User directory. Calls the repository. Does not touch req or res.
 * Names only: the share picker does not receive emails or password hashes.
 */
import { findUserNameRecordsByIds, listUserNameRecords } from "./repository";

export type UserName = {
  id: number;
  name: string;
};

export async function listUsers(): Promise<UserName[]> {
  return listUserNameRecords();
}

export async function findUsersByIds(ids: number[]): Promise<UserName[]> {
  return findUserNameRecordsByIds(ids);
}
