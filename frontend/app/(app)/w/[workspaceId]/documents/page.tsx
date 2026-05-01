import { DocumentsPage } from "@/features/documents/DocumentsPage";

export default function DocumentsRoutePage({
  params,
}: {
  params: { workspaceId: string };
}) {
  return <DocumentsPage workspaceId={params.workspaceId} />;
}
