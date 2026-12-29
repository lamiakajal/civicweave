import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { buildQueryString } from "@/lib/query-string";
import type { PageMeta } from "@/lib/pagination";

interface PaginationProps {
  meta: PageMeta;
  basePath: string;
  params: Record<string, string | number | undefined>;
}

export function Pagination({ meta, basePath, params }: PaginationProps) {
  if (meta.totalPages <= 1) return null;
  const href = (page: number) => `${basePath}${buildQueryString({ ...params, page: page > 1 ? page : undefined })}`;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      {meta.page > 1 ? (
        <Link href={href(meta.page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Previous
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
      <p className="text-sm text-muted-foreground">
        Page {meta.page} of {meta.totalPages}
      </p>
      {meta.page < meta.totalPages ? (
        <Link href={href(meta.page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Next
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
    </nav>
  );
}
