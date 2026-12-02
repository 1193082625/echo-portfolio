/* ============================================================
   SITE DATA — 站点数据（从原 assets/js/data.js 迁移）
   结构保持不变；仅把文章 url 从 articles/xxx.html 改为 /articles/xxx。
   ============================================================ */

export interface Work {
  featured?: boolean;
  tag: string;
  title: string;
  en: string;
  caption?: string;
  desc: string;
  url: string;
  urlLabel: string;
  /** 存在时，作品卡优先打开站内二维码弹窗；否则跳转 url。 */
  qrCode?: string;
  qrMeta?: string;
  cover: string;
}

export interface ArticleMeta {
  date: string;
  read: string;
  tag: string;
  title: string;
  excerpt: string;
  url: string;
  cover: string;
}

export interface PinnedMessage {
  name: string;
  text: string;
  ago: string;
  reply: string;
}

export const works: Work[] = [
  {
    tag: "WEB APP · 2026",
    title: "发车日记",
    en: "Departure Diary",
    caption: "my first real tool! ✳",
    desc: "给水果经营者做的发车与库存管理小工具。从需求、设计到前端实现，独立完成，正在被真实的发车日常使用着。",
    url: "https://departure.echocanoe.com",
    urlLabel: "departure.echocanoe.com",
    cover: "/assets/img/work-fache.png",
  },
  {
    tag: "FUN TEST · 2026",
    title: "怪人样本库",
    en: "Specimen",
    caption: "which odd one are you?",
    desc: "18 道不太正经的选择题，测出你在人群里的奇怪位置。27 种样本结果，没有标准答案，只有很像你的那一个。",
    url: "https://www.echocanoe.com/sbti-test",
    urlLabel: "echocanoe.com/sbti-test",
    cover: "/assets/img/work-sbti.webp",
  },
  {
    tag: "WANDER LIGHT · 2026",
    title: "拾光揽胜",
    en: "WanderLight",
    caption: "plan less, wander better ✳",
    desc: "一款帮助旅行者整理行程、地点与出行灵感的旅行小程序。",
    url: "https://wanderlight.echocanoe.com/",
    urlLabel: "拾光揽胜",
    qrCode: "/assets/img/qr-wanderlight.jpg",
    qrMeta: "微信扫码打开小程序",
    cover: "/assets/img/work-wanderlight.jpg",
  },
];

export const articles: ArticleMeta[] = [
  {
    date: "2026-10-28",
    read: "8 min",
    tag: "开发手记",
    title: "「发车日记」是怎么发车的",
    excerpt:
      "一个库存管理小工具从一句“要不我来做个吧”，到真实跑在生意里的全过程。",
    url: "/articles/fache-diary",
    cover: "/assets/img/work-fache.png",
  },
  {
    date: "2026-10-15",
    read: "6 min",
    tag: "设计笔记",
    title: "造一个「怪人样本库」：18 道题背后的设计",
    excerpt: "怎么把一次人格测试做得不像测试，而像一本正经胡说八道的田野调查手册。",
    url: "/articles/specimen",
    cover: "/assets/img/work-sbti.webp",
  },
  {
    date: "2026-09-30",
    read: "5 min",
    tag: "随笔",
    title: "前端开发者的写作手记",
    excerpt: "为什么写、写什么、怎么坚持 — 一个既写代码又写字的人的真实答案。",
    url: "/articles/writing-notes",
    cover: "/assets/img/sea-sunset.jpg",
  },
];

export const pinnedMessages: PinnedMessage[] = [
  {
    name: "Echo",
    text: "留言墙刚刚钉好，一张纸条都还没有。来做第一个给我写信的人吧！",
    ago: "今天",
    reply: "",
  },
];
