
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Pencil, Send, Heart } from "lucide-react";
import { MapPin, Clock, GraduationCap } from "lucide-react";

import { siteConfig } from "@/config/site";
import { GuestNav } from "../guest-nav";

export default function InvitationPage() {
  const [guestName, setGuestName] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [editing, setEditing] = useState(false);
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

      setSent(true);
      setEditing(false);
      setJustSubmitted(true);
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

      <GuestNav active="invitation" />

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
            <div className="mb-7 inline-flex items-center rounded-full border border-sky-100 bg-white/75 px-5 py-2 font-sans text-xs font-semibold tracking-[0.18em] text-sky-600 shadow-sm uppercase">
              DẤU MỐC ĐÁNG NHỚ
            </div>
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
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.75 }}
              className="mx-auto max-w-xl text-base leading-8 text-slate-600 sm:text-lg lg:mx-0"
            >
              Một hành trình học tập với biết bao kỷ niệm, thử thách và nỗ lực đã khép lại và giờ đây, khoảnh khắc đánh dấu cột mốc đáng nhớ ấy cũng đã đến. Quốc Kiệt rất vui khi được chia sẻ niềm vui này và trân trọng mời bạn đến tham dự Lễ tốt nghiệp, cùng chứng kiến khoảnh khắc đáng nhớ này với Quốc Kiệt nhé!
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
                <p className="mb-1 font-serif text-lg font-medium tracking-wide text-sky-700">Thứ Sáu</p>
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
      <section className="relative overflow-hidden px-5 pb-24 pt-6 sm:pt-10">
        <motion.div aria-hidden="true" animate={{ x: [0, 35, -15, 0], y: [0, -18, 12, 0], scale: [1, 1.12, 0.92, 1] }} transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute left-[4%] top-24 h-64 w-64 rounded-full bg-sky-200/35 blur-3xl" />
        <motion.div aria-hidden="true" animate={{ x: [0, -30, 12, 0], y: [0, 15, -20, 0], scale: [1, 0.9, 1.15, 1] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="pointer-events-none absolute right-[3%] bottom-20 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl" />
        {[
          { left: "13%", top: "28%", delay: 0, duration: 5.2 },
          { left: "23%", top: "72%", delay: 1.2, duration: 6.1 },
          { right: "15%", top: "35%", delay: 0.7, duration: 5.8 },
          { right: "24%", top: "78%", delay: 1.8, duration: 6.5 },
          { left: "8%", top: "55%", delay: 2.2, duration: 5.5 },
          { right: "8%", top: "58%", delay: 1.4, duration: 6.3 },
        ].map((particle, index) => <motion.span key={index} aria-hidden="true" animate={{ y: [0, -22, 0], x: [0, index % 2 ? 10 : -8, 0], opacity: [0.15, 0.9, 0.2], scale: [0.6, 1.25, 0.7], rotate: [0, 90, 180] }} transition={{ duration: particle.duration, repeat: Infinity, ease: "easeInOut", delay: particle.delay }} style={{ left: particle.left, right: particle.right, top: particle.top }} className="pointer-events-none absolute z-0 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_3px_rgba(56,189,248,0.8)]" />)}
        <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="relative z-10 mx-auto mb-7 flex max-w-3xl items-center justify-center gap-2 text-sky-600"><span className="h-px w-10 bg-sky-200" /><motion.span animate={{ scale: [1, 1.22, 1] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}><Heart size={16} /></motion.span><span className="text-xs font-semibold tracking-[0.18em] uppercase">Lời nhắn gửi yêu thương</span><motion.span animate={{ scale: [1, 1.22, 1] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}><Heart size={16} /></motion.span><span className="h-px w-10 bg-sky-200" /></motion.div>
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-3xl rounded-[32px] border border-white/80 bg-white/95 p-7 shadow-[0_28px_90px_-35px_rgba(48,115,160,0.35)] ring-1 ring-sky-100 sm:p-10 lg:p-12"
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
            <div>
              <p className="text-sm font-medium leading-5 tracking-normal text-slate-700">Lời nhắn của bạn</p>
              <div className="relative mt-3 rounded-xl bg-slate-50 px-4 py-3 pr-12">
                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{message}</p>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  aria-label="Chỉnh sửa lời nhắn"
                  title="Chỉnh sửa lời nhắn"
                  className="absolute right-2 top-2 rounded-lg p-2 text-sky-600 transition hover:bg-sky-100 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-sky-500"
                >
                  <Pencil size={16} />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleMessageSubmit}>
              <label htmlFor="guest-message" className="text-sm font-semibold text-slate-700">
                Cùng gửi lời nhắn nhủ đến mình nhé...
              </label>
              <textarea
                id="guest-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Nhập lời nhắn của bạn..."
                maxLength={2000}
                rows={4}
                className="mt-3 w-full resize-none rounded-xl border-0 border-b-2 border-slate-200 bg-slate-50/70 px-4 py-3 text-sm leading-6 text-slate-700 transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-sky-50/60 focus:ring-0"
              />
              <p className="mt-1 text-right text-xs text-slate-400">{message.length}/2000</p>
              {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
              <button
                type="submit"
                disabled={sending || !message.trim()}
                className={`mt-5 flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${message.trim() ? "bg-gradient-to-r from-sky-600 to-blue-600 shadow-lg shadow-sky-200 hover:shadow-xl" : "bg-slate-300"}`}
              >
                {sending ? "Đang gửi..." : sent ? "Gửi lại lời nhắn" : "Gửi lời nhắn"}
                <Send size={18} />
              </button>
            </form>
          )}
        </motion.div>
      </section>
      {/* Footer */}
      <footer className="border-t border-sky-100 px-5 py-10 text-center">
        <GraduationCap size={27} className="mx-auto mb-3 text-sky-500" />

        <p className="font-serif text-xl text-slate-700">
          Những điều tuyệt vời nhất vẫn đang chờ phía trước.
        </p>

        <p className="mt-3 text-xs tracking-wide text-slate-400">
          {siteConfig.footer}
        </p>
      </footer>

    </main>
  );
}
