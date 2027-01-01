import { createEffect } from "solid-js";
import styles from "./lab.module.css";

type Props = {
  label: string;
  value: number;
  onEdit: (value: number | undefined) => void;
};

export function ComponentInput(props: Props) {
  // 「-」「1.」のような編集中の文字列を数値で上書きしない。
  let field!: HTMLInputElement;
  createEffect(() => props.value, next => {
    if (document.activeElement !== field) field.value = String(next);
  });

  return (
    <input class={styles.component} aria-label={props.label}
      type="number" min="-10" max="10" step="0.01" required
      ref={element => { field = element; }}
      onInput={() => props.onEdit(field.validity.valid ? field.valueAsNumber : undefined)}
      onBlur={() => { field.value = String(props.value); }}
    />
  );
}

export function InputError() {
  return <p class={styles.invalid} role="alert">−10 から 10 まで、小数第 2 位以内で入力してください。計算には直前の値を使います。</p>;
}
