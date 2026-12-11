"use client";

import { useEffect } from "react";
import { Camera } from "lucide-react";
import { GuestNav } from "../guest-nav";

export default function MomentsPage() {
  useEffect(() => {
    if (!sessionStorage.getItem("graduation_guest") || !sessionStorage.getItem("graduation_token")) {
      window.location.replace("/");
    }
  }, []);

  return <main className="graduation-bg min-h-screen px-4 pb-16">
    <GuestNav active="moments" />
    <section className="px-1 pt-6 sm:px-5 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-sm ring-1 ring-sky-100"><Camera size={26} /></div>
          <p className="text-base text-sky-600">Những kỷ niệm đáng nhớ</p>
        </header>
        <div className="rounded-3xl border border-sky-100 bg-white/90 px-6 py-12 text-center shadow-sm">
          <p className="text-base text-slate-600">Những khoảnh khắc đẹp sẽ được chia sẻ tại đây.</p>
        </div>
      </div>
    </section>
  </main>;
}
