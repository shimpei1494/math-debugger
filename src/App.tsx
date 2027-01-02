import { createEffect, createSignal, lazy, Loading, Match, onSettled, Show, Switch } from "solid-js";
import { transforms } from "./math/matrix";
import DotPlay from "./labs/dot-product/DotPlay";
import { initialAngle, initialPair, type LabInput } from "./labs/shared/createLab";

const DotProductLab = lazy(() => import("./labs/dot-product/DotProductLab"));
const CrossProductLab = lazy(() => import("./labs/cross-product/CrossProductLab"));
const LinearCombinationLab = lazy(() => import("./labs/linear-combination/LinearCombinationLab"));
const MatrixTransformLab = lazy(() => import("./labs/matrix-transform/MatrixTransformLab"));
const DeterminantLab = lazy(() => import("./labs/determinant/DeterminantLab"));

const DoorPlay = lazy(() => import("./labs/cross-product/DoorPlay"));
const ReachPlay = lazy(() => import("./labs/linear-combination/ReachPlay"));
const GridPlay = lazy(() => import("./labs/shared/GridPlay"));

const views = [
  ["explore", "触ってみる", "M8 12V5a2 2 0 0 1 4 0v6l6 1q3 1 2 5l-2 5H9l-6-8q0-3 3-2l2 2"],
  ["challenge", "挑戦する", "M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0"],
  ["steps", "仕組みを見る", "M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"],
] as const;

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
  const [view, setView] = createSignal<(typeof views)[number][0]>("explore");
  const [route, setRoute] = createSignal(initial);
  const [input, setInput] = createSignal<LabInput>({
    mode: componentsOnly(initial) ? "components" : "angle",
    angle: initialAngle,
    pair: initialPair,
    factors: { s: 1, t: 1 },
    matrix: initial === "determinant" ? transforms.identity : transforms.rotate,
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
      <div class="views" role="group" aria-label="学び方">
        {views.map(([key, label, icon]) =>
          <button type="button" aria-pressed={view() === key ? "true" : "false"} onClick={() => setView(key)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
            {label}
          </button>
        )}
      </div>
      <Loading on={route() + view()} fallback={<p>教材を読み込んでいます…</p>}>
        <Show when={view() === "steps"} fallback={
          <Switch>
            <Match when={route() === "dot-product"}><DotPlay input={input()} onChange={change} challenge={view() === "challenge"} /></Match>
            <Match when={route() === "cross-product"}><DoorPlay input={input()} onChange={change} challenge={view() === "challenge"} /></Match>
            <Match when={route() === "linear-combination"}><ReachPlay input={input()} onChange={change} challenge={view() === "challenge"} /></Match>
            <Match when={route() === "matrix-transform" || route() === "determinant"}>
              <GridPlay input={input()} onChange={change} challenge={view() === "challenge"} area={route() === "determinant"} />
            </Match>
          </Switch>
        }>
          <Switch>
            <Match when={route() === "dot-product"}><DotProductLab input={input()} onChange={change} /></Match>
            <Match when={route() === "cross-product"}><CrossProductLab input={input()} onChange={change} /></Match>
            <Match when={route() === "linear-combination"}><LinearCombinationLab input={input()} onChange={change} /></Match>
            <Match when={route() === "matrix-transform"}><MatrixTransformLab input={input()} onChange={change} /></Match>
            <Match when={route() === "determinant"}><DeterminantLab input={input()} onChange={change} /></Match>
          </Switch>
        </Show>
      </Loading>
    </main>
  );
}
