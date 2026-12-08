import "@puckeditor/core/puck.css";
import { notFound } from "next/navigation";
import { Client } from "./client";
import { loadDocument } from "../../../../lib/documents/editor-route";
import { getVersionContent } from "../../../../lib/documents/queries";
import { resolveEditorVersionId } from "../../../../lib/documents/version-selection";
import { getMediaFiles } from "../../../../lib/media/queries";
import { createEmptyPuckData } from "../../../../lib/puck/utils";
import { refreshMediaUrls } from "../../../../lib/media/refresh-urls";
import { resolveMediaTags } from "../../../../lib/media/tags";

export default async function EditorPage({
  documentId,
  slug,
  versionId,
}: {
  documentId: number;
  slug: string;
  versionId?: number;
}) {
  const [document, media] = await Promise.all([
    loadDocument(documentId, slug, { versionId }),
    getMediaFiles(),
  ]);

  const targetVersionId = resolveEditorVersionId(document.versions, versionId);

  if (versionId !== undefined && targetVersionId === undefined) {
    notFound();
  }

  const savedData = targetVersionId
    ? ((await getVersionContent(targetVersionId)) ?? createEmptyPuckData())
    : createEmptyPuckData();

  // Saved image URLs go stale when a media file is renamed. Rebuild them from
  // mediaId here, on the server, so the client editor never sees stale URLs.
  // (The client can't do this itself: it needs Prisma.)
  const data = await refreshMediaUrls(await resolveMediaTags(savedData));
  const versions = document.versions.map((v) => ({
    id: v.id,
    documentId: v.documentId,
    versionName: v.versionName,
    author: v.author,
    createdAt: v.createdAt,
  }));

  return (
    <Client
      key={`${documentId}-${targetVersionId || "no-version"}`}
      documentId={documentId}
      documentName={document.name}
      data={data}
      media={media}
      versionId={targetVersionId}
      publishedVersionId={document.publishedVersionId || undefined}
      versions={versions}
      isArchived={document.archivedAt !== null}
    />
  );
}
