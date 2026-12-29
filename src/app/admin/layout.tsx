import type { Metadata } from "next";

export const metadata: Metadata = { title: "Administración", robots: { index: false } };

export default function DisenoAdmin({ children }: LayoutProps<"/admin">) {
  return <div className="mx-auto max-w-4xl pt-4 sm:px-6"><div className="reverso px-4 py-7 sm:p-9">{children}</div></div>;
}
