export type Id = string;

export interface User {
  _id: Id;
  name: string;
  email: string;
  role: string;
  workspaceId?: Id | null;
  currentWorkspace?: Id | null;
  avatar?: string;
}

export interface Workspace {
  _id: Id;
  name: string;
  owner: User | Id;
  members: { user: User | Id; role: "owner" | "admin" | "member" }[];
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  _id: Id;
  workspace: Id;
  name: string;
  parent: Id | null;
}

export interface Doc {
  _id: Id;
  workspace: Id;
  folder: Id | null;
  title: string;
  content: string;
  lastEditedBy?: User | Id | null;
  versions?: { content: string; editedBy: Id; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface Channel {
  _id: Id;
  workspace: Id;
  name?: string;
  type: "channel" | "dm";
  participants?: User[];
}

export interface ChatMessage {
  _id: Id;
  workspace: Id;
  channel: Id;
  sender: User | Id;
  content: string;
  createdAt: string;
}

export interface Task {
  _id: Id;
  workspace: Id;
  title: string;
  description?: string;
  assignedTo: User[];
  status: "todo" | "in_progress" | "done";
  order: number;
  createdBy: User | Id;
}

export interface NotificationItem {
  _id: Id;
  type: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}
