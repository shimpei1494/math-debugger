import { createEffect, createSignal, lazy, Loading, Match, onSettled, Switch } from "solid-js";
import { transforms } from "./math/matrix";
import { DotProductLab } from "./labs/dot-product/DotProductLab";
import { initialAngle, initialPair, type LabInput } from "./labs/shared/createLab";

const CrossProductLab = lazy(() => import("./labs/cross-product/CrossProductLab"));
const LinearCombinationLab = lazy(() => import("./labs/linear-combination/LinearCombinationLab"));
const MatrixTransformLab = lazy(() => import("./labs/matrix-transform/MatrixTransformLab"));
const DeterminantLab = lazy(() => import("./labs/determinant/DeterminantLab"));

const lessons = {
  "dot-product": "内積",
  "cross-product": "外積",
  "linear-combination": "線形結合",
  "matrix-transform": "行列変換",
  "determinant": "行列式",
};
const routes = Object.keys(lessons) as (keyof typeof lessons)[];
const currentRoute = () => routes.find(key => location.hash === "#" + key) ?? "dot-product";

const componentsOnly = (key: keyof typeof lessons) => key === "linear-combination" || key === "matrix-transform";

export function App() {
  const initial = currentRoute();
  const [route, setRoute] = createSignal(initial);
  const [input, setInput] = createSignal<LabInput>({
    mode: componentsOnly(initial) ? "components" : "angle",
    angle: initialAngle,
    pair: initialPair,
    matrix: transforms.rotate,
  });
  const change = (patch: Partial<LabInput>) => setInput(previous => ({ ...previous, ...patch }));

  onSettled(() => {
    const navigate = () => {
      const next = currentRoute();
      if (componentsOnly(next)) change({ mode: "components" });
      setRoute(next);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  });
  createEffect(route, active => { document.title = "Math Debugger | " + lessons[active]; });

  return (
    <main>
      <header>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M5 26H28m-5 -5L28 26L23 31M5 26V4M1 9L5 4L10 9" stroke="#63ecd1" />
          <path d="M5 26L25 6M17 6H25V14" stroke="#ffbc75" />
        </svg>
        Math Debugger
        <nav aria-label="教材">
          {routes.map(key =>
            <a href={`#${key}`} aria-current={route() === key ? "page" : undefined}>{lessons[key]}</a>
          )}
        </nav>
      </header>
      <Loading on={route()} fallback={<p>教材を読み込んでいます…</p>}>
        <Switch>
          <Match when={route() === "dot-product"}><DotProductLab input={input()} onChange={change} /></Match>
          <Match when={route() === "cross-product"}><CrossProductLab input={input()} onChange={change} /></Match>
          <Match when={route() === "linear-combination"}><LinearCombinationLab input={input()} onChange={change} /></Match>
          <Match when={route() === "matrix-transform"}><MatrixTransformLab input={input()} onChange={change} /></Match>
          <Match when={route() === "determinant"}><DeterminantLab input={input()} onChange={change} /></Match>
        </Switch>
      </Loading>
    </main>
  );
}
