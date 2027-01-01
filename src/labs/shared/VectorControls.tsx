import { createEffect, Show } from "solid-js";
import { AngleControls } from "./AngleControls";
import type { LabInput } from "./createLab";
import type { VectorPair } from "../../math/vectorPair";
import styles from "./lab.module.css";

type Controls = { input: LabInput; onChange: (patch?: Partial<LabInput>) => void };
type Props = Controls & { id: string; onReset: () => void; componentsOnly?: boolean };

function VectorFields(props: Controls & { name: keyof VectorPair }) {
  const label = props.name.toUpperCase();
  return (
    <div class={styles.fields}>
      <strong>{label}</strong>
      {(["x", "y"] as const).map(axis => {
        const value = () => props.input.pair[props.name][axis];
        // 「-」「1.」のような編集中の文字列を数値で上書きしない。
        let field!: HTMLInputElement;
        createEffect(value, next => {
          if (document.activeElement !== field) field.value = String(next);
        });
        return (
          <label>{axis}
            <input
              aria-label={`${label} の ${axis} 成分`}
              type="number" min="-10" max="10" step="0.01" required
              ref={element => { field = element; }}
              onInput={() => {
                const pair = props.input.pair;
                if (!field.validity.valid) return props.onChange();
                props.onChange({ pair: {
                  ...pair, [props.name]: { ...pair[props.name], [axis]: field.valueAsNumber },
                } });
              }}
              onBlur={event => { event.currentTarget.value = String(value()); }}
            />
          </label>
        );
      })}
    </div>
  );
}

export function VectorControls(props: Props) {
  const custom = () => props.input.mode === "components";
  return (
    <div class={styles.vectorControls}>
      <div class={styles.mode}>
        <Show when={!props.componentsOnly} fallback={<strong>ベクトルの成分</strong>}>
          <div role="group" aria-label="入力方法">
            <button type="button" aria-pressed={custom() ? "false" : "true"}
              onClick={() => props.onChange({ mode: "angle" })}>角度</button>
            <button type="button" aria-pressed={custom() ? "true" : "false"}
              onClick={() => props.onChange({ mode: "components" })}>成分</button>
          </div>
        </Show>
        <button type="button" onClick={() => props.onReset()}>リセット</button>
      </div>
      <Show when={custom()} fallback={
        <AngleControls id={props.id} angle={props.input.angle} onChange={angle => props.onChange({ angle })} />
      }>
        <div class={styles.pair}>
          <VectorFields name="a" input={props.input} onChange={props.onChange} />
          <VectorFields name="b" input={props.input} onChange={props.onChange} />
        </div>
        <p class={styles.invalid} role="alert">−10 から 10 まで、小数第 2 位以内で入力してください。計算には直前の値を使います。</p>
      </Show>
    </div>
  );
}
