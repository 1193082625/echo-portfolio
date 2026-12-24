/**
 * 检查代码中是否包含不换行空格（NBSP）。
 */
export function hasNonBreakingSpace(code: string): boolean {
    return code.includes("\u00A0");
}

/**
 * 将不换行空格替换为普通半角空格。
 * 保留原有缩进、换行和其他字符。
 */
export function normalizeCode(code: string): string {
    return code.replace(/\u00A0/g, " ");
}