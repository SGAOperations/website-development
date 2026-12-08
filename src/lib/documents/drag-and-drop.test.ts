import { describe, it, expect } from "vitest";
import { getDropMove, type DocumentDragData, type FolderDropData } from "./drag-and-drop";

const doc = (folderId: number | null): DocumentDragData => ({
  type: "document",
  id: 7,
  name: "Home",
  folderId,
});

const folder = (folderId: number | null): FolderDropData => ({ type: "folder", folderId });

describe("getDropMove", () => {
  it("moves a document into a different folder", () => {
    expect(getDropMove(doc(1), folder(2))).toEqual({
      id: 7,
      name: "Home",
      fromFolderId: 1,
      toFolderId: 2,
    });
  });

  it("moves a document from a folder up to the root", () => {
    expect(getDropMove(doc(1), folder(null))).toMatchObject({ fromFolderId: 1, toFolderId: null });
  });

  it("moves a document from the root into a folder", () => {
    expect(getDropMove(doc(null), folder(3))).toMatchObject({ fromFolderId: null, toFolderId: 3 });
  });

  it("does nothing when the document is already in that folder", () => {
    expect(getDropMove(doc(4), folder(4))).toBeNull();
    expect(getDropMove(doc(null), folder(null))).toBeNull();
  });

  it("does nothing when the target is not a folder", () => {
    expect(getDropMove(doc(1), { type: "document", id: 2, name: "x", folderId: null })).toBeNull();
    expect(getDropMove(doc(1), null)).toBeNull();
    expect(getDropMove(doc(1), undefined)).toBeNull();
  });

  it("does nothing when the source is not a document", () => {
    expect(getDropMove(folder(1), folder(2))).toBeNull();
    expect(getDropMove(null, folder(2))).toBeNull();
  });
});
