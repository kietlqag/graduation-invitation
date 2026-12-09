
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  MapPin,
  Clock,
  GraduationCap,
  Heart,
  Send,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
  PartyPopper,
  HeartHandshake,
  Sparkle,
} from "lucide-react";

import { siteConfig } from "@/config/site";

interface Guest {
  id: string;
  fullName: string;
}

type Attendance = "yes" | "no";

export default function InvitationPage() {
  const [guest, setGuest] = useState<Guest | null>(null);
  const [accessToken, setAccessToken] = useState("");

  const [attendance, setAttendance] = useState<Attendance | "">("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    try {
      const guestData = sessionStorage.getItem("graduation_guest");
      const token = sessionStorage.getItem("graduation_token");

      if (!guestData || !token) {
        window.location.replace("/");
        return;
      }

      setGuest(JSON.parse(guestData));
      setAccessToken(token);
    } catch {
      sessionStorage.removeItem("graduation_guest");
      sessionStorage.removeItem("graduation_token");
      window.location.replace("/");
    } finally {
      setChecking(false);
    }
  }, []);

  async function handleRSVP(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    if (!attendance) {
      setError("Vui lòng chọn trạng thái tham dự.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accessToken,
          attendance,
          message,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Không thể gửi xác nhận.");
        return;
      }

      setSuccess(true);

      if (attendance === "yes") {
        confetti({
          particleCount: 120,
          spread: 85,
          origin: { y: 0.65 },
          colors: ["#78B9E8", "#B8E0F8", "#FFFFFF", "#4A90C2"],
        });
      }
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  if (checking || !guest) {
    return (
      <main className="graduation-bg min-h-screen flex items-center justify-center">
        <LoaderCircle className="animate-spin text-sky-500" size={35} />
      </main>
    );
  }

  return (
    <main className="graduation-bg min-h-screen overflow-hidden">

      {/* Navigation */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a
          href="/"
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-sky-600 transition"
        >
          <ArrowLeft size={17} />
          Trang chủ
        </a>

        <div className="flex items-center gap-2 text-sky-600">
          <GraduationCap size={22} />
          <span className="font-serif text-lg">Lễ tốt nghiệp</span>
        </div>
      </nav>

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
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white/75 px-5 py-2 text-xs tracking-[0.2em] text-sky-600 shadow-sm uppercase">
              <Sparkles size={14} /> DẤU MỐC ĐÁNG NHỚ
            </div>
            <p className="mb-4 text-xs font-semibold tracking-[0.28em] text-slate-400 uppercase sm:text-sm">
              THƯ MỜI DÀNH RIÊNG CHO
            </p>
            <motion.h1
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="font-serif text-5xl leading-[1.1] text-slate-800 sm:text-6xl lg:text-7xl"
            >
              {guest.fullName}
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
              <motion.div
                animate={{ y: [0, -7, 0], rotate: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-xl shadow-sky-300/50"
              >
                <GraduationCap size={42} strokeWidth={1.5} />
              </motion.div>
              <div className="relative text-center">
                <p className="text-xs font-semibold tracking-[0.3em] text-sky-600 uppercase">CÙNG CHUNG VUI</p>
                <p className="mt-5 font-serif text-3xl leading-tight text-slate-800">Lễ tốt nghiệp</p>
                <div className="mx-auto my-6 flex items-center justify-center gap-3 text-sky-400">
                  <span className="h-px w-10 bg-sky-200" /><Sparkle size={15} /><span className="h-px w-10 bg-sky-200" />
                </div>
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
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* RSVP */}
      <section id="rsvp" className="px-5 pb-24">
        {!success ? (
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto grid max-w-5xl overflow-hidden rounded-[32px] bg-white shadow-[0_28px_90px_-45px_rgba(48,115,160,0.45)] ring-1 ring-sky-100 lg:grid-cols-[0.82fr_1.18fr]"
          >
            <div className="relative flex items-center overflow-hidden bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 px-7 py-9 text-white sm:px-9 sm:py-10">
              <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/15" />
              <div className="absolute -right-6 -top-10 h-40 w-40 rounded-full border border-white/15" />
              <div className="relative max-w-sm">
                <motion.div
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25"
                >
                  <Heart size={23} />
                </motion.div>
                <h2 className="font-serif text-[1.35rem] leading-snug sm:text-[1.65rem]">
                  Sự hiện diện của bạn sẽ làm ngày đặc biệt này trở nên ý nghĩa hơn.
                </h2>
              </div>
            </div>

            <form onSubmit={handleRSVP} className="p-7 sm:p-10 lg:p-12">
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <motion.button
                  type="button"
                  onClick={() => setAttendance("yes")}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${attendance === "yes" ? "border-emerald-400 bg-emerald-50 text-emerald-800 shadow-sm shadow-emerald-100" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/50"}`}
                >
                  <PartyPopper size={20} className={attendance === "yes" ? "text-emerald-600" : "text-slate-400"} />
                  <span className="flex-1 text-sm font-semibold">Có, mình sẽ đến</span>
                  <AnimatePresence>
                    {attendance === "yes" && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><CheckCircle2 size={18} /></motion.span>}
                  </AnimatePresence>
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => setAttendance("no")}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${attendance === "no" ? "border-rose-300 bg-rose-50 text-rose-800 shadow-sm shadow-rose-100" : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50/50"}`}
                >
                  <HeartHandshake size={20} className={attendance === "no" ? "text-rose-500" : "text-slate-400"} />
                  <span className="flex-1 text-sm font-semibold">Rất tiếc, mình không thể sắp xếp</span>
                  <AnimatePresence>
                    {attendance === "no" && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><CheckCircle2 size={18} /></motion.span>}
                  </AnimatePresence>
                </motion.button>
              </div>

              <div className="mt-8">
                <label htmlFor="rsvp-message" className="text-sm font-semibold text-slate-700">
                  Gửi lời nhắn đến {siteConfig.graduateName}
                  <span className="ml-2 font-normal text-slate-400">(không bắt buộc)</span>
                </label>
                <textarea
                  id="rsvp-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Viết đôi lời chúc..."
                  maxLength={2000}
                  rows={3}
                  className="mt-3 w-full resize-none rounded-xl border-0 border-b-2 border-slate-200 bg-slate-50/70 px-4 py-3 text-sm leading-6 text-slate-700 transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-sky-50/60 focus:ring-0"
                />
                <motion.p key={message.length} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} className="mt-1 text-right text-xs text-slate-400">{message.length}/2000</motion.p>
              </div>

              {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

              <motion.button
                type="submit"
                disabled={loading || !attendance}
                whileHover={attendance && !loading ? { y: -2 } : undefined}
                whileTap={attendance && !loading ? { scale: 0.99 } : undefined}
                className={`mt-5 flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 font-semibold text-white transition ${attendance ? "bg-gradient-to-r from-sky-600 to-blue-600 shadow-lg shadow-sky-200 hover:shadow-xl" : "bg-slate-300"}`}
              >
                {loading ? <><LoaderCircle size={19} className="animate-spin" /> Đang gửi...</> : <>Gửi lời xác nhận <Send size={18} /></>}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card mx-auto max-w-3xl rounded-[32px] px-8 py-12 text-center sm:px-14"
          >
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -8, 0] }} transition={{ type: "spring", delay: 0.15 }} className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-sky-50 text-sky-500">
              <CheckCircle2 size={48} />
            </motion.div>
            <h2 className="font-serif text-3xl text-slate-800">Cảm ơn bạn!</h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              {attendance === "yes"
                ? "Mình rất vui vì bạn sẽ cùng chia sẻ khoảnh khắc đặc biệt này. Hẹn gặp bạn nhé!"
                : "Dù không thể gặp nhau trong dịp này, mình vẫn rất trân trọng tình cảm của bạn. Hẹn gặp lại bạn vào một dịp gần nhất nhé!"}
            </p>
            <p className="mt-6 font-serif text-xl italic text-sky-600">Thân mến, {siteConfig.graduateName}</p>
          </motion.div>
        )}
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
