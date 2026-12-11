
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import {
  ArrowRight,
  GraduationCap,
  Mail,
  Sparkles,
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
      }, 2800);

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#eef7ff]/95 px-6 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <div className="text-center">
            <motion.div
              initial={{ y: 30, scale: 0.88 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative mx-auto mb-8 h-40 w-56"
              style={{ perspective: 900 }}
            >
              <motion.div
                initial={{ y: 22, opacity: 0.6 }}
                animate={{ y: -48, opacity: 1 }}
                transition={{ delay: 1.05, duration: 0.8, ease: "easeOut" }}
                className="absolute left-7 right-7 top-4 z-10 flex h-28 items-center justify-center rounded-t-xl border border-sky-200 bg-white shadow-lg"
              >
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.85, duration: 0.55, ease: "easeOut" }}
                  className="text-center"
                >
                  <GraduationCap className="mx-auto mb-2 text-sky-500" size={30} />
                  <span className="font-serif text-sm text-slate-700">Thư mời tốt nghiệp</span>
                </motion.div>
              </motion.div>
              <div className="absolute inset-x-0 bottom-0 h-28 rounded-b-2xl border border-sky-200 bg-gradient-to-br from-sky-100 to-blue-200 shadow-xl" />
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: 180 }}
                transition={{ delay: 0.65, duration: 0.9, ease: "easeInOut" }}
                className="absolute inset-x-0 top-12 z-20 h-28 origin-top rounded-b-2xl bg-gradient-to-b from-sky-300 to-sky-100"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 72%)", backfaceVisibility: "hidden" }}
              />
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: [0.7, 1.15, 1], opacity: [0, 1, 0] }}
                transition={{ delay: 1.75, duration: 0.75 }}
                className="absolute -right-3 -top-2 text-sky-500"
              >
                <Sparkles size={28} />
              </motion.div>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.7 }}
              className="font-serif text-2xl text-slate-800"
            >
              Một lời mời dành riêng cho bạn
            </motion.p>
            <p className="mt-2 text-sm text-slate-500">Đang mở thư...</p>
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

            <label className="block text-sm font-semibold text-slate-700 mb-3">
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
