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
        {loading ? <div className="grid gap-5 sm:grid-cols-2">{[0, 1].map((item) => <div key={item} className="animate-pulse rounded-3xl border border-sky-100 bg-white/90 p-5"><div className="h-44 rounded-2xl bg-sky-50" /><div className="mt-5 h-5 w-2/3 rounded bg-slate-100" /><div className="mt-4 h-10 rounded-xl bg-sky-100" /></div>)}</div> : folders.length === 0 ? <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-sky-100"><ImageIcon size={30} className="mx-auto text-sky-400" /><p className="mt-4 text-base text-slate-800">Chưa có album nào dành cho bạn</p><p className="mt-2 text-base text-slate-500">Khi có album được chia sẻ, ảnh sẽ xuất hiện tại đây.</p></div> : <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
          {folders.map((folder) => (
            <a key={folder.id} href={folder.drive_url} aria-label={`Mở thư mục ${folder.name}`} className="group mx-auto flex w-full max-w-56 flex-col items-center text-center transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600">
              <div className="relative h-36 w-full">
                <div aria-hidden="true" className="absolute left-0 top-0 z-0 h-6 w-20 rounded-t-xl border border-b-0 border-sky-300 bg-sky-200" />
                <div className="absolute inset-x-0 bottom-0 top-4 z-10 flex flex-col items-center justify-center gap-2 rounded-b-2xl rounded-tr-2xl border border-sky-300 bg-gradient-to-br from-sky-200 via-[#d9edff] to-blue-300 px-3 shadow-[0_14px_28px_-18px_rgba(48,115,160,0.65)] transition group-hover:shadow-[0_18px_35px_-18px_rgba(48,115,160,0.55)]">
                  <ImageIcon aria-hidden="true" size={38} strokeWidth={1.5} className="shrink-0 text-sky-700/80 transition group-hover:scale-110 group-hover:text-sky-800" />
                  <span className="max-w-full break-words text-sm font-semibold leading-5 text-sky-900">{folder.name}</span>
                </div>
              </div>
            </a>
          ))}
        </div>}
      </div>
    </section>
  </main>;
}
