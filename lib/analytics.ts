export const ANALYTICS_EVENTS = {
    articleComplete: { category: "article", action: "complete" },
    relatedArticleClick: { category: "article", action: "related_click" },
    demoExposed: { category: "demo", action: "exposed" },
    demoInteract: { category: "demo", action: "interact" },
    parameterChange: { category: "demo", action: "parameter_change" },
    codeCopy: { category: "code", action: "copy" },
  } as const;
  
  export type AnalyticsEventName = keyof typeof ANALYTICS_EVENTS;
  
  declare global {
    interface Window {
      _hmt?: unknown[][];
    }
  }

  export function isAdminPath(pathname: string) {
    return (
      pathname === "/admin" || pathname.startsWith("/admin/")
    )
  }

  export function isAnalyticsExcluded() {
    if (typeof window === "undefined") return true;

    try {
      return window.localStorage.getItem(
          "analytics_excluded"
      ) === "true";
    } catch {
      return false;
    }
  }
  
  /**
   * 统一发送百度统计事件。
   * label 只传稳定标识，例如文章 slug；不要传用户输入、邮箱或完整参数 JSON。
   */
  export function trackEvent(
    name: AnalyticsEventName,
    label?: string,
    value?: number,
  ) {
    if (typeof window === "undefined") return;
  
    if (isAdminPath(window.location.pathname)) return;

    if (isAnalyticsExcluded()) return;

    const event = ANALYTICS_EVENTS[name];

    const command: unknown[] = ["_trackEvent", event.category, event.action];
  
    if (label || typeof value === "number") {
      command.push(label?.slice(0, 120) ?? "");
    }
  
    if (typeof value === "number") {
      command.push(value);
    }
  
    window._hmt = window._hmt || [];
    window._hmt.push(command);
  }