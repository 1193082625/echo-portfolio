"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
    isAdminPath,
    isAnalyticsExcluded,
} from "@/lib/analytics";

function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
}

export default function BaiduAnalytics({id}: {id: string}) {
    const pathname = usePathname();
    const isAdmin = isAdminPath(pathname);

    const excluded = useSyncExternalStore(
        subscribe,
        isAnalyticsExcluded,
        () => true
    );

    if (isAdmin || excluded) return null;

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