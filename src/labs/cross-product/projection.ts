import { OrthographicCamera, Vector3 } from "three";
import type { CrossProduct } from "./calculation";

export type View = { yaw: number; elevation: number };
type Point = { x: number; y: number };
const radians = Math.PI / 180;

export function rotate(view: View, dx: number, dy: number): View {
  return {
    yaw: (view.yaw - dx) % 360,
    elevation: Math.max(15, Math.min(78, view.elevation + dy)),
  };
}

// Three.js で正射影し、矢印とラベルは同じ座標系の SVG に描く。
export function projectScene(value: CrossProduct, view: View) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const yaw = view.yaw * radians;
  const elevation = view.elevation * radians;
  camera.up.set(0, 0, 1);
  camera.position.set(Math.sin(yaw), -Math.cos(yaw), Math.tan(elevation)).normalize().multiplyScalar(30);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const project = (x: number, y: number, z = 0) => {
    const v = new Vector3(x, y, z).project(camera);
    return { x: v.x, y: -v.y };
  };
  const a = project(value.a.x, value.a.y);
  const b = project(value.b.x, value.b.y);
  const corner = project(value.corner.x, value.corner.y);
  const normal = project(0, 0, value.z);
  const foot = value.foot && project(value.foot.x, value.foot.y);
  const points = [a, b, corner, project(0, 0)];
  if (foot) points.push(foot);
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  // 順序を反転しても青い平行四辺形が拡大・縮小しないように両方向の高さを考慮する。
  const height = Math.max(bottom, normal.y) - Math.min(top, normal.y);
  const oppositeHeight = Math.max(bottom, -normal.y) - Math.min(top, -normal.y);
  const scale = Math.min(67, 350 / (right - left), 184 / Math.max(height, oppositeHeight));
  const centerY = (Math.min(top, normal.y) + Math.max(bottom, normal.y)) / 2;
  const origin = { x: 230 - scale * (left + right) / 2, y: 130 - scale * centerY };
  const screen = (p: Point) => ({ x: origin.x + p.x * scale, y: origin.y + p.y * scale });
  const xy = (x: number, y: number) => screen(project(x, y));
  const segment = (from: Point, to: Point) => `M${from.x} ${from.y}L${to.x} ${to.y}`;
  let grid = "";
  const unit = 10 ** Math.floor(Math.log10(100 / scale));
  for (let i = -25 * unit; i <= 25 * unit; i += unit) {
    grid += segment(xy(i, -25 * unit), xy(i, 25 * unit)) + segment(xy(-25 * unit, i), xy(25 * unit, i));
  }

  return {
    origin, a: screen(a), b: screen(b), corner: screen(corner), normal: screen(normal),
    foot: foot && screen(foot), grid,
    axes: segment(xy(-25 * unit, 0), xy(25 * unit, 0)) + segment(xy(0, -25 * unit), xy(0, 25 * unit)),
    basis: [project(1, 0), project(0, 1), project(0, 0, 1)],
  };
}
