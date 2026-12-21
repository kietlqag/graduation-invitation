
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import {
  ArrowRight,
  Mail,
  LoaderCircle,
} from "lucide-react";

import logo from "@/assets/logo.png";
import { siteConfig } from "@/config/site";

export default function WelcomePage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openingEnvelope, setOpeningEnvelope] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Vui lòng nhập địa chỉ email.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/guests/lookup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Không tìm thấy khách mời.");
        return;
      }

      sessionStorage.setItem(
        "graduation_guest",
        JSON.stringify(result.guest)
      );

      sessionStorage.setItem(
        "graduation_token",
        result.accessToken
      );

      setOpeningEnvelope(true);
      window.setTimeout(() => {
        window.location.href = "/invitation";
      }, 3900);

    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="graduation-bg relative min-h-screen overflow-hidden flex items-center justify-center px-5 py-12">

      {openingEnvelope && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#eef7ff]/95 px-6 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <div className="w-full max-w-md text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative mx-auto mb-9 h-48 w-72 sm:h-52 sm:w-80"
              style={{ perspective: 1000 }}
            >
              <div className="absolute inset-x-5 bottom-2 h-32 rounded-sm bg-sky-300/25 blur-xl" />

              {/* Envelope back: the paper starts inside this pocket. */}
              <div className="absolute inset-x-0 bottom-3 z-0 h-28 rounded-b-md border border-sky-200 bg-sky-100 shadow-[0_16px_28px_rgba(48,115,160,0.16)]" />

              {/* The letter is a sibling of the envelope faces so its upper part can emerge. */}
              <motion.div
                initial={{ y: 24, rotate: -1.5, scale: 0.98 }}
                animate={{ y: [24, 24, -10, -60], rotate: [-1.5, -1.5, -0.5, 0], scale: [0.98, 0.98, 0.99, 1] }}
                transition={{ duration: 3.9, times: [0, 0.45, 0.58, 1], ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-[22%] right-[22%] top-[calc(100%-8rem)] z-30 h-20 bg-white px-3 pt-3 shadow-[0_5px_14px_rgba(48,115,160,0.14)] sm:left-[24%] sm:right-[24%]"
              >
                <motion.div
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: [0, 0, 1, 1], y: [7, 7, 0, 0] }}
                  transition={{ duration: 3.9, times: [0, 0.56, 0.7, 1] }}
                  className="border-y border-sky-100 py-3 font-serif text-[11px] tracking-[0.2em] text-sky-700"
                >
                  LỜI MỜI
                  <span className="mt-1 block text-[9px] tracking-[0.12em] text-sky-500">LỄ TỐT NGHIỆP</span>
                </motion.div>
              </motion.div>

              {/* Side wings sit over the letter and lead into the front pocket. */}
              <div className="absolute inset-x-0 bottom-3 z-20 h-28 overflow-hidden rounded-b-md" aria-hidden="true">
                <div className="absolute inset-0 bg-sky-50" />
                <div className="absolute inset-0 bg-blue-200" style={{ clipPath: "polygon(0 0, 50% 56%, 0 100%)" }} />
                <div className="absolute inset-0 bg-blue-200" style={{ clipPath: "polygon(100% 0, 50% 56%, 100% 100%)" }} />
              </div>

              {/* Front pocket masks the lower letter with a real envelope-shaped edge. */}
              <div
                className="absolute inset-x-0 bottom-3 z-40 h-28 rounded-b-md border border-sky-200 bg-sky-100 shadow-[0_10px_18px_-14px_rgba(48,115,160,0.45)]"
                style={{ background: "linear-gradient(180deg, #e0f2fe 0%, #dbeafe 100%)" }}
                aria-hidden="true"
              />

              {/* The flap folds away first; the letter follows from the pocket. */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: [0, 0, 180, 180] }}
                transition={{ duration: 3.9, times: [0, 0.2, 0.47, 1], ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-x-0 top-[calc(100%-7.75rem)] z-50 h-16 origin-top bg-sky-200"
                style={{ clipPath: "polygon(0 0, 50% 100%, 100% 0)", backfaceVisibility: "hidden", transformStyle: "preserve-3d" }}
                aria-hidden="true"
              />

              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: [0.85, 1, 1, 0.96], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 3.9, times: [0, 0.2, 0.46, 0.58] }}
                className="absolute left-1/2 bottom-[2.7rem] z-[60] flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-sky-600/40 bg-sky-600 text-[10px] text-white shadow-sm"
                aria-hidden="true"
              >
                K
              </motion.div>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: [0, 0, 1], y: [5, 5, 0] }}
              transition={{ duration: 2.8, times: [0, 0.55, 1] }}
              className="font-serif text-2xl text-slate-800 sm:text-[27px]"
            >
              Một lời mời dành riêng cho bạn
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 1] }}
              transition={{ duration: 2.8, times: [0, 0.62, 1] }}
              className="mt-3 text-xs tracking-[0.16em] text-slate-500"
            >
              ĐANG MỞ THƯ
            </motion.p>
          </div>
        </motion.div>
      )}
      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-200/40 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="relative z-10 w-full max-w-xl"
      >
        <div className="glass-card rounded-[32px] px-7 py-12 sm:px-12 sm:py-16 text-center">

          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mx-auto mb-4 flex w-72 items-center justify-center"
          >
            <Image src={logo} alt="Logo lễ tốt nghiệp Lê Quốc Kiệt" className="h-auto w-full" priority />
          </motion.div>

          <div className="mb-5 flex items-center justify-center">
            <span className="font-sans text-xs font-semibold tracking-[0.18em] text-sky-600 uppercase">
              TRÂN TRỌNG KÍNH MỜI
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl text-slate-800 leading-tight mb-5">
            LỄ TỐT NGHIỆP
          </h1>

          <p className="text-slate-500 text-sm sm:text-base leading-7 max-w-sm mx-auto">
            {siteConfig.title}
            {" "}
            Một cột mốc đáng nhớ đang chờ được sẻ chia và sẽ thật trọn vẹn nếu có sự hiện diện của bạn. Hãy nhập email để mở lời mời và cùng mình lưu giữ khoảnh khắc đặc biệt này nhé!
          </p>

          <div className="w-16 h-px bg-sky-300 mx-auto my-9" />

          <form onSubmit={handleSubmit} className="text-left">

            <label className="block font-sans text-sm font-semibold text-slate-700 mb-3">
              Địa chỉ email của bạn
            </label>

            <div className="relative">
              <Mail
                size={19}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-sky-500"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                required
                disabled={loading}
                className="w-full rounded-2xl border border-sky-100 bg-white/80 py-4 pl-14 pr-5 text-sm text-slate-700 transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 text-sm text-red-500"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`mt-5 flex w-full items-center justify-center gap-3 rounded-2xl py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl disabled:translate-y-0 ${
                email.trim()
                  ? "bg-gradient-to-r from-sky-600 to-blue-600 shadow-sky-300/70"
                  : "blue-gradient shadow-sky-200/60"
              }`}
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Đang kiểm tra...
                </>
              ) : (
                <>
                  Tiếp tục
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-7 text-center text-xs tracking-wide text-slate-400">
          © {new Date(`${siteConfig.graduation.date}T00:00:00`).getFullYear()} {siteConfig.graduateName}
          {" · "}
          Made with my love.
        </p>
      </motion.div>
    </main>
  );
}
