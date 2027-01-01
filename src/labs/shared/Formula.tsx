import { render } from "katex";
import "katex/dist/katex.min.css";
import { createEffect } from "solid-js";

export function Formula(props: { tex: string }) {
  let target!: HTMLSpanElement;
  createEffect(
    () => props.tex,
    tex => { render(tex, target, { trust: false, output: "htmlAndMathml" }); },
  );
  return <span ref={element => { target = element; }} />;
}
