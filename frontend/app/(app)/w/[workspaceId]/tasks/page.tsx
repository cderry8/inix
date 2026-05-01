import { TaskBoard } from "@/features/tasks/TaskBoard";

export default function TasksPage({ params }: { params: { workspaceId: string } }) {
  return <TaskBoard workspaceId={params.workspaceId} />;
}
