"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { authClient } from "@/lib/auth-client";
import { signInSchema } from "@/lib/validation/auth";
import { validate, type FormErrors } from "@/lib/validation/form";
import { DEMO_ACCOUNTS } from "@/config/demo";
import { FormAlert } from "./form-alert";

interface LoginFormProps {
  nextPath: string;
  /** When set, the demo accounts panel is shown. */
  demoPassword?: string;
  initialError?: string;
}

export function LoginForm({ nextPath, demoPassword, initialError }: LoginFormProps) {
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(initialError ?? null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const result = validate(signInSchema, values);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const { error } = await authClient.signIn.email({
        email: result.data.email,
        password: result.data.password,
      });
      if (error) {
        // One message for unknown email and wrong password, so it cannot be used to probe accounts.
        setFormError(
          error.status === 429
            ? "Too many attempts. Please wait a minute and try again."
            : "The email or password is incorrect.",
        );
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(email) => setValues((v) => ({ ...v, email }))}
          error={errors.email}
          disabled={pending}
          required
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={(password) => setValues((v) => ({ ...v, password }))}
          error={errors.password}
          disabled={pending}
          required
        />
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New to CivicWeave?{" "}
        <Link href="/register" className="font-medium text-accent-text underline underline-offset-4">
          Create an account
        </Link>
      </p>

      {demoPassword && (
        <section aria-labelledby="demo-heading" className="space-y-3 rounded-xl border border-border bg-muted p-4">
          <div>
            <h2 id="demo-heading" className="text-sm font-semibold">
              Try a demo account
            </h2>
            <p className="text-xs text-muted-foreground">
              Sample accounts with generated data. Choose one to fill in the form, then sign in.
            </p>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={pending}
                  onClick={() => {
                    setValues({ email: account.email, password: demoPassword });
                    setErrors({});
                    setFormError(null);
                  }}
                >
                  {account.label}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
