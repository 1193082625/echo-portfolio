"use client";

import { useEffect, useState, useRef, type CSSProperties } from "react";
import ArticleDemo from "./ArticleDemo";
import CopyableCode from "./CopyableCode";
import {DemoRangeControl, DemoResetButton} from "./DemoControls";
import HeartIcon from "../icons/HeartIcon";
import styles from "./LikeAnimationDemo.module.css";
import { trackEvent } from "@/lib/analytics";

type Particle = {
    id: number;
    x: number;
    y: number;
}

type ParticleStyle = CSSProperties & {
    "--tx": string;
    "--ty": string;
}

type LikeStyle = CSSProperties & {
    "--like-scale": string;
    "--burst-duration": string,
};

export default function LikeAnimationDemo() {
    const defaults = {
        heartScale: 1.2,
        durationMs: 700,
    }
    const [instantLiked, setInstantLiked] = useState(false);
    const [animatedLiked, setAnimatedLiked] = useState(false);
    const [instantCount, setInstantCount] = useState(128);
    const [animatedCount, setAnimatedCount] = useState(128);
    const [particles, setParticles] = useState<Particle[]>([]);
    const particleId = useRef(0);

    const [heartScale, setHeartScale] = useState(defaults.heartScale);
    const [burstDurationMs, setBurstDurationMs] = useState(defaults.durationMs)

    useEffect(() => {
        trackEvent("demoExposed", "like_animation");
    }, []);

    const handleCodeCopied = () => {
        trackEvent("codeCopy", "like_animation");
    };

    const handleHeartScaleChange = (value: number) => {
        setHeartScale(value);
        trackEvent("parameterChange", "like_animation_heart_scale");
    };

    const handleBurstDurationChange = (value: number) => {
        setBurstDurationMs(value);
        trackEvent("parameterChange", "like_animation_burst_duration");
    };

    const likeStyle: LikeStyle = {
        "--like-scale": String(heartScale),
        "--burst-duration": `${burstDurationMs}ms`,
    }


const cssCode = `.button {
    position: relative;
}
  
.heart {
    width: 24px;
    height: 24px;
    color: var(--ink-faint);
}
  
.button[aria-pressed="true"] .heart {
    color: var(--accent);
}
  
.animated .heart {
    transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1), color 180ms ease;
}
  
.animated[aria-pressed="true"] .heart {
    transform: scale(${heartScale});
}
  
.particle {
    position: absolute;
    top: 50%;
    left: 29px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    pointer-events: none;
    animation: particle-burst ${burstDurationMs}ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
  
@keyframes particle-burst {
    from {
      transform: translate(-50%, -50%) translate(0, 0) scale(1);
      opacity: 1;
    }
  
    to {
      transform: translate(-50%, -50%) translate(var(--tx), var(--ty)) scale(0);
      opacity: 0;
    }
}
  
@media (prefers-reduced-motion: reduce) {
    .animated .heart {
      transition: none;
}
  
.particle {
      animation: none;
    }
}`;


    function toggleAnimatedLike() {
        const nextLiked = !animatedLiked;

        setAnimatedCount((count) => count + (nextLiked ? 1 : -1));
        setAnimatedLiked(nextLiked);
        trackEvent("demoInteract", "like_animation");

        if (!nextLiked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setParticles([]);
            return;
        }

        const burst = Array.from({length: 8}, (_, index) => {
            const angle = (Math.PI * 2 * index) / 8;
            const distance = 30;

            particleId.current += 1;

            return {
                id: particleId.current,
                x: Math.cos(angle) * distance,
                y: Math.sin(angle) * distance,
            };
        });

        setParticles(burst);
    }

    return (
        <ArticleDemo
        number={5}
        title="点赞动画"
        description="点赞状态相同，右侧的心形会平滑变色和缩放。"
        code={<CopyableCode code={cssCode} onCopied={handleCodeCopied} />}
        controls={
            <>
                <DemoRangeControl
                    title="心形放大比例"
                    min="1"
                    max="1.6"
                    step="0.05"
                    rangeValue={heartScale}
                    onRangeChange={handleHeartScaleChange}
                />
                <DemoRangeControl
                    title="粒子扩散时长"
                    unit="ms"
                    min="300"
                    max="1200"
                    step="50"
                    rangeValue={burstDurationMs}
                    onRangeChange={handleBurstDurationChange}
                />
            </>
        }
        footer={
            <DemoResetButton
                onReset={() => {
                    setHeartScale(defaults.heartScale);
                    setBurstDurationMs(defaults.durationMs)
                }}
            />
        }
        >
            <div className={styles.comparison}>
                <section className={styles.panel}>
                    <p className={styles.label}>无动画</p>
                    <button
                        type="button"
                        className={styles.button}
                        aria-pressed={instantLiked}
                        aria-label={`${instantLiked ? "取消点赞" : "点赞"}，当前 ${instantCount} 赞`}
                        onClick={() => {
                            setInstantCount((count) => count + (instantLiked ? -1 : 1));
                            setInstantLiked((liked) => !liked)
                        }}
                    >
                        <HeartIcon className={styles.heart} filled={instantLiked} />
                        <span>{instantCount}</span>
                    </button>
                </section>

                <section className={styles.panel}>
                    <p className={styles.label}>有动画</p>
                    <button
                        type="button"
                        className={`${styles.button} ${styles.animated}`}
                        style={likeStyle}
                        aria-pressed={animatedLiked}
                        aria-label={`${animatedLiked ? "取消点赞" : "点赞"}，当前 ${animatedCount} 赞`}
                        onClick={toggleAnimatedLike}
                    >
                        <HeartIcon className={styles.heart} filled={animatedLiked} />
                        {particles.map((particle) => {
                            const particleStyle: ParticleStyle = {
                                "--tx": `${particle.x}px`,
                                "--ty": `${particle.y}px`,
                            };

                            return (
                                <span
                                key={particle.id}
                                className={styles.particle}
                                aria-hidden="true"
                                style={particleStyle}
                                onAnimationEnd={() => {
                                    setParticles((current) => current.filter((item) => item.id !== particle.id))
                                }}></span>
                            )
                        })}
                        <span>{animatedCount}</span>
                    </button>
                </section>
            </div>
        </ArticleDemo>
    )
}
