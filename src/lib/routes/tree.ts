export type RouteNode = {
  id: number;
  path: string;
  parentId?: number | null;
};

export type RouteTreeNode<T extends RouteNode> = T & { children: RouteTreeNode<T>[] };

function inferParentId(route: RouteNode, all: RouteNode[]): number | null {
  if (route.parentId != null && all.some((r) => r.id === route.parentId)) return route.parentId;
  // Fall back to the nearest route whose path is a prefix (covers routes created before parentId existed).
  let best: RouteNode | null = null;
  for (const candidate of all) {
    if (candidate.id === route.id || candidate.path === route.path) continue;
    const prefix = candidate.path === "/" ? "/" : `${candidate.path}/`;
    if (route.path.startsWith(prefix) && (!best || candidate.path.length > best.path.length)) {
      best = candidate;
    }
  }
  return best?.id ?? null;
}

export function buildRouteTree<T extends RouteNode>(routes: T[]): RouteTreeNode<T>[] {
  const nodes = new Map<number, RouteTreeNode<T>>(
    routes.map((r) => [r.id, { ...r, children: [] }]),
  );
  const roots: RouteTreeNode<T>[] = [];
  for (const route of routes) {
    const node = nodes.get(route.id)!;
    const parentId = inferParentId(route, routes);
    if (parentId !== null) nodes.get(parentId)!.children.push(node);
    else roots.push(node);
  }
  const sort = (list: RouteTreeNode<T>[]) => {
    list.sort((a, b) => a.path.localeCompare(b.path));
    list.forEach((n) => sort(n.children));
  };
  sort(roots);
  return roots;
}

export function joinRoutePath(parentPath: string, segment: string): string {
  return `${parentPath.replace(/\/+$/, "")}/${segment.replace(/^\/+/, "")}`;
}

export function isDescendantOf(routes: RouteNode[], id: number, ancestorId: number): boolean {
  const byId = new Map(routes.map((r) => [r.id, r]));
  const seen = new Set<number>();
  let current = byId.get(id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    const parentId = inferParentId(current, routes);
    if (parentId === null) return false;
    if (parentId === ancestorId) return true;
    current = byId.get(parentId);
  }
  return false;
}

/**
 * Compute path/parent changes for moving `id` under `newParentId` (null = top level).
 * The moved route keeps its last segment; descendants get their path prefix rewritten.
 */
export function planRouteMove(
  routes: RouteNode[],
  id: number,
  newParentId: number | null,
): { id: number; path: string; parentId: number | null }[] {
  const moving = routes.find((r) => r.id === id);
  if (!moving) throw new Error("Route not found");
  if (moving.path === "/") throw new Error("The root route cannot be moved");
  if (newParentId === id || (newParentId !== null && isDescendantOf(routes, newParentId, id))) {
    throw new Error("A route cannot be moved into itself or its own descendant");
  }
  const newParent = newParentId === null ? null : routes.find((r) => r.id === newParentId);
  if (newParentId !== null && !newParent) throw new Error("Target route not found");

  const segment = moving.path.slice(moving.path.lastIndexOf("/") + 1);
  const newPath = joinRoutePath(newParent?.path ?? "/", segment);
  const oldPath = moving.path;

  const changes = [{ id, path: newPath, parentId: newParentId }];
  for (const r of routes) {
    if (r.id !== id && r.path.startsWith(`${oldPath}/`)) {
      changes.push({
        id: r.id,
        path: newPath + r.path.slice(oldPath.length),
        parentId: r.parentId ?? null,
      });
    }
  }

  const moved = new Set(changes.map((c) => c.id));
  for (const c of changes) {
    if (routes.some((r) => !moved.has(r.id) && r.path === c.path)) {
      throw new Error(`A route with path "${c.path}" already exists`);
    }
  }
  return changes;
}
