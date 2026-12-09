
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Clock,
  GraduationCap,
  Heart,
  Send,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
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
      <section className="relative px-5 pt-12 pb-20 sm:pt-20">

        <div className="pointer-events-none absolute top-10 left-10 h-40 w-40 rounded-full bg-sky-200/40 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="relative mx-auto max-w-3xl text-center"
        >
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white/70 px-5 py-2 text-xs tracking-[0.2em] text-sky-600 uppercase">
            <Sparkles size={14} />
            DẤU MỐC ĐÁNG NHỚ
          </div>

          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full border border-sky-100 bg-white shadow-xl shadow-sky-100">
            <GraduationCap size={48} strokeWidth={1.2} className="text-sky-500" />
          </div>

          <p className="mb-4 text-sm tracking-[0.25em] uppercase text-slate-400">
            THƯ MỜI DÀNH CHO
          </p>

          <h1 className="font-serif text-4xl leading-tight text-slate-800 sm:text-6xl">
            {guest.fullName}
          </h1>

          <div className="mx-auto my-8 h-px w-24 bg-sky-300" />

          <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">
            Sau những ngày tháng học tập và nỗ lực,
            một hành trình mới đang mở ra.
            Mình rất mong được chia sẻ khoảnh khắc đặc biệt
            này cùng bạn.
          </p>
        </motion.div>
      </section>

      {/* Event information */}
      <section className="px-5 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card mx-auto max-w-4xl rounded-[30px] p-8 sm:p-12"
        >
          <div className="mb-10 text-center">
            <p className="text-xs tracking-[0.25em] uppercase text-sky-600">
              BUỔI LỄ
            </p>

            <h2 className="mt-3 font-serif text-3xl text-slate-800 sm:text-4xl">
              Lễ tốt nghiệp
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                <CalendarDays size={25} />
              </div>
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Ngày
              </p>
              <p className="mt-2 font-semibold text-slate-700">
                {new Date(
                  `${siteConfig.graduation.date}T00:00:00`
                ).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                <Clock size={25} />
              </div>
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Thời gian
              </p>
              <p className="mt-2 font-semibold text-slate-700">
                {siteConfig.graduation.time}
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                <MapPin size={25} />
              </div>
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Địa điểm
              </p>
              <p className="mt-2 font-semibold text-slate-700">
                {siteConfig.graduation.location}
              </p>
            </div>

          </div>

          <div className="mt-10 border-t border-sky-100 pt-7 text-center">
            <p className="text-sm text-slate-500">
              {siteConfig.graduation.address}
            </p>
          </div>
        </motion.div>
      </section>

      {/* RSVP */}
      <section id="rsvp" className="px-5 pb-24">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card mx-auto max-w-2xl rounded-[30px] p-7 sm:p-12"
        >

          {!success ? (
            <>
              <div className="mb-9 text-center">
                <Heart size={28} className="mx-auto mb-4 text-sky-500" />

                <h2 className="font-serif text-3xl text-slate-800">
                  Bạn sẽ đến chung vui chứ?
                </h2>

                <p className="mt-3 text-sm text-slate-500">
                  Sự hiện diện của bạn sẽ làm ngày đặc biệt này
                  trở nên ý nghĩa hơn.
                </p>
              </div>

              <form onSubmit={handleRSVP}>

                <p className="mb-4 text-sm font-semibold text-slate-700">
                  Bạn có thể tham dự buổi lễ không?
                </p>

                <div className="grid gap-3 sm:grid-cols-2">

                  <button
                    type="button"
                    onClick={() => setAttendance("yes")}
                    className={`rounded-2xl border p-5 text-left transition ${
                      attendance === "yes"
                        ? "border-sky-400 bg-sky-50 ring-2 ring-sky-100"
                        : "border-slate-100 bg-white/70 hover:border-sky-200"
                    }`}
                  >
                    <span className="text-2xl">🎓</span>
                    <p className="mt-3 font-semibold text-slate-700">
                      Có, mình sẽ đến!
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Hẹn gặp bạn tại buổi lễ.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAttendance("no")}
                    className={`rounded-2xl border p-5 text-left transition ${
                      attendance === "no"
                        ? "border-sky-400 bg-sky-50 ring-2 ring-sky-100"
                        : "border-slate-100 bg-white/70 hover:border-sky-200"
                    }`}
                  >
                    <span className="text-2xl">💌</span>
                    <p className="mt-3 font-semibold text-slate-700">
                      Rất tiếc, mình không thể.
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Mình sẽ gửi lời chúc đến bạn.
                    </p>
                  </button>

                </div>

                <div className="mt-8">
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Gửi lời nhắn đến {siteConfig.graduateName}
                  </label>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Một lời chúc, một lời nhắn hoặc một kỷ niệm..."
                    maxLength={2000}
                    rows={5}
                    className="w-full resize-none rounded-2xl border border-sky-100 bg-white/80 p-5 text-sm text-slate-700 transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />

                  <p className="mt-2 text-right text-xs text-slate-400">
                    {message.length}/2000
                  </p>
                </div>

                {error && (
                  <p className="mt-4 text-sm text-red-500">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !attendance}
                  className="blue-gradient mt-6 flex w-full items-center justify-center gap-3 rounded-2xl py-4 font-semibold text-white shadow-lg shadow-sky-200 transition hover:-translate-y-1 disabled:translate-y-0"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      Gửi xác nhận
                      <Send size={18} />
                    </>
                  )}
                </button>

              </form>
            </>
          ) : (

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-8 text-center"
            >
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-sky-50 text-sky-500">
                <CheckCircle2 size={48} />
              </div>

              <h2 className="font-serif text-3xl text-slate-800">
                Cảm ơn bạn!
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-500">
                {attendance === "yes"
                  ? "Mình rất vui vì bạn sẽ cùng chia sẻ khoảnh khắc đặc biệt này. Hẹn gặp bạn nhé!"
                  : "Cảm ơn bạn đã gửi lời phản hồi. Dù không thể gặp nhau trong dịp này, mình vẫn rất trân trọng tình cảm của bạn."}
              </p>

              <p className="mt-6 font-serif text-xl italic text-sky-600">
                Thân mến, {siteConfig.graduateName}
              </p>
            </motion.div>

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
