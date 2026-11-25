/* 联系区 — 结构对应原 section-talk；表单交互拆到 TalkForm 客户端组件 */
import TalkForm from "@/components/TalkForm";

export default function Contact() {
  return (
    <section className="section-talk" id="contact">
      <div className="talk-grid">
        <div className="talk-left">
          <h2 className="talk-title reveal">
            <em>Ready to Start?</em>
            <br />
            <span>LET&apos;S TALK</span>
          </h2>
          <p className="talk-desc reveal">有想做的产品、想聊的合作，或者只是想打个招呼？无论前端开发、内容创作还是一起做个小东西，都欢迎来信。</p>

          <ol className="talk-list reveal">
            <li>前端开发 &amp; 产品搭建</li>
            <li>小程序 &amp; H5 项目</li>
            <li>内容创作 &amp; 专栏合作</li>
            <li>一起做个小东西</li>
          </ol>

          <p className="talk-drop reveal">请给我留言吧！我会尽快回复你哒～</p>
          <TalkForm />

          <p className="talk-done" id="talkDone" hidden>
            <span className="talk-done-seal" aria-hidden="true">✳</span>
            收到啦！留言先放到我桌上，我读过之后会贴上留言墙，记得回来看看～
          </p>
        </div>

        <div className="talk-photos reveal" aria-hidden="true">
          <svg className="talk-pin" viewBox="0 0 220 170">
            <g fill="none" stroke="#cfd3d4" strokeWidth="5" strokeLinecap="round">
              <path d="M34,152 L172,32" />
              <path d="M172,32 C196,56 192,96 166,106" />
              <circle cx="166" cy="106" r="7" />
            </g>
            <circle cx="34" cy="152" r="11" fill="none" stroke="#cfd3d4" strokeWidth="5" />
          </svg>
          <img className="talk-ph talk-ph-1" src="/assets/img/me-3.jpg" alt="" />
          <img className="talk-ph talk-ph-2" src="/assets/img/sea-sunset.jpg" alt="" />
          <img className="talk-ph talk-ph-3" src="/assets/img/me-1.jpg" alt="" />
          <span className="talk-seal" aria-hidden="true">
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="30" fill="#a0622d" />
              <circle cx="40" cy="40" r="24" fill="none" stroke="#7c4a1e" strokeWidth="2" />
              <text x="40" y="46" textAnchor="middle" fontSize="18" fill="#7c4a1e" fontFamily="Georgia,serif">✳</text>
            </svg>
          </span>
        </div>
      </div>
    </section>
  );
}
