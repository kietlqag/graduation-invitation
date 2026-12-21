"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, FolderPlus, Pencil, Trash2, X } from "lucide-react";

type Guest = { id: string; full_name: string; email: string };
type Folder = { id: string; name: string; drive_url: string; guest_ids: string[]; guests: Guest[] };
type Draft = { name: string; driveUrl: string; guestIds: string[] };
const emptyDraft: Draft = { name: "", driveUrl: "", guestIds: [] };

export function MomentsAdminPanel({ guests }: { guests: Guest[] }) {
  const router = useRouter();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadFolders = useCallback(async () => {
    const response = await fetch("/api/admin/moments");
    if (response.status === 401) { router.replace("/admin/login"); return; }
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không thể tải thư mục.");
    setFolders(result.folders ?? []);
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFolders().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Không thể tải thư mục."))
        .finally(() => setLoading(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadFolders]);

  function toggleGuest(id: string) {
    setDraft((current) => ({ ...current, guestIds: current.guestIds.includes(id) ? current.guestIds.filter((guestId) => guestId !== id) : [...current.guestIds, id] }));
  }

  async function saveFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/moments", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(editingId ? { id: editingId } : {}), ...draft }),
      });
      if (response.status === 401) { router.replace("/admin/login"); return; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Không thể lưu thư mục.");
      setDraft(emptyDraft); setEditingId(null);
      setNotice(editingId ? "Đã cập nhật thư mục." : "Đã tạo thư mục Khoảnh khắc.");
      await loadFolders();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể lưu thư mục."); }
    finally { setSaving(false); }
  }

  function editFolder(folder: Folder) {
    setDraft({ name: folder.name, driveUrl: folder.drive_url, guestIds: folder.guest_ids });
    setEditingId(folder.id); setError(""); setNotice("");
  }

  async function deleteFolder(folder: Folder) {
    if (!window.confirm(`Xóa thư mục “${folder.name}”?`)) return;
    setError(""); setNotice("");
    const response = await fetch(`/api/admin/moments?id=${encodeURIComponent(folder.id)}`, { method: "DELETE" });
    if (response.status === 401) { router.replace("/admin/login"); return; }
    const result = await response.json();
    if (!response.ok) { setError(result.message || "Không thể xóa thư mục."); return; }
    setNotice("Đã xóa thư mục."); await loadFolders();
  }

  return <section role="tabpanel" className="glass-card mt-6 rounded-3xl p-5 sm:p-8">
    <div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700"><Camera size={24} /></div><div><h2 className="font-serif text-2xl text-slate-800">Khoảnh khắc</h2><p className="mt-1 text-sm text-slate-500">Tạo album Drive và chọn khách mời được quyền xem.</p></div></div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}

    <form onSubmit={saveFolder} className="mt-6 space-y-5 rounded-2xl border border-sky-100 bg-white/80 p-5">
      <div className="flex items-center justify-between gap-3"><h3 className="font-semibold text-slate-800">{editingId ? "Chỉnh sửa thư mục" : "Tạo thư mục"}</h3>{editingId && <button type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); }} className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"><X size={16} />Hủy</button>}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Tên thư mục<input required maxLength={160} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Ví dụ: Lễ tốt nghiệp" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label>
        <label className="text-sm font-medium text-slate-700">Link thư mục hoặc album Google Drive<input required type="url" value={draft.driveUrl} onChange={(event) => setDraft({ ...draft, driveUrl: event.target.value })} placeholder="https://drive.google.com/drive/folders/..." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label>
      </div>
      <p className="text-xs leading-5 text-slate-500">Tải ảnh lên Google Drive trước, sau đó dán link thư mục ở đây. Website chỉ lưu link và quyền xem, không lưu ảnh.</p>
      <fieldset><legend className="text-sm font-semibold text-slate-700">Ai được xem thư mục này?</legend><p className="mt-1 text-xs text-slate-500">Chỉ khách được chọn mới thấy link album trong trang Khoảnh khắc.</p><div className="mt-3 grid max-h-56 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2">{guests.length ? guests.map((guest) => <label key={guest.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-sky-50"><input type="checkbox" checked={draft.guestIds.includes(guest.id)} onChange={() => toggleGuest(guest.id)} className="h-4 w-4 accent-sky-600" /><span>{guest.full_name}<span className="ml-1 text-slate-400">({guest.email})</span></span></label>) : <p className="text-sm text-slate-500">Chưa có khách mời.</p>}</div></fieldset>
      <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"><FolderPlus size={18} />{saving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Tạo thư mục"}</button>
    </form>

    <div className="mt-8"><h3 className="font-semibold text-slate-800">Thư mục đã tạo</h3>{loading ? <p className="mt-3 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Đang tải thư mục...</p> : folders.length === 0 ? <p className="mt-3 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Chưa có thư mục Khoảnh khắc.</p> : <div className="mt-3 grid gap-3 md:grid-cols-2">{folders.map((folder) => <article key={folder.id} className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5"><div className="flex items-start justify-between gap-3"><h4 className="font-semibold text-slate-800">{folder.name}</h4><div className="flex items-center gap-1"><button type="button" onClick={() => editFolder(folder)} aria-label={`Chỉnh sửa ${folder.name}`} className="rounded-lg p-2 text-sky-700 hover:bg-sky-100"><Pencil size={17} /></button><button type="button" onClick={() => void deleteFolder(folder)} aria-label={`Xóa ${folder.name}`} className="rounded-lg p-2 text-rose-600 hover:bg-rose-100"><Trash2 size={17} /></button></div></div><a href={folder.drive_url} target="_blank" rel="noreferrer" className="mt-2 block break-all text-sm text-sky-700 underline">Mở album Drive</a><p className="mt-3 text-xs font-semibold tracking-wide text-slate-500">ĐƯỢC CHIA SẺ VỚI {folder.guests.length} KHÁCH</p><p className="mt-1 text-sm text-slate-600">{folder.guests.map((guest) => guest.full_name).join(", ") || "Chưa chọn khách"}</p></article>)}</div>}</div>
  </section>;
}
