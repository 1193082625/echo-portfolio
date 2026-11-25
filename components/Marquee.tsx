/* 跑马灯分隔 — 文本只有一份，由 Interactions 里的 initMarquee 按容器宽度复制铺满 */
export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" id="marqueeTrack">
        <span className="marquee-item">
          CODE&nbsp;✳&nbsp;FRONT-END&nbsp;✳&nbsp;内容创作&nbsp;✳&nbsp;DESIGN&nbsp;✳&nbsp;WRITING&nbsp;✳&nbsp;做产品&nbsp;✳&nbsp;
        </span>
      </div>
    </div>
  );
}
