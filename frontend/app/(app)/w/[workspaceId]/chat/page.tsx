import { ChatPanel } from "@/features/chat/ChatPanel";

export default function ChatPage({ params }: { params: { workspaceId: string } }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Chat</h1>
        <p className="text-sm text-white/45">Workspace channels and direct messages.</p>
      </div>
      <ChatPanel workspaceId={params.workspaceId} />
    </div>
  );
}
