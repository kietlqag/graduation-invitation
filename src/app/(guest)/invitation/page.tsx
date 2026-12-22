
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Pencil, Send, Heart, GraduationCap } from "lucide-react";
import { MapPin, Clock } from "lucide-react";

import { siteConfig } from "@/config/site";

export default function InvitationPage() {
  const [guestName, setGuestName] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [message, setMessage] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [editing, setEditing] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [openingBook, setOpeningBook] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loadingMessage, setLoadingMessage] = useState(true);

  async function handleMessageSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, message }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Không thể gửi lời nhắn.");
        return;
      }

      setSavedAt(typeof result.savedAt === "string" ? result.savedAt : new Date().toISOString());
      setSent(true);
      setEditing(false);
      setJustSubmitted(false);
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSending(false);
    }
  }
  useEffect(() => {
    try {
      const guestData = sessionStorage.getItem("graduation_guest");
      if (!guestData) {
        window.location.replace("/");
        return;
      }

      setGuestName(JSON.parse(guestData).fullName ?? "");
      const token = sessionStorage.getItem("graduation_token") ?? "";
      setAccessToken(token);

      if (token) {
        void fetch(`/api/rsvp?accessToken=${encodeURIComponent(token)}`)
          .then((response) => response.json())
          .then((result) => {
            if (result.success && typeof result.message === "string" && result.message.trim()) {
              setMessage(result.message);
              setSavedAt(typeof result.savedAt === "string" ? result.savedAt : null);
              setSent(true);
            }
          })
          .catch(() => setError("Không thể tải lời nhắn đã gửi."))
          .finally(() => setLoadingMessage(false));
      } else {
        setLoadingMessage(false);
      }
    } catch {
      sessionStorage.removeItem("graduation_guest");
      window.location.replace("/");
    }
  }, []);

  return (
    <main className="graduation-bg min-h-screen overflow-hidden">


      {/* Hero */}
      <section className="relative overflow-hidden px-5 pb-20 pt-8 sm:pb-28 sm:pt-14">
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -18, 0], x: [0, 10, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-sky-200/50 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, 16, 0], x: [0, -12, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-20 bottom-4 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -44 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="text-center lg:text-left"
          >
            <p className="mb-4 font-sans text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase sm:text-sm">
              THƯ MỜI DÀNH RIÊNG CHO
            </p>
            <motion.h1
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="font-serif text-5xl leading-[1.1] text-slate-800 sm:text-6xl lg:text-7xl"
            >
              {guestName}
              <span className="mt-2 block text-3xl italic text-sky-600 sm:text-4xl lg:text-5xl">thân mến</span>
            </motion.h1>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: 88 }}
              transition={{ delay: 0.55, duration: 0.7 }}
              className="mx-auto my-7 h-px bg-sky-300 lg:mx-0"
            />
            <motion.p aria-label={'“Thanh xuân là những tháng ngày dám ước mơ, dám nỗ lực và không ngừng bước tiếp.” Một hành trình đã đi qua, mang theo biết bao kỷ niệm, những lần cố gắng và cả những bài học đáng quý. Hôm nay, khi một cánh cửa mới đang mở ra, Quốc Kiệt mong muốn được chia sẻ niềm vui này cùng những người đã góp phần làm cho thanh xuân của Quốc Kiệt trở nên ý nghĩa. Thân mời bạn đến tham dự Lễ tốt nghiệp và cùng Quốc Kiệt đánh dấu khoảnh khắc đáng nhớ này nhé!'} className="mx-auto max-w-xl text-base leading-8 text-slate-600 sm:text-lg lg:mx-0">
              {Array.from('“Thanh xuân là những tháng ngày dám ước mơ, dám nỗ lực và không ngừng bước tiếp.” Một hành trình đã đi qua, mang theo biết bao kỷ niệm, những lần cố gắng và cả những bài học đáng quý. Hôm nay, khi một cánh cửa mới đang mở ra, Quốc Kiệt mong muốn được chia sẻ niềm vui này cùng những người đã góp phần làm cho thanh xuân của Quốc Kiệt trở nên ý nghĩa. Thân mời bạn đến tham dự Lễ tốt nghiệp và cùng Quốc Kiệt đánh dấu khoảnh khắc đáng nhớ này nhé!').map((character, index) => (
                <span key={index} aria-hidden="true" className="intro-char" style={{ animationDelay: `${1250 + index * 12}ms` }}>{character}</span>
              ))}
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.84, rotate: 4, y: 24 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            transition={{ delay: 0.25, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-sm"
          >
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-5 rounded-[2.5rem] border border-dashed border-sky-300/70"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-white via-sky-50 to-blue-100 p-8 shadow-[0_30px_90px_-35px_rgba(56,130,180,0.45)] sm:p-10">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-sky-200/80" />
              <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full border border-sky-200/80" />
              <div className="relative text-center">
                <p className="font-sans text-xs font-semibold tracking-[0.18em] text-sky-600 uppercase">THÂN MỜI BẠN ĐẾN DỰ</p>
                <p className="mt-5 font-serif text-3xl leading-tight text-slate-800">Lễ tốt nghiệp</p>
                <div className="mx-auto my-6 flex items-center justify-center gap-3 text-sky-400">
                  <span className="h-px w-10 bg-sky-200" /><span className="h-px w-10 bg-sky-200" />
                </div>
                <p className="mb-1 font-serif text-lg font-medium tracking-wide text-sky-700">{new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" }).format(new Date(`${siteConfig.graduation.date}T00:00:00Z`))}</p>
                <p className="font-serif text-5xl text-slate-800">
                  {new Date(`${siteConfig.graduation.date}T00:00:00`).getDate()}
                  <span className="ml-2 text-xl text-sky-600">tháng {new Date(`${siteConfig.graduation.date}T00:00:00`).getMonth() + 1}</span>
                </p>
                <p className="mt-2 text-sm tracking-[0.2em] text-slate-500">{new Date(`${siteConfig.graduation.date}T00:00:00`).getFullYear()}</p>
                <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
                  <Clock size={15} className="text-sky-600" /> {siteConfig.graduation.time}
                </div>
                <div className="mx-auto my-6 h-px w-16 bg-sky-200" />
                <div className="flex items-start justify-center gap-2.5 text-left">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-sky-600" />
                  <div>
                    <p className="text-sm font-semibold leading-5 text-slate-700">{siteConfig.graduation.location}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{siteConfig.graduation.address}</p>
                    <a
                      href="https://maps.app.goo.gl/7vaR37gd7acY33DDA"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-xs font-medium text-sky-600 underline decoration-sky-300 underline-offset-2 transition hover:text-sky-800"
                    >
                      Xem trên bản đồ
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>


      {/* Guest message */}
      <section className="relative overflow-hidden px-5 pb-8 pt-6 sm:pb-10 sm:pt-10">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[min(90vw,60rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-200/30 blur-3xl" />
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto w-full max-w-5xl bg-transparent p-0 shadow-none"
        >
          {loadingMessage ? (
            <p className="py-10 text-center text-sm text-slate-500">Đang tải lời nhắn...</p>
          ) : justSubmitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50 text-sky-500">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="font-serif text-3xl text-slate-800">Cảm ơn bạn!</h2>
              <p className="mt-4 text-base leading-7 text-slate-500">Lời nhắn của bạn đã được gửi. Mình rất trân trọng tình cảm của bạn!</p>
              <p className="mt-5 font-serif text-lg italic text-sky-600">Thân mến, {siteConfig.graduateName}</p>
            </div>
          ) : sent && !editing ? (
            <div className="w-full">
              <div className="relative mx-auto min-h-[280px] w-full max-w-5xl overflow-hidden rounded-[28px] border border-amber-100 bg-[#fffdf8] px-12 pt-5 pb-14 shadow-[0_24px_70px_-38px_rgba(120,90,40,0.35)] sm:px-20">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_39px,#dbeafe_40px)]" />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-10 top-0 w-px bg-rose-200/70 sm:left-14" />
                <div aria-hidden="true" className="pointer-events-none absolute right-16 top-8 text-5xl opacity-[0.10]">🌸</div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-8 right-8 text-5xl opacity-[0.10]">🎓</div>
                {savedAt && <p className="relative z-10 mb-2 text-sm font-medium tracking-wide text-slate-400">Viết lúc {new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeStyle: "short" }).format(new Date(savedAt))}</p>}
                <p className="relative z-10 mt-10 whitespace-pre-wrap font-[Allura,cursive] text-[32px] leading-10 text-slate-700 translate-y-2">{message}</p>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  aria-label="Chỉnh sửa lời nhắn"
                  title="Chỉnh sửa lời nhắn"
                  className="absolute right-4 top-4 z-20 rounded-xl border border-sky-100 bg-white/90 p-2.5 text-sky-600 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-white hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-sky-500"
                >
                  <Pencil size={16} />
                </button>
              </div>
            </div>
          ) : !sent && !bookOpen ? (
            <motion.div initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative flex min-h-[420px] flex-col items-center justify-center px-6 py-10 text-center" style={{ perspective: 2200 }}>
              <motion.div initial={false} animate={{ opacity: openingBook ? 1 : 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[360px] w-64 -translate-x-32 -translate-y-1/2 overflow-hidden rounded-r-xl border border-amber-200 bg-[#fffdf8] shadow-[0_20px_45px_-22px_rgba(40,50,70,0.45)] sm:h-[420px] sm:w-72 sm:-translate-x-36" aria-hidden="true">
                <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,#dbeafe_32px)]" />
                <div className="absolute inset-y-0 left-0 w-px bg-rose-200/70" />
                <div className="absolute inset-y-0 left-0 w-1 bg-amber-200/70 shadow-[0_0_10px_rgba(120,90,40,0.15)]" />
              </motion.div>
              <motion.div
                initial={false}
                animate={openingBook ? { rotateY: [0, -28, -72, -118, -158, -180], scaleX: [1, 0.98, 0.9, 0.96, 1, 1] } : { rotateY: 0, scaleX: 1 }}
                transition={openingBook ? { duration: 1.25, times: [0, 0.16, 0.38, 0.62, 0.84, 1], ease: [0.4, 0, 0.2, 1] } : { duration: 0.3 }}
                style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
                className="relative z-10 h-[360px] w-64 sm:h-[420px] sm:w-72"
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-r-2xl border-y-4 border-r-4 border-blue-950/80 bg-gradient-to-br from-blue-800 via-blue-950 to-slate-950 shadow-[12px_16px_24px_-12px_rgba(15,35,70,0.65)]" style={{ backfaceVisibility: "hidden" }}>
                  <div className="absolute inset-y-0 left-0 w-4 rounded-l-md bg-blue-950 shadow-inner" />
                  <div className="absolute inset-3 rounded-r-xl border border-sky-300/50" />
                  <GraduationCap aria-hidden="true" size={38} strokeWidth={1.5} className="relative z-10 text-sky-200/90" />
                  <div className="relative z-10 px-8 font-serif text-3xl tracking-wide text-sky-100 drop-shadow">Lưu bút</div>
                  <button type="button" onClick={() => { setOpeningBook(true); window.setTimeout(() => setBookOpen(true), 1300); }} disabled={openingBook} className="relative z-10 inline-flex items-center gap-1 rounded-full border border-sky-200/40 bg-sky-100/10 px-2.5 py-1 text-xs font-medium text-sky-50 shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-sky-100/20"><Pencil size={12} />Viết</button>
                </div>
                <div className="absolute inset-y-0 left-0 right-0 overflow-hidden rounded-r-xl border border-amber-200 bg-[#fffdf8] shadow-inner" style={{ transform: "rotateY(180deg) scaleY(1)", backfaceVisibility: "hidden" }}>
                  <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,#dbeafe_32px)]" />
                  <div className="absolute inset-y-0 left-8 w-px bg-rose-200/70" />
                  <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-amber-100/90 to-transparent" />
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, rotateY: -12, scale: 0.97 }} animate={{ opacity: 1, rotateY: 0, scale: 1 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} className="relative" style={{ perspective: 1200 }}>
              <form onSubmit={handleMessageSubmit} className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-[28px] border border-amber-100 bg-[#fffdf8] p-6 shadow-[0_24px_70px_-38px_rgba(120,90,40,0.35)] sm:p-8">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_39px,#dbeafe_40px)]" />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-10 top-0 w-px bg-rose-200/70 sm:left-14" />
                <div aria-hidden="true" className="pointer-events-none absolute right-8 top-5 text-4xl opacity-[0.10]">🌸</div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-5 right-6 text-4xl opacity-[0.10]">🎓</div>
                <textarea id="guest-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Viết lời chúc của bạn..." maxLength={5000} rows={10} className="relative z-10 min-h-[380px] w-full resize-none bg-transparent pl-8 pr-5 pt-6 pb-2 guest-message-handwriting text-slate-700 outline-none placeholder:text-slate-400/70" />
                <p className="relative z-10 mt-2 text-right text-xs tabular-nums text-slate-400">{message.length}/5000</p>
                {error && <p className="relative z-10 mt-3 text-sm text-red-500">{error}</p>}
                <button type="submit" disabled={sending || !message.trim()} className={`relative z-10 mt-5 flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-4 font-semibold text-white transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${message.trim() ? "bg-sky-600 shadow-lg shadow-sky-200/70 hover:bg-sky-700" : "bg-slate-300"}`}>
                  {sending ? "Đang lưu..." : "Lưu vào sổ"}<Send size={18} />
                </button>
              </form>
            </motion.div>
          )}
        </motion.div>
      </section>
      {/* Footer */}
      <footer className="mx-auto w-fit max-w-full rounded-t-2xl border border-b-0 border-sky-100 px-6 py-2 text-center">
        <p className="text-xs tracking-wide text-slate-400">
          © {new Date(`${siteConfig.graduation.date}T00:00:00`).getFullYear()} {siteConfig.graduateName} · Made with my love.
        </p>
      </footer>

    </main>
  );
}
