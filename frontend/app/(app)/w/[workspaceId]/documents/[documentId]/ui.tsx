"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Doc } from "@/types";
import { DocumentEditor } from "@/features/documents/DocumentEditor";
import { Skeleton } from "@/components/Skeleton";

export function DocumentEditorPage({
  workspaceId,
  documentId,
}: {
  workspaceId: string;
  documentId: string;
}) {
  const [doc, setDoc] = useState<Doc | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await api<Doc>(
        `/documents/${documentId}?workspaceId=${encodeURIComponent(workspaceId)}`
      );
      if (!cancelled && r.ok && r.data) setDoc(r.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId, documentId]);

  if (!doc) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return <DocumentEditor workspaceId={workspaceId} documentId={documentId} initial={doc} />;
}
