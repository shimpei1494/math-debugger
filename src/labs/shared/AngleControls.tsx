import styles from "./lab.module.css";

type Props = {
  id: string;
  angle: number;
  onChange: (value: number) => void;
  onReset: () => void;
};

export function AngleControls(props: Props) {
  return (
    <div class={styles.controls}>
      <div class={styles.settings}>
        <label for={props.id}>角度 θ <strong>{props.angle}°</strong></label>
        <button type="button" onClick={() => props.onChange(90)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 2V17H18M3 11H9V17" /></svg>
          直交させる
        </button>
        <button type="button" onClick={() => props.onReset()}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3V8H8M3 8a7 7 0 1 1 1 6" /></svg>
          リセット
        </button>
      </div>
      <input
        id={props.id}
        type="range"
        min="0"
        max="180"
        value={props.angle}
        aria-valuetext={`${props.angle}度`}
        style={{ "--position": `${props.angle / 1.8}%` }}
        onInput={event => props.onChange(event.currentTarget.valueAsNumber)}
      />
      <div class={styles.ticks} aria-hidden="true"><span>0°</span><span>90°</span><span>180°</span></div>
    </div>
  );
}
