import { createEffect, createSignal, lazy, Loading, onSettled, Show } from "solid-js";
import { DotProductLab } from "./labs/dot-product/DotProductLab";
import { initialAngle } from "./labs/shared/createLab";

const CrossProductLab = lazy(() => import("./labs/cross-product/CrossProductLab"));

export function App() {
  const [angle, setAngle] = createSignal(initialAngle);
  const [cross, setCross] = createSignal(location.hash === "#cross-product");

  onSettled(() => {
    const navigate = () => setCross(location.hash === "#cross-product");
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  });
  createEffect(cross, active => { document.title = "Math Debugger | " + (active ? "外積" : "内積"); });

  return (
    <main>
      <header>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M5 26H28m-5 -5L28 26L23 31M5 26V4M1 9L5 4L10 9" stroke="#63ecd1" />
          <path d="M5 26L25 6M17 6H25V14" stroke="#ffbc75" />
        </svg>
        Math Debugger
        <nav aria-label="教材">
          <a href="#dot-product" aria-current={!cross() ? "page" : undefined}>内積</a>
          <a href="#cross-product" aria-current={cross() ? "page" : undefined}>外積</a>
        </nav>
      </header>
      <Loading on={cross()} fallback={<p>教材を読み込んでいます…</p>}>
        <Show when={cross()} fallback={<DotProductLab angle={angle()} onAngleChange={setAngle} />}>
          <CrossProductLab angle={angle()} onAngleChange={setAngle} />
        </Show>
      </Loading>
    </main>
  );
}
