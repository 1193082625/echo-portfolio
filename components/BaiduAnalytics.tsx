"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function BaiduAnalytics({id}: {id: string}) {
    const pathname = usePathname();
    const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

    const [isAnalyticsExcluded, setIsAnalyticsExcluded] = useState<boolean | null>(null);

    useEffect(() => {
        try {
            setIsAnalyticsExcluded(
                window.localStorage.getItem("analytics_excluded") === "true"
            )
        } catch {
            setIsAnalyticsExcluded(false);
        }
    }, [])

    if (isAdmin || isAnalyticsExcluded !== false) return null;

    return (
        <Script id="baidu-tongji" strategy="afterInteractive">
            {`var _hmt = window._hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?${id}";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();`}
        </Script>
    )
}