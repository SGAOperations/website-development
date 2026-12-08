// data a draggable document card carries
export type DocumentDragData = {
  type: "document";
  id: number;
  name: string;
  folderId: number | null;
};

// data a drop target carries: the folder to move into (null = root)
// used by both folder cards and breadcrumbs
export type FolderDropData = {
  type: "folder";
  folderId: number | null;
};

export type DropMove = {
  id: number;
  name: string;
  fromFolderId: number | null;
  toFolderId: number | null;
};

function isDocumentDragData(data: unknown): data is DocumentDragData {
  return (
    typeof data === "object" && data !== null && (data as { type?: unknown }).type === "document"
  );
}

function isFolderDropData(data: unknown): data is FolderDropData {
  return (
    typeof data === "object" && data !== null && (data as { type?: unknown }).type === "folder"
  );
}

/**
 * The action a drop performs, null if it should do nothing.
 * @param sourceData data of the dragged item; a move needs DocumentDragData
 * @param targetData data of the drop target, or undefined if dropped on
 *   nothing; a move needs a FolderDropData
 * @returns The document move, or null if the source isn't a document, the
 *   target isn't a folder drop target, or the document is already in that folder.
 */
export function getDropMove(sourceData: unknown, targetData: unknown): DropMove | null {
  if (!isDocumentDragData(sourceData) || !isFolderDropData(targetData)) return null;
  if (sourceData.folderId === targetData.folderId) return null;
  return {
    id: sourceData.id,
    name: sourceData.name,
    fromFolderId: sourceData.folderId,
    toFolderId: targetData.folderId,
  };
}
