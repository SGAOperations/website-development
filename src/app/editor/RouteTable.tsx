"use client";

import Link from "next/link";
import { Fragment, useMemo, useRef, useState, useTransition } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Plus,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import {
  createRouteAction,
  updateRouteAction,
  deleteRouteAction,
  moveRouteAction,
} from "../../lib/routes/actions";
import { buildRouteTree, joinRoutePath, type RouteTreeNode } from "../../lib/routes/tree";
import { getEditorUrl } from "../../lib/editor-url";
import { runAction } from "./runAction";
import { useDialogs } from "@/components/ui/dialog-provider";

type RouteRow = {
  id: number;
  path: string;
  documentId: number;
  documentName: string;
  parentId?: number | null;
};

type DocumentOption = {
  id: number;
  name: string;
};

function EditableRouteRow({
  defaultPath,
  defaultDocumentId,
  documents,
  isPending,
  parentId,
  parentPath,
  depth = 0,
  onSubmit,
  onCancel,
}: {
  defaultPath?: string;
  defaultDocumentId: number;
  documents: DocumentOption[];
  isPending: boolean;
  parentId?: number;
  parentPath?: string;
  depth?: number;
  onSubmit: (path: string, documentId: number, parentId?: number) => void;
  onCancel: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [documentId, setDocumentId] = useState(defaultDocumentId);

  function handleSubmit() {
    const enteredPath = inputRef.current?.value.trim();

    if (enteredPath) {
      const path = parentPath ? joinRoutePath(parentPath, enteredPath) : enteredPath;

      onSubmit(path, documentId, parentId);
    }
  }

  return (
    <tr className="border-t">
      <td className="py-1" style={{ paddingLeft: depth * 20 }}>
        <input
          ref={inputRef}
          defaultValue={defaultPath}
          placeholder="/path"
          autoFocus
          className="font-mono border rounded px-1 py-0.5 w-full"
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
            if (e.key === "Escape") onCancel();
          }}
        />
      </td>
      <td className="py-1">
        <select
          value={documentId}
          onChange={(e) => setDocumentId(parseInt(e.target.value, 10))}
          disabled={isPending}
          className="border rounded px-1 py-0.5"
        >
          {documents.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.name}
            </option>
          ))}
        </select>
      </td>
      <td className="py-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="text-gray-400 hover:text-green-600 disabled:opacity-60"
            title="Save"
          >
            <Check size={14} />
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="text-gray-400 hover:text-red-600 disabled:opacity-60"
            title="Cancel"
          >
            <X size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function RouteRowComponent({
  route,
  depth,
  hasChildren,
  expanded,
  isPending,
  isDragOver,
  documents,
  onToggle,
  onUpdate,
  onDelete,
  onAddChild,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  route: RouteRow;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  isPending: boolean;
  isDragOver: boolean;
  documents: DocumentOption[];
  onToggle: (id: number) => void;
  onUpdate: (id: number, path: string, documentId: number) => void;
  onDelete: (route: RouteRow) => void;
  onAddChild: (route: RouteRow) => void;
  onDragStart: (route: RouteRow) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, route: RouteRow) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, route: RouteRow) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <EditableRouteRow
        defaultPath={route.path}
        defaultDocumentId={route.documentId}
        documents={documents}
        isPending={isPending}
        depth={depth}
        onSubmit={(path, documentId) => {
          if (path !== route.path || documentId !== route.documentId) {
            onUpdate(route.id, path, documentId);
          }
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const isRoot = route.path === "/";

  return (
    <tr
      className={`border-t ${isDragOver ? "bg-blue-50 outline outline-1 outline-blue-400" : ""}`}
      draggable={!isRoot && !isPending}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(route.id));
        onDragStart(route);
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, route)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, route)}
    >
      <td className="py-1">
        <div className="flex items-center gap-1" style={{ paddingLeft: depth * 20 }}>
          <span
            className={`text-gray-300 ${isRoot ? "invisible" : "cursor-grab"}`}
            title="Drag to move"
          >
            <GripVertical size={14} />
          </span>
          {hasChildren ? (
            <button
              type="button"
              onClick={() => onToggle(route.id)}
              aria-label={expanded ? "Collapse" : "Expand"}
              aria-expanded={expanded}
              className="text-gray-500 hover:text-gray-900"
            >
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <span className="inline-block w-[14px]" />
          )}
          <span className="font-mono">{route.path}</span>
        </div>
      </td>
      <td className="py-1">
        <Link
          href={getEditorUrl(route.documentId, route.documentName)}
          className="text-blue-500 hover:underline"
        >
          {route.documentName}
        </Link>
      </td>

      <td className="py-1">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => setEditing(true)}
            disabled={isPending}
            title="Edit route"
            className="text-gray-400 hover:text-gray-700 disabled:opacity-60"
          >
            <SquarePen size={14} />
          </button>

          <button
            type="button"
            onClick={() => onAddChild(route)}
            disabled={isPending}
            title="Add child route"
            className="inline-flex items-center gap-0.5 whitespace-nowrap text-gray-400 hover:text-blue-600 disabled:opacity-60"
          >
            <Plus size={14} />
            Child
          </button>

          <button
            type="button"
            onClick={() => onDelete(route)}
            disabled={isPending}
            title="Delete route"
            className="text-gray-400 hover:text-red-600 disabled:opacity-60"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export function RouteTable({
  routes: initialRoutes,
  documents,
}: {
  routes: RouteRow[];
  documents: DocumentOption[];
}) {
  const [isPending, startTransition] = useTransition();
  const [creating, setCreating] = useState(false);
  const [creatingChildOf, setCreatingChildOf] = useState<number | null>(null);
  const [routes, setRoutes] = useState(initialRoutes);
  const { confirm, alert } = useDialogs();
  const tree = useMemo(() => buildRouteTree(routes), [routes]);
  // Start open one level down: top-level routes are expanded, so their children show collapsed.
  const [expanded, setExpanded] = useState<Set<number>>(
    () => new Set(buildRouteTree(initialRoutes).map((r) => r.id)),
  );
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | "top" | null>(null);

  function toggle(id: number) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function canDropOn(targetId: number | null) {
    if (draggingId === null) return false;
    if (targetId === draggingId) return false;
    const dragged = routes.find((r) => r.id === draggingId);
    if (!dragged) return false;
    if (targetId === null) return dragged.path.lastIndexOf("/") > 0;
    const target = routes.find((r) => r.id === targetId)!;
    return !target.path.startsWith(`${dragged.path}/`);
  }

  function handleMove(id: number, newParentId: number | null) {
    startTransition(async () => {
      const result = await runAction(moveRouteAction({ id, newParentId }));
      if (result.success) {
        const changes = new Map(result.data.changes.map((c) => [c.id, c]));
        setRoutes((prev) =>
          prev.map((r) => {
            const c = changes.get(r.id);
            return c ? { ...r, path: c.path, parentId: c.parentId } : r;
          }),
        );
        if (newParentId !== null) setExpanded((prev) => new Set(prev).add(newParentId));
      } else {
        await alert(result.error);
      }
    });
  }

  function handleDragOver(e: React.DragEvent, route: RouteRow) {
    if (!canDropOn(route.id)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(route.id);
  }

  function handleDrop(e: React.DragEvent, route: RouteRow) {
    e.preventDefault();
    const id = draggingId;
    setDragOverId(null);
    setDraggingId(null);
    if (id !== null && canDropOn(route.id)) handleMove(id, route.id);
  }

  function renderNodes(nodes: RouteTreeNode<RouteRow>[], depth: number): React.ReactNode {
    return nodes.map((node) => {
      const isExpanded = expanded.has(node.id);
      return (
        <Fragment key={node.id}>
          <RouteRowComponent
            route={node}
            depth={depth}
            hasChildren={node.children.length > 0}
            expanded={isExpanded}
            documents={documents}
            isPending={isPending}
            isDragOver={dragOverId === node.id}
            onToggle={toggle}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onAddChild={handleAddChild}
            onDragStart={(r) => setDraggingId(r.id)}
            onDragEnd={() => {
              setDraggingId(null);
              setDragOverId(null);
            }}
            onDragOver={handleDragOver}
            onDragLeave={() => setDragOverId((cur) => (cur === node.id ? null : cur))}
            onDrop={handleDrop}
          />
          {creatingChildOf === node.id && (
            <EditableRouteRow
              defaultDocumentId={documents[0]?.id}
              documents={documents}
              isPending={isPending}
              parentId={node.id}
              parentPath={node.path}
              depth={depth + 1}
              onSubmit={handleCreate}
              onCancel={() => setCreatingChildOf(null)}
            />
          )}
          {isExpanded && renderNodes(node.children, depth + 1)}
        </Fragment>
      );
    });
  }

  function handleAddChild(route: RouteRow) {
    setCreating(false);
    setCreatingChildOf(route.id);
    setExpanded((prev) => new Set(prev).add(route.id));
  }

  function handleCreate(path: string, documentId: number, parentId?: number) {
    setCreating(false);
    setCreatingChildOf(null);

    startTransition(async () => {
      const result = await runAction(createRouteAction({ path, documentId, parentId }));

      if (result.success) {
        const doc = documents.find((d) => d.id === documentId)!;

        setRoutes((prev) => [
          ...prev,
          {
            id: result.data.routeId,
            path,
            documentId,
            documentName: doc.name,
            parentId: parentId ?? null,
          },
        ]);
      } else {
        await alert(result.error);
      }
    });
  }

  function handleUpdate(id: number, path: string, documentId: number) {
    startTransition(async () => {
      const result = await runAction(updateRouteAction({ id, path, documentId }));
      if (result.success) {
        const doc = documents.find((d) => d.id === documentId)!;
        setRoutes((prev) =>
          prev.map((r) => (r.id === id ? { ...r, path, documentId, documentName: doc.name } : r)),
        );
      } else {
        await alert(result.error);
      }
    });
  }

  async function handleDelete(route: RouteRow) {
    if (
      !(await confirm({
        message: `Delete route "${route.path}"?`,
        actionLabel: "Delete",
        destructive: true,
      }))
    )
      return;
    startTransition(async () => {
      const result = await runAction(deleteRouteAction({ id: route.id }));
      if (result.success) {
        setRoutes((prev) => prev.filter((r) => r.id !== route.id));
      } else {
        await alert(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Routes</h1>
        <button
          type="button"
          onClick={() => setCreating(true)}
          disabled={isPending || creating}
          className="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600 disabled:opacity-60"
        >
          {isPending ? "Working..." : "+ New Route"}
        </button>
      </div>

      {draggingId !== null && (
        <div
          onDragOver={(e) => {
            if (!canDropOn(null)) return;
            e.preventDefault();
            setDragOverId("top");
          }}
          onDragLeave={() => setDragOverId(null)}
          onDrop={(e) => {
            e.preventDefault();
            const id = draggingId;
            setDragOverId(null);
            setDraggingId(null);
            if (id !== null && canDropOn(null)) handleMove(id, null);
          }}
          className={`rounded border border-dashed px-3 py-2 text-center text-sm text-gray-500 ${
            dragOverId === "top" ? "border-blue-400 bg-blue-50" : ""
          }`}
        >
          Drop here to move to the top level
        </div>
      )}

      <table className="border-collapse w-full">
        <thead>
          <tr>
            <th className="text-left">Path</th>
            <th className="text-left">Document</th>
            <th className="text-left w-12">Actions</th>
          </tr>
        </thead>
        <tbody>
          {renderNodes(tree, 0)}
          {creating && (
            <EditableRouteRow
              defaultDocumentId={documents[0]?.id}
              documents={documents}
              isPending={isPending}
              onSubmit={handleCreate}
              onCancel={() => setCreating(false)}
            />
          )}
          {routes.length === 0 && !creating && (
            <tr>
              <td colSpan={3} className="py-4 text-center text-gray-500">
                No routes yet
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
