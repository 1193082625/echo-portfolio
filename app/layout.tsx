import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ECHO | 前端开发 & 内容创作",
  description: "Echo — 前端开发 & 内容创作。做产品，也写字。作品集与文字都在这里。",
  icons: {
    icon: [
      { url: "/assets/img/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/img/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/assets/img/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
