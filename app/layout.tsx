import type { Metadata } from "next";
import Script from "next/script";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const baiduTongjiId = process.env.ECHO_SITE_BAIDU_TONGJI_ID;
const hasBaiduTongji = Boolean(baiduTongjiId && /^[a-f0-9]{32}$/i.test(baiduTongjiId));

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: "ECHO | 前端开发 & 内容创作",
    template: "%s | ECHO",
  },
  description: "Echo — 前端开发 & 内容创作。做产品，也写字。作品集与文字都在这里。",
  alternates: {
    canonical: "/",
  },
  verification: {
    other: {
      "baidu-site-verification": "codeva-D2j5OjWv36",
      "msvalidate.01": "C6470C5BD62E4AD360AADE7FD64BABFB",
    },
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: "/",
    siteName: SITE_NAME,
    title: "ECHO | 前端开发 & 内容创作",
    description: "Echo — 前端开发 & 内容创作。做产品，也写字。作品集与文字都在这里。",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "ECHO 的创作文件夹" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ECHO | 前端开发 & 内容创作",
    description: "Echo — 前端开发 & 内容创作。做产品，也写字。作品集与文字都在这里。",
    images: [DEFAULT_OG_IMAGE],
  },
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
      <body>
        {children}
        {hasBaiduTongji ? (
          <Script id="baidu-tongji" strategy="afterInteractive">
            {`var _hmt = window._hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?${baiduTongjiId}";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
