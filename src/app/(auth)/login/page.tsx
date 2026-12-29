import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

const NOTICES: Record<string, string> = {
  inactive: "This account has been deactivated. Contact an administrator if you think this is a mistake.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath = safeRedirectPath(next);

  // Already signed in: skip the form. Errors from the guard are shown instead of redirecting.
  if (!error) {
    let user = null;
    try {
      user = await getCurrentUser();
    } catch {
      // Authentication unavailable: still show the form.
    }
    if (user) redirect(nextPath);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="text-sm text-muted-foreground">Welcome back. Sign in to follow and manage reports.</p>
      </div>
      <LoginForm
        nextPath={nextPath}
        demoPassword={process.env.NEXT_PUBLIC_DEMO_PASSWORD || undefined}
        initialError={error ? NOTICES[error] : undefined}
      />
    </div>
  );
}
