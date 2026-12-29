"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ALLOWED_IMAGE_TYPES, MAX_ATTACHMENTS } from "@/domain/attachments";
import { prepareImage } from "@/lib/images";

interface PhotoItem {
  localId: string;
  previewUrl: string;
  status: "uploading" | "done" | "error";
  uploadId?: string;
  error?: string;
}

interface PhotoUploaderProps {
  onChange: (uploadIds: string[], busy: boolean) => void;
  disabled?: boolean;
}

export function PhotoUploader({ onChange, disabled }: PhotoUploaderProps) {
  const [items, setItems] = useState<PhotoItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<PhotoItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
    onChange(
      items.filter((item) => item.status === "done" && item.uploadId).map((item) => item.uploadId!),
      items.some((item) => item.status === "uploading"),
    );
    // onChange comes from the parent and is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  // Release preview URLs when the component goes away.
  useEffect(() => () => itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl)), []);

  const update = (localId: string, patch: Partial<PhotoItem>) =>
    setItems((current) => current.map((item) => (item.localId === localId ? { ...item, ...patch } : item)));

  async function upload(localId: string, file: File) {
    try {
      const prepared = await prepareImage(file);
      const form = new FormData();
      form.append("file", prepared);
      const response = await fetch("/api/v1/uploads", { method: "POST", body: form });
      const body = (await response.json().catch(() => null)) as {
        data?: { id: string };
        error?: { message?: string };
      } | null;
      if (!response.ok || !body?.data) {
        update(localId, { status: "error", error: body?.error?.message ?? "The upload failed." });
        return;
      }
      update(localId, { status: "done", uploadId: body.data.id });
    } catch (error) {
      update(localId, { status: "error", error: error instanceof Error ? error.message : "The upload failed." });
    }
  }

  function onFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    const room = MAX_ATTACHMENTS - items.length;
    const added = files.slice(0, Math.max(0, room)).map((file) => ({
      file,
      item: { localId: crypto.randomUUID(), previewUrl: URL.createObjectURL(file), status: "uploading" } as PhotoItem,
    }));
    if (added.length === 0) return;
    setItems((current) => [...current, ...added.map((entry) => entry.item)]);
    added.forEach((entry) => void upload(entry.item.localId, entry.file));
  }

  function remove(localId: string) {
    setItems((current) => {
      const target = current.find((item) => item.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return current.filter((item) => item.localId !== localId);
    });
  }

  const full = items.length >= MAX_ATTACHMENTS;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">Photos (optional)</p>
        <p className="text-xs text-muted-foreground">
          Up to {MAX_ATTACHMENTS} photos. They are resized in your browser before uploading.
        </p>
      </div>

      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item, index) => (
            <li key={item.localId} className="space-y-1">
              <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.previewUrl} alt={`Selected photo ${index + 1}`} className="size-full object-cover" />
                {item.status === "uploading" && (
                  <span className="absolute inset-0 grid place-items-center bg-background/70 text-xs font-medium">Uploading…</span>
                )}
                <button
                  type="button"
                  onClick={() => remove(item.localId)}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute top-1 right-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-navy text-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              {item.status === "error" && (
                <p role="alert" className="text-xs text-danger-text">
                  {item.error}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onFilesSelected}
      />
      <Button type="button" variant="outline" disabled={disabled || full} onClick={() => inputRef.current?.click()}>
        <ImagePlus className="size-4" aria-hidden="true" />
        {full ? "Photo limit reached" : "Add photos"}
      </Button>
    </div>
  );
}
