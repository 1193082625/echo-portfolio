/* ============================================================
   SITE DATA — 站点数据
   加新作品 / 新文章，只需要在下面对应的数组里加一条记录。
   ============================================================ */

window.SITE_DATA = {

  /* ---------- 作品 ----------
     featured: true  → 首页精选大卡（拍立得板式，建议放最重要的 2 个）
     featured: false → 小卡网格（项目多了自动铺开，最多约 6-9 个，再多可自行分页）
     cover: 图片路径（建议 4:3 或宽幅截图，放 assets/img/）
     urlLabel: 卡片上展示的域名文字
     caption: 拍立得下方的手写小字
  */
  works: [
    {
      featured: true,
      tag: "WEB APP · 2026",
      title: "发车日记",
      en: "Departure Diary",
      caption: "my first real tool! ✳",
      desc: "给水果经营者做的发车与库存管理小工具。从需求、设计到前端实现，独立完成，正在被真实的发车日常使用着。",
      url: "https://departure.echocanoe.com",
      urlLabel: "departure.echocanoe.com",
      cover: "assets/img/work-fache.png"
    },
    {
      featured: true,
      tag: "FUN TEST · 2026",
      title: "怪人样本库",
      en: "Specimen",
      caption: "which odd one are you?",
      desc: "18 道不太正经的选择题，测出你在人群里的奇怪位置。27 种样本结果，没有标准答案，只有很像你的那一个。",
      url: "https://www.echocanoe.com/sbti-test",
      urlLabel: "echocanoe.com/sbti-test",
      cover: "assets/img/work-sbti.webp"
    }
    /* ↓ 以后加新项目，照这个样子往下面贴：
    ,{
      featured: false,
      tag: "MINI APP · 2026",
      title: "项目名",
      en: "Project EN Name",
      desc: "一句话介绍这个项目。",
      url: "https://……",
      urlLabel: "your.domain.com",
      cover: "assets/img/your-cover.png"
    }
    */
  ],

  /* ---------- 文章 ----------
     date: "YYYY-MM-DD"（用于排序）
     tag: 开发手记 / 设计笔记 / 随笔
     url: 站内文章页路径，如 articles/xxx.html
     cover: 拍立得卡片用的图片路径
  */
  articles: [
    {
      date: "2026-10-28",
      read: "8 min",
      tag: "开发手记",
      title: "「发车日记」是怎么发车的",
      excerpt: "一个库存管理小工具从一句\u201c要不我来做个吧\u201d，到真实跑在生意里的全过程。",
      url: "articles/fache-diary.html",
      cover: "assets/img/work-fache.png"
    },
    {
      date: "2026-10-15",
      read: "6 min",
      tag: "设计笔记",
      title: "造一个「怪人样本库」：18 道题背后的设计",
      excerpt: "怎么把一次人格测试做得不像测试，而像一本正经胡说八道的田野调查手册。",
      url: "articles/specimen.html",
      cover: "assets/img/work-sbti.webp"
    },
    {
      date: "2026-09-30",
      read: "5 min",
      tag: "随笔",
      title: "前端开发者的写作手记",
      excerpt: "为什么写、写什么、怎么坚持 — 一个既写代码又写字的人的真实答案。",
      url: "articles/writing-notes.html",
      cover: "assets/img/sea-sunset.jpg"
    }
    /* ↓ 以后加新文章，照这个样子往下面贴：
    ,{
      date: "2026-11-20",
      read: "6 min",
      tag: "开发手记",
      title: "文章标题",
      excerpt: "一句话摘要。",
      url: "articles/new-post.html"
    }
    */
  ]
};
