export type Role = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthSession {
  accessToken: string;
  user: User;
}

export interface Subject {
  id: string;
  title: string;
  description: string;
  coverPath: string | null;
  createdAt: string;
}

export type EntryKind = 'note' | 'file' | 'reminder' | 'session' | 'knowledge';

export type ShareScope = 'user' | 'group' | 'everyone';

export interface ShareRecipient {
  id: string;
  name: string;
}

export interface EntryShare {
  scope: ShareScope;
  recipients: ShareRecipient[];
}

export interface Entry {
  id: string;
  subjectId: string;
  authorId: string;
  authorName: string;
  kind: EntryKind;
  title: string;
  body: string | null;
  filePath: string | null;
  fileMime: string | null;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  share: EntryShare | null;
}

export interface DirectoryUser {
  id: string;
  name: string;
}

export type ShareDraft =
  | { scope: 'everyone' }
  | { scope: 'user' | 'group'; userIds: number[] };

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface EntryDraft {
  kind: EntryKind;
  title: string;
  body?: string;
  startsAt?: string;
  endsAt?: string;
  file?: File | null;
}

export interface EntryUpdate {
  title: string;
  body: string;
  startsAt: string | null;
  endsAt: string | null;
}
