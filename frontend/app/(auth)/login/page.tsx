import { AuthGuestGuard } from "@/components/AuthGuestGuard";
import { LoginForm } from "@/features/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthGuestGuard>
      <div className="flex min-h-screen items-center justify-center p-6">
        <LoginForm />
      </div>
    </AuthGuestGuard>
  );
}
