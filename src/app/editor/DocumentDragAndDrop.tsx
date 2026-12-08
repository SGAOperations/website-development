"use client";

import type { ReactNode } from "react";
import { DragDropProvider, useDraggable, useDroppable } from "@dnd-kit/react";
import { FileText } from "lucide-react";
import type { DocumentDragData, FolderDropData } from "@/lib/documents/drag-and-drop";
import { cn } from "@/lib/utils";

export const dropTargetClass = "ring-2 ring-primary bg-primary/5";

export function DocumentDragDropProvider({ children }: { children: ReactNode }) {
  return <DragDropProvider>{children}</DragDropProvider>;
}

export function DraggableDocument({
  data,
  disabled,
  children,
}: {
  data: DocumentDragData;
  disabled: boolean;
  children: ReactNode;
}) {
  const { ref, isDragSource } = useDraggable({ id: `doc-${data.id}`, data, disabled });
  return (
    // lift on hover to hint that cards can be picked up. While dragged,
    // the card's slot becomes solid grey placeholder
    <div
      ref={ref}
      className={cn(
        "min-w-0 rounded-xl transition-[translate,box-shadow] duration-150",
        isDragSource ? "bg-muted" : !disabled && "hover:-translate-y-0.5 hover:shadow-md",
      )}
    >
      <div className={cn(isDragSource && "opacity-0")}>{children}</div>
    </div>
  );
}

export function DocumentDragPreview({ name }: { name: string }) {
  return (
    <div
      data-document-drag-preview
      className="flex w-48 items-center gap-2 rounded-lg bg-card px-3 py-2 text-xs font-medium shadow-lg ring-1 ring-foreground/10"
    >
      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
    </div>
  );
}

// breadcrumbs for parent folders are droppable so documents can be moved up from current folder
export function DroppableCrumb({
  folderId,
  name,
  onClick,
}: {
  folderId: number | null;
  name: string;
  onClick: () => void;
}) {
  const data: FolderDropData = { type: "folder", folderId };
  const { ref, isDropTarget } = useDroppable({ id: `crumb-${folderId ?? "root"}`, data });
  return (
    <button
      ref={ref}
      className={cn(
        "rounded px-1 text-muted-foreground hover:text-foreground hover:underline",
        isDropTarget && dropTargetClass,
      )}
      onClick={onClick}
    >
      {name}
    </button>
  );
}

/**
 * Called when a drop is accepted as a move, to fix the preview flying left. On drop,
 * dnd kit animates the preview, so we hide the preview and the card before the animation
 * starts, only for successful drops. Unsuccessful drops do not call this and still animate back.
 */
export function hideDropFeedback(sourceElement: Element | undefined) {
  for (const el of [document.querySelector("[data-document-drag-preview]"), sourceElement]) {
    if (el instanceof HTMLElement) el.style.opacity = "0";
  }
}
