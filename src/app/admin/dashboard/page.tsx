"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, Clock3, MapPin, Plus, Trash2, Pencil, X } from "lucide-react";
import { MomentsAdminPanel } from "./moments-admin-panel";

type Guest = {
  id: string;
  full_name: string;
  email: string;
  invitation_email_sent: boolean;
  rsvps: { message: string | null; updated_at: string | null }[] | { message: string | null; updated_at: string | null } | null;
};
type PartySlot = { id: string; title: string; date: string; start_time: string; end_time: string; location: string; map_url: string; details: string; guest_ids: string[]; invited_guests: { id: string; full_name: string; email: string; attending: boolean | null }[] };
type NoPartyGuest = { id: string; full_name: string; email: string };
type SlotDraft = Omit<PartySlot, "id" | "invited_guests">;
const emptyDraft: SlotDraft = { title: "", date: "", start_time: "", end_time: "", location: "", map_url: "", details: "", guest_ids: [] };

export default function AdminDashboardPage() {
  const router = useRouter();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [slots, setSlots] = useState<PartySlot[]>([]);
  const [noPartyGuests, setNoPartyGuests] = useState<NoPartyGuest[]>([]);
  const [activeTab, setActiveTab] = useState<"guests" | "schedule" | "moments">("guests");
  const [search, setSearch] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [draft, setDraft] = useState<SlotDraft>(emptyDraft);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadGuests = useCallback(async () => {
    const response = await fetch("/api/admin/guests");
    if (response.status === 401) { router.replace("/admin/login"); return; }
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không thể tải dữ liệu.");
    setGuests(result.guests);
  }, [router]);

  const loadSlots = useCallback(async () => {
    const response = await fetch("/api/admin/party-schedule");
    if (response.status === 401) { router.replace("/admin/login"); return; }
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không thể tải lịch tiệc.");
    setSlots(result.slots);
    setNoPartyGuests(result.noPartyGuests ?? []);
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void Promise.all([loadGuests(), loadSlots()])
        .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Có lỗi xảy ra."))
        .finally(() => setLoading(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadGuests, loadSlots]);

  const filteredGuests = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");
    if (!query) return guests;
    return guests.filter((guest) => `${guest.full_name} ${guest.email}`.toLocaleLowerCase("vi").includes(query));
  }, [guests, search]);
  const messageCount = guests.filter((guest) => {
    const rsvp = Array.isArray(guest.rsvps) ? guest.rsvps[0] : guest.rsvps;
    return Boolean(rsvp?.message?.trim());
  }).length;

  async function handleAddGuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/guests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName, email }) });
      const result = await response.json();
      if (response.status === 401) return router.replace("/admin/login");
      if (!response.ok) throw new Error(result.message || "Không thể thêm khách mời.");
      setFullName(""); setEmail(""); setNotice("Đã thêm khách mời."); await loadGuests();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Có lỗi xảy ra."); }
    finally { setSaving(false); }
  }

  async function handleInvitationEmailToggle(guest: Guest) {
    setError(""); setNotice(""); const nextValue = !guest.invitation_email_sent;
    const response = await fetch("/api/admin/guests", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: guest.id, invitationEmailSent: nextValue }) });
    const result = await response.json();
    if (response.status === 401) return router.replace("/admin/login");
    if (!response.ok) { setError(result.message || "Không thể cập nhật trạng thái email."); return; }
    setGuests((current) => current.map((item) => item.id === guest.id ? { ...item, invitation_email_sent: nextValue } : item));
    setNotice(nextValue ? "Đã đánh dấu đã gửi email mời." : "Đã bỏ đánh dấu email mời.");
  }
  async function handleDeleteGuest(guest: Guest) {
    if (!window.confirm(`Xóa khách mời ${guest.full_name}?`)) return;
    setError(""); setNotice("");
    const response = await fetch(`/api/admin/guests?id=${encodeURIComponent(guest.id)}`, { method: "DELETE" });
    const result = await response.json();
    if (response.status === 401) return router.replace("/admin/login");
    if (!response.ok) { setError(result.message || "Không thể xóa khách mời."); return; }
    setNotice("Đã xóa khách mời."); await Promise.all([loadGuests(), loadSlots()]);
  }
  async function handleSaveSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setSaving(true);
    try {
      const response = await fetch("/api/admin/party-schedule", { method: editingSlotId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editingSlotId ? { ...draft, id: editingSlotId } : draft) });
      const result = await response.json();
      if (response.status === 401) return router.replace("/admin/login");
      if (!response.ok) throw new Error(result.message || "Không thể lưu lịch.");
      setDraft(emptyDraft); setEditingSlotId(null); setNotice(editingSlotId ? "Đã cập nhật lịch tiệc." : "Đã thêm lịch tiệc."); await loadSlots();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Có lỗi xảy ra."); }
    finally { setSaving(false); }
  }
  function handleEditSlot(slot: PartySlot) {
    setDraft({ title: slot.title, date: slot.date, start_time: slot.start_time.slice(0, 5), end_time: slot.end_time.slice(0, 5), location: slot.location, map_url: slot.map_url ?? "", details: slot.details, guest_ids: slot.guest_ids });
    setEditingSlotId(slot.id);
    setError(""); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function handleCancelEdit() { setDraft(emptyDraft); setEditingSlotId(null); }
  async function handleDeleteSlot(id: string) {
    setError(""); setNotice("");
    const response = await fetch(`/api/admin/party-schedule?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const result = await response.json();
    if (response.status === 401) return router.replace("/admin/login");
    if (!response.ok) { setError(result.message || "Không thể xóa lịch."); return; }
    setNotice("Đã xóa lịch."); await loadSlots();
  }
  async function handleLogout() { await fetch("/api/admin/auth", { method: "DELETE" }); router.replace("/admin/login"); }
  function toggleGuest(id: string) { setDraft((current) => ({ ...current, guest_ids: current.guest_ids.includes(id) ? current.guest_ids.filter((item) => item !== id) : [...current.guest_ids, id] })); }

  return (
    <main className="graduation-bg min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-semibold tracking-[0.2em] text-sky-600 uppercase">Quản trị</p></div><button onClick={handleLogout} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">Đăng xuất</button></header>
        <nav aria-label="Các mục quản trị" className="mt-7 flex gap-2 border-b border-sky-200">
          <button type="button" role="tab" aria-selected={activeTab === "guests"} onClick={() => setActiveTab("guests")} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${activeTab === "guests" ? "border-b-2 border-sky-600 bg-white text-sky-800" : "text-slate-500 hover:bg-white/60 hover:text-slate-700"}`}>Khách mời</button>
          <button type="button" role="tab" aria-selected={activeTab === "schedule"} onClick={() => setActiveTab("schedule")} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${activeTab === "schedule" ? "border-b-2 border-sky-600 bg-white text-sky-800" : "text-slate-500 hover:bg-white/60 hover:text-slate-700"}`}>Lịch tiệc</button>
          <button type="button" role="tab" aria-selected={activeTab === "moments"} onClick={() => setActiveTab("moments")} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${activeTab === "moments" ? "border-b-2 border-sky-600 bg-white text-sky-800" : "text-slate-500 hover:bg-white/60 hover:text-slate-700"}`}>Khoảnh khắc</button>
        </nav>

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}

        {activeTab === "guests" ? <>
          <section className="mt-7 grid gap-4 sm:grid-cols-3"><div className="glass-card rounded-2xl p-5"><p className="text-sm text-slate-500">Tổng khách mời</p><p className="mt-2 text-3xl font-semibold text-slate-800">{guests.length}</p></div><div className="glass-card rounded-2xl p-5"><p className="text-sm text-slate-500">Đã gửi lời chúc</p><p className="mt-2 text-3xl font-semibold text-sky-700">{messageCount}</p></div><div className="glass-card rounded-2xl p-5"><p className="text-sm text-slate-500">Chưa gửi lời chúc</p><p className="mt-2 text-3xl font-semibold text-slate-700">{guests.length - messageCount}</p></div></section>
          <section className="glass-card mt-6 rounded-3xl p-5 sm:p-7"><h2 className="font-serif text-xl text-slate-800">Thêm khách mời</h2><form onSubmit={handleAddGuest} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><input required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Họ và tên" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><button disabled={saving} className="rounded-xl bg-sky-600 px-5 py-3 font-semibold text-white hover:bg-sky-700 disabled:opacity-60">{saving ? "Đang thêm..." : "Thêm khách"}</button></form></section>
          <section className="glass-card mt-6 rounded-3xl p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-xl text-slate-800">Danh sách khách mời</h2><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm tên hoặc email" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 sm:w-72" /></div>
            {loading ? <p className="py-10 text-center text-slate-500">Đang tải danh sách...</p> : filteredGuests.length === 0 ? <p className="py-10 text-center text-slate-500">Chưa có khách mời phù hợp.</p> : <div className="mt-5 space-y-3">{filteredGuests.map((guest) => { const rsvp = Array.isArray(guest.rsvps) ? guest.rsvps[0] : guest.rsvps; return <article key={guest.id} className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4 shadow-sm shadow-sky-100/70 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-800">{guest.full_name}</h3><p className="mt-1 text-sm text-slate-500">{guest.email}</p></div><div className="flex items-center gap-3"><label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={guest.invitation_email_sent} onChange={() => void handleInvitationEmailToggle(guest)} className="h-4 w-4 accent-sky-600" />Đã gửi mail mời</label><button onClick={() => void handleDeleteGuest(guest)} className="rounded-lg px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50">Xóa</button></div></div><div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3"><p className="text-xs font-bold tracking-wide text-sky-800 uppercase">Lời chúc</p>{rsvp?.message?.trim() ? <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-6 text-slate-800">{rsvp.message}</p> : <p className="mt-2 text-sm italic text-slate-500">Chưa nhận được lời chúc</p>}</div></article>; })}</div>}
          </section>
        </> : activeTab === "moments" ? <MomentsAdminPanel guests={guests.map(({ id, full_name, email }) => ({ id, full_name, email }))} /> : <section role="tabpanel" className="glass-card mt-6 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700"><CalendarDays size={24} /></div><div><h2 className="mt-1 font-serif text-2xl text-slate-800">Lịch tiệc sau lễ</h2><p className="mt-1 text-sm text-slate-500">Tạo các lịch riêng và chọn nhóm khách được mời từng buổi.</p></div></div>
          <form onSubmit={handleSaveSlot} className="mt-7 space-y-5 rounded-2xl border border-sky-100 bg-white/70 p-5">
            <div className="flex items-center justify-between gap-3"><h3 className="font-semibold text-slate-800">{editingSlotId ? "Chỉnh sửa lịch tiệc" : "Thêm lịch tiệc"}</h3>{editingSlotId && <button type="button" onClick={handleCancelEdit} className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"><X size={16} />Hủy chỉnh sửa</button>}</div>
            <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium text-slate-700">Tên buổi tiệc<input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Ví dụ: Ăn trưa cùng gia đình" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label><label className="text-sm font-medium text-slate-700">Ngày tiệc<input required type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label><label className="text-sm font-medium text-slate-700">Bắt đầu<input required type="time" value={draft.start_time} onChange={(e) => setDraft({ ...draft, start_time: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label><label className="text-sm font-medium text-slate-700">Kết thúc<input required type="time" value={draft.end_time} onChange={(e) => setDraft({ ...draft, end_time: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Địa điểm<input required value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="Nhà hàng hoặc địa chỉ" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Link Google Maps (không bắt buộc)<input type="url" value={draft.map_url} onChange={(e) => setDraft({ ...draft, map_url: e.target.value })} placeholder="https://maps.app.goo.gl/..." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Ghi chú (không bắt buộc)<textarea value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3" /></label></div>
            <fieldset><legend className="text-sm font-semibold text-slate-700">Ai sẽ thấy lịch này?</legend><p className="mt-1 text-xs text-slate-500">Chỉ khách được chọn mới thấy và phản hồi lịch này.</p><div className="mt-3 grid max-h-56 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2">{guests.length === 0 ? <p className="text-sm text-slate-500">Chưa có khách mời.</p> : guests.map((guest) => <label key={guest.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-sky-50"><input type="checkbox" checked={draft.guest_ids.includes(guest.id)} onChange={() => toggleGuest(guest.id)} className="h-4 w-4 accent-sky-600" /><span>{guest.full_name}<span className="ml-1 text-slate-400">({guest.email})</span></span></label>)}</div></fieldset>
            <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 font-semibold text-white hover:bg-sky-700 disabled:opacity-60">{!editingSlotId && <Plus size={18} />}{saving ? "Đang lưu..." : editingSlotId ? "Lưu thay đổi" : "Thêm lịch"}</button>
          </form>
          <section className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/70 p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-slate-800">Không tham gia buổi tiệc nào</h3><span className="rounded-full bg-white px-3 py-1 text-sm text-rose-700">{noPartyGuests.length} khách</span></div>{noPartyGuests.length ? <ul className="mt-4 grid gap-2 sm:grid-cols-2">{noPartyGuests.map((guest) => <li key={guest.id} className="rounded-xl bg-white px-4 py-3"><p className="text-sm font-medium text-slate-800">{guest.full_name}</p><p className="mt-0.5 text-xs text-slate-500">{guest.email}</p></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">Chưa có khách nào chọn không tham gia.</p>}</section>
            <div className="mt-8"><h3 className="font-semibold text-slate-800">Các lịch đã tạo</h3>{slots.length === 0 ? <p className="mt-3 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Chưa có lịch tiệc nào.</p> : <div className="mt-3 grid gap-3 md:grid-cols-2">{slots.map((slot) => { const confirmed = slot.invited_guests.filter((guest) => guest.attending === true); const pending = slot.invited_guests.filter((guest) => guest.attending !== true); const percent = slot.invited_guests.length ? Math.round((confirmed.length / slot.invited_guests.length) * 100) : 0; return <article key={slot.id} className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5"><div className="flex items-start justify-between gap-3"><h4 className="font-semibold text-slate-800">{slot.title}</h4><div className="flex items-center gap-1"><button type="button" onClick={() => handleEditSlot(slot)} aria-label={`Chỉnh sửa ${slot.title}`} title="Chỉnh sửa" className="rounded-lg p-2 text-sky-700 hover:bg-sky-100"><Pencil size={17} /></button><button type="button" onClick={() => void handleDeleteSlot(slot.id)} aria-label={`Xóa ${slot.title}`} title="Xóa" className="rounded-lg p-2 text-rose-600 hover:bg-rose-100"><Trash2 size={17} /></button></div></div><p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} />{new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${slot.date}T00:00:00Z`))}</p><p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><Clock3 size={16} />{slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}</p><p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><MapPin size={16} />{slot.location}{slot.map_url && <a href={slot.map_url} target="_blank" rel="noopener noreferrer" aria-label={`Mở bản đồ địa điểm ${slot.location}`} title="Mở Google Maps" className="ml-1 inline-flex rounded-md p-1 text-sky-700 hover:bg-sky-100"><ArrowUpRight size={16} /></a>}</p>{slot.details && <p className="mt-2 text-sm text-slate-500">{slot.details}</p>}<div className="mt-3 border-t border-sky-200 pt-3"><div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="text-slate-600">Đã xác nhận: <strong className="text-emerald-700">{confirmed.length}/{slot.invited_guests.length} khách ({percent}%)</strong></span><span className="text-slate-500">Hiện với {slot.invited_guests.length} khách</span></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-semibold text-emerald-700">ĐÃ XÁC NHẬN ({confirmed.length})</p>{confirmed.length ? <ul className="mt-1 space-y-1 text-sm text-slate-700">{confirmed.map((guest) => <li key={guest.id}>{guest.full_name}</li>)}</ul> : <p className="mt-1 text-sm text-slate-400">Chưa có</p>}</div><div><p className="text-xs font-semibold text-slate-500">CHƯA XÁC NHẬN ({pending.length})</p>{pending.length ? <ul className="mt-1 space-y-1 text-sm text-slate-700">{pending.map((guest) => <li key={guest.id}>{guest.full_name}</li>)}</ul> : <p className="mt-1 text-sm text-slate-400">Không có</p>}</div></div></div></article>; })}</div>}</div>
        </section>}
      </div>
    </main>
  );
}
