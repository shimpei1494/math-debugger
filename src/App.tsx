import { DotProductLab } from "./labs/dot-product/DotProductLab";

export function App() {
  return (
    <main>
      <header>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M5 26H28m-5 -5L28 26L23 31M5 26V4M1 9L5 4L10 9" stroke="#63ecd1" />
          <path d="M5 26L25 6M17 6H25V14" stroke="#ffbc75" />
        </svg>
        Math Debugger <small>01 / VECTOR LAB</small>
      </header>
      <DotProductLab />
    </main>
  );
}
