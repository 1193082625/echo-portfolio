
export const REQUEST_OPTIONS = [
    "快速 · 450 ms",
    "正常 · 1.1 s",
    "失败 · 1.1 s",
    "慢速 · 2.6 s",
] as const;

export type RequestOption = (typeof REQUEST_OPTIONS)[number];

export const REQUEST_SCENARIOS = {
    "快速 · 450 ms": { durationMs: 450, succeeds: true },
    "正常 · 1.1 s": { durationMs: 1100, succeeds: true },
    "失败 · 1.1 s": { durationMs: 1100, succeeds: false },
    "慢速 · 2.6 s": { durationMs: 2600, succeeds: true },
} satisfies Record<RequestOption, { durationMs: number; succeeds: boolean }>;

export const PULL_REFRESH_TIMING = {
    bridgeRetractMs: 160,
    listSettleMs: 320,
    resultHoldMs: 650,
    listCloseMs: 320,
} as const;