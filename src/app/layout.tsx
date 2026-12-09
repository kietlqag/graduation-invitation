
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thư mời lễ tốt nghiệp",
  description:
    "Trân trọng kính mời bạn đến chung vui trong dấu mốc đáng nhớ và khởi đầu hành trình mới.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
