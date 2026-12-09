
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  GraduationCap,
  Mail,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

import { siteConfig } from "@/config/site";

export default function WelcomePage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

      window.location.href = "/invitation";

    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="graduation-bg relative min-h-screen overflow-hidden flex items-center justify-center px-5 py-12">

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
            className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl blue-gradient text-white shadow-lg"
          >
            <GraduationCap size={34} />
          </motion.div>

          <div className="flex items-center justify-center gap-2 mb-5">
            <Sparkles size={15} className="text-sky-500" />
            <span className="text-xs tracking-[0.3em] uppercase text-sky-600 font-semibold">
              TRÂN TRỌNG KÍNH MỜI
            </span>
            <Sparkles size={15} className="text-sky-500" />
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
              className="blue-gradient mt-5 flex w-full items-center justify-center gap-3 rounded-2xl py-4 font-semibold text-white shadow-lg shadow-sky-200/60 transition hover:-translate-y-1 hover:shadow-xl disabled:translate-y-0"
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

          <p className="mt-8 text-xs text-slate-400">
            Sự hiện diện của bạn là niềm vui và vinh dự của mình.
          </p>
        </div>

        <p className="mt-7 text-center text-xs tracking-wide text-slate-400">
          © {new Date(`${siteConfig.graduation.date}T00:00:00`).getFullYear()} {siteConfig.graduateName}
          {" · "}
          Thân mến gửi đến bạn.
        </p>
      </motion.div>
    </main>
  );
}
