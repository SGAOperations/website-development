"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../prisma";
import type {
  ActionResult,
  CreateRouteInput,
  DeleteRouteInput,
  MoveRouteInput,
  UpdateRouteInput,
} from "../types";
import { wrapAction } from "../utils";
import { assertValidRoutePath } from "./utils";
import { planRouteMove } from "./tree";

export async function createRouteAction(
  input: CreateRouteInput,
): Promise<ActionResult<{ routeId: number }>> {
  return wrapAction(async () => {
    assertValidRoutePath(input.path);
    const route = await prisma.route.create({
      data: {
        path: input.path,
        documentId: input.documentId,
        parentId: input.parentId ?? null,
      },
    });
    revalidatePath(input.path);
    return { routeId: route.id };
  });
}

export async function updateRouteAction(input: UpdateRouteInput): Promise<ActionResult<void>> {
  return wrapAction(async () => {
    assertValidRoutePath(input.path);
    const oldRoute = await prisma.route.findUniqueOrThrow({
      where: { id: input.id },
      select: { path: true },
    });
    await prisma.route.update({
      where: { id: input.id },
      data: {
        path: input.path,
        documentId: input.documentId,
      },
    });
    revalidatePath(oldRoute.path);
    revalidatePath(input.path);
  });
}

export async function deleteRouteAction(input: DeleteRouteInput): Promise<ActionResult<void>> {
  return wrapAction(async () => {
    const route = await prisma.route.findUniqueOrThrow({
      where: { id: input.id },
      select: { path: true },
    });
    await prisma.route.delete({
      where: { id: input.id },
    });
    revalidatePath(route.path);
  });
}

export async function moveRouteAction(
  input: MoveRouteInput,
): Promise<ActionResult<{ changes: { id: number; path: string; parentId: number | null }[] }>> {
  return wrapAction(async () => {
    const routes = await prisma.route.findMany({
      select: { id: true, path: true, parentId: true },
    });
    const changes = planRouteMove(routes, input.id, input.newParentId);
    changes.forEach((c) => assertValidRoutePath(c.path));
    const oldPaths = routes.filter((r) => changes.some((c) => c.id === r.id)).map((r) => r.path);

    // Order updates so no intermediate state collides on the unique path.
    await prisma.$transaction(
      changes.map((c) =>
        prisma.route.update({ where: { id: c.id }, data: { path: c.path, parentId: c.parentId } }),
      ),
    );
    [...oldPaths, ...changes.map((c) => c.path)].forEach((p) => revalidatePath(p));
    return { changes };
  });
}
