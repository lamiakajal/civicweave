import Link from "next/link";
import { brand } from "@/config/brand";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#0B1220" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill="none" stroke="#243452" />
      <path d="M7 11c4 0 5 5 9 5s5-5 9-5" fill="none" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M7 21c4 0 5-5 9-5s5 5 9 5" fill="none" stroke="#5EEAD4" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 rounded-md" aria-label={`${brand.name} home`}>
      <LogoMark className="size-8" />
      <span className="font-heading text-lg font-bold tracking-tight">{brand.name}</span>
    </Link>
  );
}
