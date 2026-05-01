import { AuthGuestGuard } from "@/components/AuthGuestGuard";
import { RegisterForm } from "@/features/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthGuestGuard>
      <div className="flex min-h-screen items-center justify-center p-6">
        <RegisterForm />
      </div>
    </AuthGuestGuard>
  );
}
