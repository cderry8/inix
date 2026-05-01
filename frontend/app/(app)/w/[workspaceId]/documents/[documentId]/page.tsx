import { DocumentEditorPage } from "./ui";

export default function DocumentPage({
  params,
}: {
  params: { workspaceId: string; documentId: string };
}) {
  return <DocumentEditorPage {...params} />;
}
