import "server-only";

import { prisma } from "../prisma";
import { getMediaUrl } from "../supabase";

export type ResolvedMedia = { mediaId: number; url: string } | null;

/** Tags are matched case-insensitively and ignore surrounding whitespace. */
export function normalizeTag(tag: unknown): string {
  return typeof tag === "string" ? tag.trim().toLowerCase() : "";
}

export async function getTaggedMedia(tag: string): Promise<ResolvedMedia> {
  const key = normalizeTag(tag);
  if (!key) return null;
  const row = await prisma.mediaTag.findUnique({ where: { tag: key }, include: { media: true } });
  return row ? { mediaId: row.media.id, url: getMediaUrl(row.media.storagePath) } : null;
}

type Node = { type?: unknown; props?: Record<string, unknown> };

function isImage(value: unknown): value is Node & { props: Record<string, unknown> } {
  const n = value as Node;
  return typeof value === "object" && value !== null && n.type === "Image" && !!n.props;
}

function collectTags(value: unknown, tags: Set<string>) {
  if (Array.isArray(value)) value.forEach((v) => collectTags(v, tags));
  else if (typeof value === "object" && value !== null) {
    if (isImage(value)) {
      const tag = normalizeTag(value.props.tag);
      if (tag) tags.add(tag);
    }
    Object.values(value).forEach((v) => collectTags(v, tags));
  }
}

function applyTags(value: unknown, media: Map<string, ResolvedMedia>): unknown {
  if (Array.isArray(value)) return value.map((v) => applyTags(v, media));
  if (typeof value === "object" && value !== null) {
    const copy = Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, applyTags(v, media)]),
    );
    if (isImage(copy)) {
      const resolved = media.get(normalizeTag(copy.props.tag));
      if (resolved) copy.props = { ...copy.props, resolvedMedia: resolved };
    }
    return copy;
  }
  return value;
}

/**
 * Overwrites `resolvedMedia` on every tagged Image with the media currently
 * assigned to its tag, so a change made on one page shows up everywhere.
 * Tags with no assignment keep whatever the component saved.
 */
export async function resolveMediaTags<T>(data: T): Promise<T> {
  const tags = new Set<string>();
  collectTags(data, tags);
  if (tags.size === 0) return data;

  const rows = await prisma.mediaTag.findMany({
    where: { tag: { in: [...tags] } },
    include: { media: true },
  });
  const media = new Map<string, ResolvedMedia>(
    rows.map((r) => [r.tag, { mediaId: r.media.id, url: getMediaUrl(r.media.storagePath) }]),
  );
  return applyTags(data, media) as T;
}
