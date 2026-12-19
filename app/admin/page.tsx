import type { Metadata } from "next";
import { Suspense } from "react";
import "./admin.css";
import AdminClient from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "留言后台 · ECHO",
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/assets/img/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/img/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
  },
};

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminClient />
    </Suspense>
  );
}
