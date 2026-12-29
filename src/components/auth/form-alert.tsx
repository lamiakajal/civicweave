import { cn } from "@/lib/utils";

export function FormAlert({ tone = "danger", children }: { tone?: "danger" | "success"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        tone === "danger" ? "bg-danger-soft text-danger-text" : "bg-success-soft text-success-text",
      )}
    >
      {children}
    </p>
  );
}
