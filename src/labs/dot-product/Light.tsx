import { createEffect } from "solid-js";
import type { VectorPair } from "../../math/vectorPair";
import { lightDirection } from "./shadow";
import css from "./shadow.module.css";

export function Light(props: { pair: VectorPair }) {
  let canvas!: HTMLCanvasElement;
  createEffect(() => lightDirection(props.pair), light => {
    const context = canvas.getContext("2d");
    if (!context) return;
    const size = canvas.width;
    const image = context.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      // Rotate the scene so A always points to the marked point on the right rim.
      const x = (i % size + 0.5) * 2 / size - 1;
      const y = 1 - (Math.floor(i / size) + 0.5) * 2 / size;
      if (x*x + y*y > 1) continue;
      const f = light ? Math.max(0, light.x * x + light.y * y) : 0;
      image.data[i*4] = 42 + 212 * f;
      image.data[i*4+1] = 64 + 150 * f;
      image.data[i*4+2] = 90 + 54 * f;
      image.data[i*4+3] = 255;
    }
    context.putImageData(image, 0, 0);
  });
  const state = () => {
    const light = lightDirection(props.pair);
    if (!light) return "光や面の向きが未定";
    return light.brightness === 0 ? "光が届かない" : light.brightness > 0.9 ? "明るい" : "斜めに照らされる";
  };
  return (
    <div class={css.light}>
      <div aria-hidden="true"><canvas width="136" height="136" ref={node => { canvas = node; }} /></div>
      <div><strong>球の右端の明るさ</strong>
        <p>{state()}</p></div>
    </div>
  );
}
