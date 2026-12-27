"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Check, Clock, MapPin, Navigation, PartyPopper, X } from "lucide-react";

type PartySlot = { id: string; title: string; date: string; start_time: string; end_time: string; location: string; map_url: string; details: string };

export default function PartyPage() {
  const [accessToken, setAccessToken] = useState("");
  const [slots, setSlots] = useState<PartySlot[]>([]);
  const [choices, setChoices] = useState<Record<string, boolean>>({});
  const [notAttendingAny, setNotAttendingAny] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const guestData = sessionStorage.getItem("graduation_guest");
    const token = sessionStorage.getItem("graduation_token") ?? "";
    if (!guestData || !token) { window.location.replace("/"); return; }
    setAccessToken(token);
    void fetch(`/api/party-schedule?accessToken=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Không thể tải lịch tiệc.");
        setSlots(result.slots ?? []);
        setChoices(result.choices ?? {});
        setNotAttendingAny(result.notAttendingAny ?? false);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Không thể tải lịch tiệc."))
      .finally(() => setLoading(false));
  }, []);

  async function saveChoice(slotId: string) {
    setSaving(slotId); setError(""); setNotice("");
    try {
      const attending = choices[slotId] !== true;
      const response = await fetch("/api/party-schedule", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken, slotId, attending }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Không thể lưu xác nhận.");
      setChoices((current) => {
        const updated = { ...current };
        if (attending) updated[slotId] = true;
        else delete updated[slotId];
        return updated;
      });
      if (attending) setNotAttendingAny(false);
      setNotice(attending ? "Đã lưu xác nhận của bạn." : "Đã bỏ xác nhận tham gia.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể lưu xác nhận."); }
    finally { setSaving(null); }
  }

  async function chooseNoParty() {
    setSaving("all"); setError(""); setNotice("");
    try {
      const response = await fetch("/api/party-schedule", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken, notAttendingAny: true }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Không thể lưu phản hồi.");
      setChoices({}); setNotAttendingAny(true);
      setNotice("Đã lưu phản hồi: Bạn không tham gia.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể lưu phản hồi."); }
    finally { setSaving(null); }
  }

  async function resumePartyChoices() {
    setSaving("all"); setError(""); setNotice("");
    try {
      const response = await fetch("/api/party-schedule", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken, notAttendingAny: false }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Không thể bật lại lịch tiệc.");
      setNotAttendingAny(false);
      setNotice("Bạn có thể chọn lại các lịch muốn tham gia.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Không thể bật lại lịch tiệc."); }
    finally { setSaving(null); }
  }

  return <main className="graduation-bg min-h-screen px-4 pb-16">
    <section className="px-1 pt-6 sm:px-5 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-sm ring-1 ring-sky-100"><PartyPopper size={27} /></div><p className="text-base text-sky-600">Gặp mặt sau buổi lễ</p><p className="mx-auto mt-3 max-w-2xl text-base leading-6 text-slate-500">Xem những lịch bạn được mời và xác nhận buổi nào bạn có thể tham gia.</p></header>
        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="fixed right-4 top-4 z-50 rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm font-normal text-emerald-700 shadow-lg shadow-emerald-900/10" style={{ fontFamily: "'DM Sans', sans-serif" }}>{notice}</p>}
        {!loading && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-white/90 p-4"><p className="text-base text-slate-700">{notAttendingAny ? "Bạn đã xác nhận không tham dự tiệc." : "Xác nhận không tham dự tiệc"}</p>{notAttendingAny ? <button type="button" disabled={saving !== null} onClick={() => void resumePartyChoices()} aria-label="Bật lại lựa chọn tham gia" title="Bật lại lựa chọn tham gia" className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-sky-600 text-white transition hover:bg-sky-700 disabled:opacity-60">{saving === "all" ? <span className="text-xs">…</span> : <Check size={19} />}</button> : <button type="button" disabled={saving !== null} onClick={() => void chooseNoParty()} aria-label="Xác nhận không tham dự tiệc" title="Xác nhận không tham dự tiệc" className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100 disabled:opacity-60">{saving === "all" ? <span className="text-xs">…</span> : <X size={20} />}</button>}</div>}
        {loading ? <div className="rounded-3xl bg-white p-10 text-center text-base text-slate-500 shadow-sm">Đang tải lịch tiệc...</div> : notAttendingAny ? null : slots.length === 0 ? <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-sky-100"><CalendarDays size={30} className="mx-auto text-sky-400" /><p className="mt-4 text-base text-slate-800">Chưa có lịch tiệc dành cho bạn</p><p className="mt-2 text-base text-slate-500">Nếu có buổi tiệc phù hợp, lịch sẽ xuất hiện tại đây.</p></div> : <>
          <h2 className="text-base font-normal text-slate-800" style={{ fontFamily: "'DM Sans', sans-serif" }}>Các lịch đã tạo (có thể chọn nhiều lịch)</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {slots.map((slot) => {
              const confirmed = choices[slot.id] === true;
              const eventDate = new Date(`${slot.date}T00:00:00Z`);
              const weekday = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" }).format(eventDate);
              return (
                <article key={slot.id} className="relative overflow-hidden rounded-[28px] border border-sky-200 bg-[#fffdfb] shadow-[0_18px_45px_-30px_rgba(30,90,140,0.55)]">
                  <div className={`relative px-5 pb-8 pt-5 text-white ${confirmed ? "bg-gradient-to-br from-sky-700 via-blue-700 to-indigo-800" : "bg-gradient-to-br from-slate-500 via-slate-600 to-slate-700"}`}>
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-white/30" />
                    <h3 className="relative z-10 mt-2 pr-10 text-lg font-medium tracking-normal" style={{ fontFamily: "'DM Sans', sans-serif" }}>{slot.title}</h3>
                    <CalendarDays aria-hidden="true" className="absolute right-5 top-1/2 h-10 w-10 -translate-y-1/2 text-white/15" />
                  </div>
                  <div className="relative -mt-3 mx-3 mb-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:mx-4 sm:mb-4 sm:p-5">
                    <div className="flex justify-center">
                      <div className="w-36 overflow-hidden rounded-2xl border border-sky-200 bg-sky-50 text-sky-800 shadow-sm">
                        <div className="flex justify-center bg-sky-600 px-2 py-1.5 text-xs font-semibold tracking-wide text-white uppercase"><span>{new Intl.DateTimeFormat("vi-VN", { month: "long", timeZone: "UTC" }).format(eventDate)} NĂM {eventDate.getUTCFullYear()}</span></div>
                        <div className="flex h-[78px] flex-col items-center justify-center -translate-y-[6px] gap-1">
                          <span className="font-serif text-4xl leading-[1.1]">{eventDate.getUTCDate()}</span>
                          <span className="text-sm font-medium text-sky-700">{weekday}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-2 border-t border-dashed border-sky-200 pt-3 text-sm text-slate-600">
                      <p className="flex items-center gap-2"><Clock size={16} className="shrink-0 text-sky-600" />{slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}</p>
                      <div className="flex items-center gap-2"><MapPin size={16} className="shrink-0 text-sky-600" /><span className="min-w-0 flex-1">{slot.location}</span>{slot.map_url && <a href={slot.map_url} target="_blank" rel="noopener noreferrer" aria-label={`Mở bản đồ địa điểm ${slot.location}`} title="Mở Google Maps" className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 shadow-sm transition hover:border-sky-300 hover:bg-sky-100"><Navigation size={19} strokeWidth={2.5} /></a>}</div>
                      {slot.details && <p className="mt-1 leading-5 text-slate-500">{slot.details}</p>}
                    </div>
                    <button type="button" disabled={saving !== null} onClick={() => void saveChoice(slot.id)} className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition ${confirmed ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100" : "bg-sky-600 text-white shadow-md shadow-sky-200/60 hover:bg-sky-700"}`}><Check size={16} />{saving === slot.id ? "Đang lưu..." : confirmed ? "Bỏ xác nhận" : "Có thể tham gia lịch này"}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </>}
      </div>
    </section>
  </main>;
}
