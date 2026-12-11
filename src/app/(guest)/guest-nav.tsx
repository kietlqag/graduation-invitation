"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, GraduationCap, ChevronDown } from "lucide-react";

export function GuestNav({ active }: { active: "invitation" | "party" | "moments" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <nav className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-6 py-6" aria-label="Điều hướng chính">
    <Link href="/" aria-label="Quay lại trang chủ" className="text-slate-500 transition hover:text-sky-600"><ArrowLeft size={19} /></Link>
    <div className="relative">
      <button type="button" aria-expanded={menuOpen} aria-haspopup="true" onClick={() => setMenuOpen((open) => !open)} className="flex items-center gap-2 text-sky-600 transition hover:text-sky-700">
        <GraduationCap size={22} /><span className="font-serif text-lg">Lễ tốt nghiệp</span><ChevronDown size={16} className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
      </button>
      {menuOpen && <>
        <button type="button" aria-label="Đóng menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 cursor-default" />
        <div className="absolute right-0 z-40 mt-3 w-48 overflow-hidden rounded-2xl border border-sky-100 bg-white py-2 shadow-xl shadow-sky-900/10">
          <Link href="/invitation" onClick={() => setMenuOpen(false)} aria-current={active === "invitation" ? "page" : undefined} className="block px-4 py-2.5 font-sans text-sm text-slate-600 transition hover:bg-sky-50 hover:text-sky-700">Thư mời</Link>
          <Link href="/party" onClick={() => setMenuOpen(false)} aria-current={active === "party" ? "page" : undefined} className="block px-4 py-2.5 font-sans text-sm text-slate-600 transition hover:bg-sky-50 hover:text-sky-700">Party</Link>
          <Link href="/moments" onClick={() => setMenuOpen(false)} aria-current={active === "moments" ? "page" : undefined} className="block px-4 py-2.5 font-sans text-sm text-slate-600 transition hover:bg-sky-50 hover:text-sky-700">Khoảnh khắc</Link>
        </div>
      </>}
    </div>
  </nav>;
}
