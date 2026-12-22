"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, GraduationCap, ChevronDown, X } from "lucide-react";

export function GuestNav() {
  const pathname = usePathname();
  const active = pathname === "/party" ? "party" : pathname === "/moments" ? "moments" : "invitation";
  const [menuOpen, setMenuOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);

  const tourSteps = [
    { title: "Chào mừng bạn!", description: "Từ giờ, bạn có thể xem thiệp mời, chọn khung giờ tham gia gặp mặt và xem lại những khoảnh khắc đáng nhớ tại đây nhé." },
    { title: "Thư mời", description: "Xem thông tin buổi lễ và viết những lời nhắn nhủ trong lưu bút." },
    { title: "Party", description: "Xem các khung giờ gặp mặt được mời và xác nhận thời gian bạn có thể tham gia." },
    { title: "Khoảnh khắc", description: "Nơi để xem những hình ảnh được chia sẻ trong dịp đặc biệt này." },
  ];

  useEffect(() => {
    if (pathname !== "/invitation") return;
    try {
      const guest = JSON.parse(sessionStorage.getItem("graduation_guest") ?? "null") as { id?: string; fullName?: string } | null;
      if (!guest) return;
      const tourKey = `graduation_menu_tour_${guest.id ?? guest.fullName ?? "guest"}`;
      if (localStorage.getItem(tourKey) !== "done") setTourStep(0);
    } catch {
      setTourStep(null);
    }
  }, [pathname]);

  function finishTour() {
    try {
      const guest = JSON.parse(sessionStorage.getItem("graduation_guest") ?? "null") as { id?: string; fullName?: string } | null;
      const tourKey = `graduation_menu_tour_${guest?.id ?? guest?.fullName ?? "guest"}`;
      localStorage.setItem(tourKey, "done");
    } finally {
      setTourStep(null);
    }
  }

  function nextTourStep() {
    if (tourStep === null) return;
    if (tourStep >= tourSteps.length - 1) finishTour();
    else setTourStep(tourStep + 1);
  }
  return <header className={`sticky top-0 ${tourStep !== null ? "z-[110]" : "z-50"} border-b border-sky-100/70 bg-[#f8fbff]/95`}>
  <nav className="mx-auto grid h-[72px] w-full max-w-6xl grid-cols-[40px_minmax(0,1fr)_220px] items-center px-6" aria-label="Điều hướng chính">
    <Link href="/" aria-label="Quay lại trang chủ" className="col-start-1 justify-self-start text-slate-500 transition hover:text-sky-600"><ArrowLeft size={19} /></Link>
    <div className="relative col-start-3 w-fit justify-self-end">
      <button type="button" aria-expanded={menuOpen} aria-haspopup="true" onClick={() => setMenuOpen((open) => !open)} className={`relative flex w-fit items-center gap-2 whitespace-nowrap rounded-lg text-sky-600 transition hover:text-sky-700 ${tourStep !== null ? "z-[111] bg-white px-2 py-1 ring-4 ring-sky-300 ring-offset-4 ring-offset-white shadow-lg shadow-sky-300/50" : ""}`}>
        <GraduationCap size={16} /><span className="font-serif text-sm">Lễ tốt nghiệp</span><ChevronDown size={12} className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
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
  </nav>
    {tourStep !== null && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="guest-tour-title" className="w-full max-w-sm rounded-3xl border border-sky-100 bg-white p-5 shadow-2xl shadow-slate-900/20 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-base font-semibold tracking-wide text-sky-600 uppercase">Hướng dẫn · {tourStep + 1}/{tourSteps.length}</p>
          <button type="button" onClick={finishTour} aria-label="Đóng hướng dẫn" className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button>
        </div>
        <div className="mt-4 flex gap-1.5" aria-hidden="true">{tourSteps.map((step, index) => <span key={step.title} className={`h-1.5 flex-1 rounded-full ${index <= tourStep ? "bg-sky-500" : "bg-sky-100"}`} />)}</div>
        <h2 id="guest-tour-title" className="mt-5 font-serif text-base font-semibold text-slate-800">{tourSteps[tourStep].title}</h2>
        <p className="mt-2 text-base leading-6 text-slate-600">{tourSteps[tourStep].description}</p>
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={finishTour} className="px-2 py-2 text-base text-slate-500 transition hover:text-slate-800">Bỏ qua</button>
          <button type="button" onClick={nextTourStep} className="rounded-xl bg-sky-600 px-5 py-2.5 text-base font-semibold text-white shadow-sm transition hover:bg-sky-700">{tourStep === tourSteps.length - 1 ? "Bắt đầu" : "Tiếp"}</button>
        </div>
      </section>
    </div>}
  </header>;
}
