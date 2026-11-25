/* 关于我：剪贴板 — 逐字对应原 section-about */
import AboutCollage from "@/components/AboutCollage";

export default function About() {
  return (
    <section className="section section-about" id="about">
      <div className="about-board reveal">
        <AboutCollage />

        {/* 右侧便签纸 */}
        <div className="board-note">
          <svg className="note-clip" viewBox="0 0 40 90" aria-hidden="true">
            <path d="M13 18 v52 a9 9 0 0 0 18 0 V24 a6 6 0 0 0 -12 0 v48" fill="none" stroke="#b6bcc4" strokeWidth="4.6" strokeLinecap="round" />
          </svg>
          <span className="label-pile" aria-hidden="true"><i /><i /><i /></span>
          <h2 className="note-title">
            <em>More to Know</em>
            <strong>ABOUT ME</strong>
          </h2>
          <p>
            Hi, 我是 Echo，前端开发 &amp; 内容创作者。典型的“自己动手试试就知道”型人格：对新技术、新工具、新玩法没有抵抗力，最大的乐趣是看到自己做的东西被真实地用起来。
          </p>
          <p>
            我的工作横跨网站与小程序前端、独立小产品的设计与实现，以及内容策划与写作。合作的对象各不相同，但我关心的始终是同一件事：真实的需求、清楚的表达，和用完之后还想再来的体验。
          </p>
          <p className="note-skills">
            <strong>Skills:</strong> <span>前端开发</span> <i>✳</i> <span>内容创作</span> <i>✳</i> <span>产品搭建</span> <i>✳</i> <span>写作</span>
          </p>
          <p className="note-mail">
            <strong>Mail me:</strong> <a href="mailto:echowangyue@aliyun.com">echowangyue@aliyun.com</a>
          </p>
        </div>

        {/* 撕纸便条 */}
        <div className="board-tear" aria-hidden="false">
          <span className="tear-label">NOW SHIPPING</span>
          <p className="tear-body">
            发车日记，怪人样本库，<br />
            <em>&amp; yours could be next!</em>
          </p>
        </div>

        {/* 右侧竖排名牌 */}
        <span className="board-tab" aria-hidden="true">ECHO · FRONT-END &amp; WORDS</span>
      </div>
    </section>
  );
}
