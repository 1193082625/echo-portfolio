/* SERVICES — 两张服务卡片 */
import FeatureCard from "@/components/FeatureCard";
import SectionHeading from "@/components/SectionHeading";

export default function Services() {
  return (
    <section className="section-services" id="services">
      <SectionHeading
        title="SERVICES"
        leftImage="/assets/img/color-village.jpg"
        rightImage="/assets/img/me-3.jpg"
      />
      <FeatureCard
        kicker="前端开发"
        title={<>Front-end Development<br />&amp; Product Building</>}
        number="(01)"
        description="我从需求出发做前端：官网、活动页、小程序和管理工具都做过。从设计还原、交互细节到性能优化，把想法做成真正能跑、能用的产品，而不只是好看。"
        tags={["响应式开发", "小程序 & H5", "性能优化", "交互细节", "从 0 到 1"]}
        image="/assets/img/me-4.jpg"
        imageAlt="Echo 在彩色院子里"
      />
      <FeatureCard
        kicker="内容创作"
        title={<>Content Creation<br />&amp; Writing</>}
        number="(02)"
        description="把做东西的过程写成有人味的文字：产品手记、开发踩坑、生活观察。长文发公众号，碎片发小红书，都在这个网站的页脚能找到入口。"
        tags={["产品手记", "开发教程", "小红书图文", "公众号长文", "文案策划"]}
        image="/assets/img/me-3.jpg"
        imageAlt="Echo 在海边"
      />
    </section>
  );
}
