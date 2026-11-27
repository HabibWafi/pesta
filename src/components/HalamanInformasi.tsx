import Link from "next/link";
import type { ReactNode } from "react";
import { INFO_PAGES } from "@/lib/site-identity";

export default function HalamanInformasi({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav aria-label="Navigasi PeSTa" className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 text-sm font-semibold">
          <Link href="/" className="font-extrabold text-indigo-700">PeSTa</Link>
          {Object.values(INFO_PAGES).map((page) => (
            <Link key={page.path} href={page.path} aria-current={page.title === title ? "page" : undefined} className="hover:underline aria-[current=page]:text-indigo-700">
              {page.title}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-4xl px-5 py-12 sm:py-16">
        <p className="text-sm font-semibold text-indigo-700">BPS Kabupaten Musi Rawas</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-slate-700">{description}</p>
        <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 leading-relaxed text-slate-700 sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
