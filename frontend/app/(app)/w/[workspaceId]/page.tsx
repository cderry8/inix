import { Overview } from "@/features/workspace/Overview";

export default function WorkspaceHomePage({
  params,
}: {
  params: { workspaceId: string };
}) {
  return <Overview workspaceId={params.workspaceId} />;
}
