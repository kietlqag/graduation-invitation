"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock3, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";

type Guest = {
  id: string;
  full_name: string;
  email: string;
  invitation_email_sent: boolean;
  rsvps: { message: string | null; attendance: string | null; updated_at: string | null }[] | { message: string | null; attendance: string | null; updated_at: string | null } | null;
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [activeTab, setActiveTab] = useState<"guests" | "schedule">("guests");
  const [search, setSearch] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadGuests = useCallback(async () => {
    const response = await fetch("/api/admin/guests");
    if (response.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không thể tải dữ liệu.");
    setGuests(result.guests);
  }, [router]);

  useEffect(() => {
    loadGuests()
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Có lỗi xảy ra."))
      .finally(() => setLoading(false));
  }, [loadGuests]);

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
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email }),
      });
      const result = await response.json();
      if (response.status === 401) return router.replace("/admin/login");
      if (!response.ok) throw new Error(result.message || "Không thể thêm khách mời.");
      setFullName("");
      setEmail("");
      setNotice("Đã thêm khách mời.");
      await loadGuests();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Có lỗi xảy ra.");
    } finally {
      setSaving(false);
    }
  }

  async function handleInvitationEmailToggle(guest: Guest) {
    setError("");
    setNotice("");
    const nextValue = !guest.invitation_email_sent;
    const response = await fetch("/api/admin/guests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: guest.id, invitationEmailSent: nextValue }),
    });
    const result = await response.json();
    if (response.status === 401) return router.replace("/admin/login");
    if (!response.ok) {
      setError(result.message || "Không thể cập nhật trạng thái email.");
      return;
    }
    setGuests((current) => current.map((item) => item.id === guest.id ? { ...item, invitation_email_sent: nextValue } : item));
    setNotice(nextValue ? "Đã đánh dấu đã gửi email mời." : "Đã bỏ đánh dấu email mời.");
  }
  async function handleDeleteGuest(guest: Guest) {
    if (!window.confirm(`Xóa khách mời ${guest.full_name}?`)) return;
    setError("");
    setNotice("");
    const response = await fetch(`/api/admin/guests?id=${encodeURIComponent(guest.id)}`, { method: "DELETE" });
    const result = await response.json();
    if (response.status === 401) return router.replace("/admin/login");
    if (!response.ok) {
      setError(result.message || "Không thể xóa khách mời.");
      return;
    }
    setNotice("Đã xóa khách mời.");
    await loadGuests();
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.replace("/admin/login");
  }

  return (
    <main className="graduation-bg min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-sky-600 uppercase">Quản trị</p>
          </div>
          <button onClick={handleLogout} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">Đăng xuất</button>
        </header>

        <nav aria-label="Các mục quản trị" className="mt-7 flex gap-2 border-b border-sky-200">
          <button type="button" role="tab" aria-selected={activeTab === "guests"} onClick={() => setActiveTab("guests")} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${activeTab === "guests" ? "border-b-2 border-sky-600 bg-white text-sky-800" : "text-slate-500 hover:bg-white/60 hover:text-slate-700"}`}>
            Guest and Wish
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "schedule"} onClick={() => setActiveTab("schedule")} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${activeTab === "schedule" ? "border-b-2 border-sky-600 bg-white text-sky-800" : "text-slate-500 hover:bg-white/60 hover:text-slate-700"}`}>
            Party Schedule
          </button>
        </nav>

        {activeTab === "guests" ? (
          <>        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="glass-card rounded-2xl p-5"><p className="text-sm text-slate-500">Tổng khách mời</p><p className="mt-2 text-3xl font-semibold text-slate-800">{guests.length}</p></div>
          <div className="glass-card rounded-2xl p-5"><p className="text-sm text-slate-500">Đã gửi lời chúc</p><p className="mt-2 text-3xl font-semibold text-sky-700">{messageCount}</p></div>
          <div className="glass-card rounded-2xl p-5"><p className="text-sm text-slate-500">Chưa gửi lời chúc</p><p className="mt-2 text-3xl font-semibold text-slate-700">{guests.length - messageCount}</p></div>
        </section>

        <section className="glass-card mt-6 rounded-3xl p-5 sm:p-7">
          <h2 className="font-serif text-xl text-slate-800">Thêm khách mời</h2>
          <form onSubmit={handleAddGuest} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Họ và tên" className="rounded-xl border border-slate-200 bg-white px-4 py-3" />
            <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className="rounded-xl border border-slate-200 bg-white px-4 py-3" />
            <button disabled={saving} className="rounded-xl bg-sky-600 px-5 py-3 font-semibold text-white hover:bg-sky-700 disabled:opacity-60">{saving ? "Đang thêm..." : "Thêm khách"}</button>
          </form>
        </section>

        <section className="glass-card mt-6 rounded-3xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-slate-800">Danh sách khách mời</h2>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm tên hoặc email" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 sm:w-72" />
          </div>
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
          {loading ? <p className="py-10 text-center text-slate-500">Đang tải danh sách...</p> : filteredGuests.length === 0 ? <p className="py-10 text-center text-slate-500">Chưa có khách mời phù hợp.</p> : (
            <div className="mt-5 space-y-3">
              {filteredGuests.map((guest) => {
                const rsvp = Array.isArray(guest.rsvps) ? guest.rsvps[0] : guest.rsvps;
                return (
                  <article key={guest.id} className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4 shadow-sm shadow-sky-100/70 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div><h3 className="font-semibold text-slate-800">{guest.full_name}</h3><p className="mt-1 text-sm text-slate-500">{guest.email}</p></div>
                                            <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                          <input type="checkbox" checked={guest.invitation_email_sent} onChange={() => void handleInvitationEmailToggle(guest)} className="h-4 w-4 accent-sky-600" />
                          Đã gửi mail mời
                        </label>
                        <button onClick={() => void handleDeleteGuest(guest)} className="rounded-lg px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50">Xóa</button>
                      </div>
                    </div>
                    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                      <p className="text-xs font-bold tracking-wide text-sky-800 uppercase">Lời chúc</p>
                      {rsvp?.message?.trim() ? <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-6 text-slate-800">{rsvp.message}</p> : <p className="mt-2 text-sm italic text-slate-500">Chưa nhận được lời chúc</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
          </>
        ) : (
          <section role="tabpanel" className="glass-card mt-6 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700"><CalendarDays size={24} /></div>
              <div>
                <p className="text-sm font-semibold tracking-wide text-sky-700 uppercase">Party Schedule</p>
                <h2 className="mt-1 font-serif text-2xl text-slate-800">Lễ tốt nghiệp {siteConfig.graduateName}</h2>
              </div>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5"><CalendarDays className="text-sky-700" size={20} /><p className="mt-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">Ngày tổ chức</p><p className="mt-1 font-semibold text-slate-800">{new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${siteConfig.graduation.date}T00:00:00Z`))}</p></div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5"><Clock3 className="text-sky-700" size={20} /><p className="mt-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">Thời gian</p><p className="mt-1 font-semibold text-slate-800">{siteConfig.graduation.time}</p></div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5"><MapPin className="text-sky-700" size={20} /><p className="mt-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">Địa điểm</p><p className="mt-1 font-semibold text-slate-800">{siteConfig.graduation.location}</p><p className="mt-1 text-sm leading-6 text-slate-600">{siteConfig.graduation.address}</p><a href="https://maps.app.goo.gl/7vaR37gd7acY33DDA" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-sky-700 underline underline-offset-4 hover:text-sky-900">Mở Google Maps</a></div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
