"use client";

import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";

export function GuestNav({ active }: { active: "invitation" | "party" | "moments" }) {
  return <nav className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-6 py-6" aria-label="Điều hướng chính">
    <div className="flex items-center gap-5 text-sm text-slate-500 sm:gap-7">
      <Link href="/" className="flex items-center gap-1.5 transition hover:text-sky-600"><ArrowLeft size={16} /><span>Trang chủ</span></Link>
      <Link href="/invitation" aria-current={active === "invitation" ? "page" : undefined} className="font-normal transition hover:text-sky-600">Thư mời</Link>
      <Link href="/party" aria-current={active === "party" ? "page" : undefined} className="font-normal transition hover:text-sky-600">Party</Link>
      <Link href="/moments" aria-current={active === "moments" ? "page" : undefined} className="font-normal transition hover:text-sky-600">Khoảnh khắc</Link>
    </div>
    <div className="flex items-center gap-2 text-sky-600"><GraduationCap size={22} /><span className="hidden font-serif text-lg sm:inline">Lễ tốt nghiệp</span></div>
  </nav>;
}
