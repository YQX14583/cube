import type { Metadata } from "next";
import { CubeViewport } from "@/src/cube-engine/renderer/CubeViewport";
import { ControlPanel } from "@/src/learner/components/ControlPanel";

export const metadata: Metadata = {
  title: "Cube Lab",
  description: "在浏览器里感受真实、流畅的三阶魔方。",
};

export default function Home() {
  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Cube Lab 首页">
          <span className="brand-cube" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          CUBE LAB
        </a>
        <div className="phase-tag">
          <span>PHASE 01</span>
          观察模式
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A TACTILE 3D EXPERIENCE</p>
          <h1>
            在屏幕里，
            <br />
            <em>触碰真实。</em>
          </h1>
          <p className="hero-description">
            首个阶段已经完成真实感模型与自由观察。拖动画面，从每个角度检查贴纸、
            倒角、缝隙和光影。
          </p>
          <div className="build-status">
            <span className="status-number">01</span>
            <span className="status-line" />
            <span>
              REALISTIC MODEL
              <small>真实模型已就绪</small>
            </span>
          </div>
        </div>

        <div className="cube-stage">
          <CubeViewport />
        </div>

        <ControlPanel />
      </section>

      <footer className="site-footer">
        <span>3 × 3 × 3</span>
        <span>拖动旋转视角</span>
        <span>下一阶段：转层系统</span>
      </footer>
    </main>
  );
}
