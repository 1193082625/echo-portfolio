import "server-only";

import { SITE_URL, absoluteUrl } from "@/lib/site";

function getIndexNowKey(): string | null {
    const key = process.env.ECHO_SITE_INDEXNOW_KEY?.trim();

    // IndexNow 允许字母、数字、连字符，长度 8-128
    if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) {
        return null;
    }

    return key;
}

/**
 * 异步通知 IndexNow: 新增、更新、下架或删除后的 URL 都可提交
 * 这是最佳努力通知，失败不会影响后台文章操作
 */
export async function submitIndexNow(pathname: string): Promise<void> {
    const key = getIndexNowKey();
    if (!key) return;

    const url = absoluteUrl(pathname);

    try {
        const response = await fetch("https://api.indexnow.org/indexnow", {
            method: "POST",
            headers: {"Content-Type": "application/json; charset=utf-8"},
            body: JSON.stringify({
                host: SITE_URL.host,
                key,
                keyLocation: absoluteUrl(`/${key}.txt`),
                urlList: [url],
            }),
            cache: "no-store"
        });

        if (!response.ok) {
            console.error("[IndexNow] 提交失败", {
                status: response.status,
                url,
            })
        }
    } catch (error) {
        console.error("[IndexNow] 请求异常", { url, error })
    }
}