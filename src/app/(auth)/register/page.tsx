import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    // Authentication unavailable: still show the form.
  }
  if (user) redirect("/dashboard");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          Accounts start as Citizen. Staff, manager and admin access is granted by an administrator.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
