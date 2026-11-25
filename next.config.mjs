/** @type {import('next').NextConfig} */
const nextConfig = {
  // 保留零依赖服务时代的静态资源路径：/assets/img/... 直接命中 public/assets/img/...
  // Next 默认就支持 public 根目录映射，无需额外重写。
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
