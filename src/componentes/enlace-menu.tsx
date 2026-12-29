"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function EnlaceMenu({ href, vertical, children }: { href: string; vertical?: boolean; children: React.ReactNode }) {
  const activo = (usePathname().replace(/\/$/, "") || "/") === href;
  const forma = vertical ? "flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs" : "py-2";
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`${forma} font-medium hover:text-trazo ${activo ? "text-trazo underline decoration-2 underline-offset-4" : "text-gris"}`}
    >
      {children}
    </Link>
  );
}
