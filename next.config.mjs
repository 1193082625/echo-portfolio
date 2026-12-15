/** @type {import('next').NextConfig} */
const nextConfig = {
  // 保留零依赖服务时代的静态资源路径：/assets/img/... 直接命中 public/assets/img/...
  // Next 默认就支持 public 根目录映射，无需额外重写。
  reactStrictMode: true,
  poweredByHeader: false,
  // ali-oss 内部按环境变量动态加载可选代理模块；保持为服务端外部包，避免开发期打包该可选依赖。
  serverExternalPackages: ["ali-oss"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
