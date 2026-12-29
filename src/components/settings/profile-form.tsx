"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { FormAlert } from "@/components/auth/form-alert";
import { profileSchema } from "@/lib/validation/auth";
import { validate, type FormErrors } from "@/lib/validation/form";

export function ProfileForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const result = validate(profileSchema, { name });
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/v1/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string; details?: Record<string, string[]> };
        } | null;
        const fieldMessage = body?.error?.details?.name?.[0];
        if (fieldMessage) setErrors({ name: fieldMessage });
        setMessage({ tone: "danger", text: body?.error?.message ?? "Could not save your changes." });
        return;
      }
      setMessage({ tone: "success", text: "Your profile was updated." });
      router.refresh();
    } catch {
      setMessage({ tone: "danger", text: "Could not reach the server. Try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message && <FormAlert tone={message.tone}>{message.text}</FormAlert>}
      <TextField label="Full name" name="name" autoComplete="name" value={name} onChange={setName} error={errors.name} disabled={pending} required />
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
