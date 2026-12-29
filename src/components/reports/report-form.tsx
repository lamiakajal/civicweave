"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextAreaField } from "@/components/ui/textarea-field";
import { TextField } from "@/components/ui/text-field";
import { ISSUE_CATEGORIES, CATEGORY_LABELS } from "@/domain/issue";
import type { Coordinates } from "@/domain/geo";
import { createIssueSchema } from "@/lib/validation/issue";
import { validate, type FormErrors } from "@/lib/validation/form";
import { LocationField } from "./location-field";
import { NearbyIssues } from "./nearby-issues";
import { PhotoUploader } from "./photo-uploader";

const categoryOptions = ISSUE_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }));

export function ReportForm() {
  const router = useRouter();
  const [values, setValues] = useState({ category: "", title: "", description: "", address: "" });
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = (field: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [field]: value }));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (uploading) {
      setFormError("Wait for your photos to finish uploading.");
      return;
    }

    const payload = {
      ...values,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
      attachmentIds,
    };
    const result = validate(createIssueSchema, payload);
    if (!result.success) {
      setErrors(result.errors);
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/v1/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const body = (await response.json().catch(() => null)) as {
        data?: { id: string };
        error?: { message?: string; details?: Record<string, string[]> };
      } | null;

      if (!response.ok || !body?.data) {
        const details = body?.error?.details;
        if (details) {
          setErrors(Object.fromEntries(Object.entries(details).map(([field, messages]) => [field, messages[0] ?? ""])));
        }
        setFormError(body?.error?.message ?? "Your report could not be submitted. Please try again.");
        return;
      }
      router.push(`/issues/${body.data.id}?created=1`);
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {formError && <FormAlert>{formError}</FormAlert>}

      <section aria-labelledby="problem-heading" className="space-y-4">
        <h2 id="problem-heading" className="text-lg font-semibold">
          1. What is the problem?
        </h2>
        <SelectField label="Category" name="category" value={values.category} onChange={set("category")} options={categoryOptions} placeholder="Choose a category" error={errors.category} disabled={pending} required />
        <TextField label="Short title" name="title" value={values.title} onChange={set("title")} error={errors.title} hint="For example: Deep pothole near the bus stop." disabled={pending} required />
        <TextAreaField label="Description" name="description" value={values.description} onChange={set("description")} maxLength={4000} error={errors.description} hint="What is wrong, how long has it been like this, and why does it matter?" disabled={pending} required />
      </section>

      <section aria-labelledby="where-heading" className="space-y-4">
        <h2 id="where-heading" className="text-lg font-semibold">
          2. Where is it?
        </h2>
        <LocationField value={coords} onChange={setCoords} error={errors.latitude ?? errors.longitude} disabled={pending} />
        <TextField label="Address or landmark" name="address" value={values.address} onChange={set("address")} error={errors.address} hint="Street, nearby building or any detail that helps the crew find it." disabled={pending} required />
        <NearbyIssues coords={coords} category={values.category} />
      </section>

      <section aria-labelledby="photos-heading" className="space-y-4">
        <h2 id="photos-heading" className="text-lg font-semibold">
          3. Add photos
        </h2>
        <PhotoUploader
          disabled={pending}
          onChange={(ids, busy) => {
            setAttachmentIds(ids);
            setUploading(busy);
          }}
        />
        {errors.attachmentIds && (
          <p role="alert" className="text-sm text-danger-text">
            {errors.attachmentIds}
          </p>
        )}
      </section>

      <Button type="submit" size="lg" disabled={pending || uploading}>
        {pending ? "Submitting…" : uploading ? "Uploading photos…" : "Submit report"}
      </Button>
    </form>
  );
}
