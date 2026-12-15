/* ECHO 首页 — 各 section 组件装配。
   顺序与原 index.html 完全一致，保证逐像素对照。 */

import SiteChrome from "@/components/SiteChrome";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Statement from "@/components/Statement";
import About from "@/components/About";
import CreativeWork from "@/components/CreativeWork";
import Experience from "@/components/Experience";
import Works from "@/components/Works";
import Services from "@/components/Services";
import Words from "@/components/Words";
import Contact from "@/components/Contact";
import Board from "@/components/Board";
import Footer from "@/components/Footer";
import Interactions from "@/components/Interactions";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      {/* 顶部锚点：必须是文档流里的普通元素 */}
      <span id="top" className="anchor-top" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <SiteChrome />

      <main>
        <Hero />
        <Marquee />
        <Statement />
        <About />
        <CreativeWork />
        <Experience />
        <Works />
        {/* <Services /> */}
        <Words limit={2} showMore />
        <section className="section-hitme">
          <h2 className="hitme-title reveal">HIT ME UP NOW</h2>
        </section>
        <Contact />
        <Board />
      </main>

      <Footer />
      <Interactions />
    </>
  );
}
