import type { Matrix } from "../../math/matrix";
import { ComponentInput } from "./ComponentInput";
import css from "./matrix.module.css";

const axes = ["x", "y"] as const;
type Props = {
  matrix: Matrix;
  activeRow?: keyof Matrix;
  onEdit: (matrix: Matrix | undefined) => void;
};

export function MatrixFields(props: Props) {
  return (
    <div class={css.brackets} role="group" aria-label="行列 M">
      {axes.map((row, i) =>
        <div class={css.row} data-active={props.activeRow === row ? "true" : undefined}>
          {axes.map((col, j) =>
            <ComponentInput label={`M の ${i + 1} 行 ${j + 1} 列`} value={props.matrix[row][col]}
              onEdit={n => props.onEdit(n === undefined ? undefined : {
                ...props.matrix, [row]: { ...props.matrix[row], [col]: n },
              })} />
          )}
        </div>
      )}
    </div>
  );
}
