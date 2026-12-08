import type { Data } from "@puckeditor/core";

export type Version = {
  id: number;
  documentId: number;
  versionName: string;
  author: string | null;
  createdAt: Date;
};

export type ActionResult<T = void> = { success: true; data: T } | { success: false; error: string };

export type CreateDocumentInput = {
  name: string;
  content?: Data;
  folderId?: number | null;
};

export type SaveVersionInput = {
  documentId: number;
  content: Data;
  versionName?: string;
};

export type RenameVersionInput = {
  documentId: number;
  versionId: number;
  versionName: string;
};

export type PublishVersionInput = {
  documentId: number;
  versionId: number;
};

export type CreateRouteInput = {
  path: string;
  documentId: number;
  parentId?: number;
};

export type UpdateRouteInput = {
  id: number;
  path: string;
  documentId: number;
};

export type MoveRouteInput = {
  id: number;
  newParentId: number | null;
};

export type DeleteRouteInput = {
  id: number;
};

export type RenameInput = {
  id: number;
  name: string;
};

export type DeleteMediaInput = {
  id: number;
};

export type ArchiveDocumentInput = {
  id: number;
};

export type DuplicateDocumentInput = {
  id: number;
  name: string;
};

export type CreateFolderInput = {
  name: string;
  parentId?: number | null;
};

export type RenameFolderInput = {
  id: number;
  name: string;
};

export type MoveFolderInput = {
  id: number;
  parentId: number | null;
};

export type DeleteFolderInput = {
  id: number;
};

export type MoveDocumentInput = {
  id: number;
  folderId: number | null;
};

/**
 * Input for `renameMediaAction`. Both fields are optional so the client only
 * sends what changed.
 *
 * `fileName` is the file name WITHOUT its extension. The server re-attaches
 * the extension from the stored record and never accepts one from the client.
 *
 * Separate from `RenameInput`, which documents still use.
 */
export type RenameMediaInput = {
  id: number;
  name?: string;
  fileName?: string;
};
