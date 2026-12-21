"use client";

import { useEffect, useState } from "react";
import { Camera, ExternalLink, FolderOpen, Image as ImageIcon } from "lucide-react";

type MomentFolder = { id: string; name: string; drive_url: string };

export default function MomentsPage() {
  const [folders, setFolders] = useState<MomentFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("graduation_token");
    if (!sessionStorage.getItem("graduation_guest") || !token) {
      window.location.replace("/");
      return;
    }
    void fetch(`/api/moments?accessToken=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Không thể tải Khoảnh khắc.");
        setFolders(result.folders ?? []);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Không thể tải Khoảnh khắc."))
      .finally(() => setLoading(false));
  }, []);

  return <main className="graduation-bg min-h-screen px-4 pb-16">
    <section className="px-1 pt-6 sm:px-5 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-sm ring-1 ring-sky-100"><Camera size={26} /></div>
          <p className="text-base text-sky-600">Những kỷ niệm đáng nhớ</p>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-6 text-slate-500">Xem lại những khoảnh khắc đẹp được chia sẻ dành riêng cho bạn.</p>
        </header>
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">{error}</p>}
        {loading ? <div className="grid gap-5 sm:grid-cols-2">{[0, 1].map((item) => <div key={item} className="animate-pulse rounded-3xl border border-sky-100 bg-white/90 p-5"><div className="h-44 rounded-2xl bg-sky-50" /><div className="mt-5 h-5 w-2/3 rounded bg-slate-100" /><div className="mt-4 h-10 rounded-xl bg-sky-100" /></div>)}</div> : folders.length === 0 ? <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-sky-100"><ImageIcon size={30} className="mx-auto text-sky-400" /><p className="mt-4 text-base text-slate-800">Chưa có album nào dành cho bạn</p><p className="mt-2 text-base text-slate-500">Khi có album được chia sẻ, ảnh sẽ xuất hiện tại đây.</p></div> : <div className="grid gap-5 sm:grid-cols-2">{folders.map((folder) => <article key={folder.id} className="group overflow-hidden rounded-[28px] border border-sky-100 bg-white/95 p-4 shadow-[0_18px_50px_-38px_rgba(48,115,160,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-36px_rgba(48,115,160,0.5)]"><div className="relative flex h-44 items-center justify-center overflow-hidden rounded-[20px] border border-white/70 bg-gradient-to-br from-sky-100 via-[#eaf5ff] to-blue-200"><div aria-hidden="true" className="absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/60" /><div aria-hidden="true" className="absolute -bottom-16 -left-8 h-44 w-44 rounded-full border border-white/50" /><div className="relative flex h-20 w-20 items-center justify-center rounded-[24px] border border-white/80 bg-white/75 text-sky-600 shadow-[0_14px_35px_-18px_rgba(48,115,160,0.5)] transition duration-300 group-hover:-translate-y-1 group-hover:rotate-[-4deg]"><FolderOpen size={36} strokeWidth={1.5} /></div><span className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] truncate rounded-full border border-white/80 bg-white/75 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-sky-700 uppercase">{folder.name}</span></div><div className="px-2 pb-2 pt-4"><a href={folder.drive_url} target="_blank" rel="noreferrer" className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600">Xem album ảnh <ExternalLink size={16} /></a></div></article>)}</div>}
      </div>
    </section>
  </main>;
}
