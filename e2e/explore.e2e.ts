import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("図から始める実験", () => {
  test("狭い画面で B を真上へドラッグし、直交した成分を計算に引き継ぐ", async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 320, height: 800 });
    await app.open("/");
    await expect(screen.getByRole("button", { name: "触ってみる" })).toHaveAttribute("aria-pressed", "true");
    await expect(screen.getByRole("status")).toHaveCount(0);
    await screen.getByRole("button", { name: "挑戦する" }).click();
    const svg = browser.locator('svg[role="img"]');
    const box = await svg.boundingBox();
    if (!box) throw new Error("内積の実験図がありません");
    await browser.mouse.move(box.x + box.width * 0.625, box.y + box.height * 0.175);
    await browser.mouse.down();
    await browser.mouse.move(box.x + box.width / 2, box.y + box.height / 4);
    await browser.mouse.up();
    await expect(screen.getByText("✓ クリア")).toBeVisible();
    await expect(screen.getByText("光が届かない")).toBeVisible();
    await svg.press("ArrowLeft");
    await expect(screen.getByText("影は A と逆向き")).toBeVisible();
    await svg.press("ArrowRight");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await expect(screen.getByRole("spinbutton", { name: "B の x 成分" })).toHaveValue("0");
    await expect(screen.getByRole("status")).toHaveText("0");
    await screen.getByRole("button", { name: "触ってみる" }).click();
    await expect(screen.getByText("影が消えた！")).toBeVisible();
  });

  test("傾いた A に対し影を保ったまま B が動く", async ({ app, screen, browser }) => {
    await browser.clock.install({ time: new Date("2026-01-01T09:00:00Z") });
    await browser.clock.pauseAt(new Date("2026-01-01T10:00:00Z"));
    await app.open("/");
    await screen.getByRole("button", { name: "A を傾ける" }).click();
    const point = () => browser.evaluate(() => {
      const circles = document.querySelectorAll('svg[role="img"] circle');
      return [circles[1], circles[circles.length - 1]].map(node => Math.round(node.getBoundingClientRect().x));
    });
    const start = await point();
    await screen.getByRole("button", { name: "同じ内積で動かす" }).click();
    await browser.clock.runFor(850);
    const mid = await point();
    await browser.clock.runFor(1000);
    const end = await point();
    expect(mid[0]).toBe(start[0]);
    expect(end[0]).toBe(start[0]);
    expect(mid[1]).toBeGreaterThan(start[1]);
    expect(end[1]).toBeGreaterThan(mid[1]);
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await expect(screen.getByRole("status")).toHaveText("5.514");
  });

  test("ドアは軸を押すと回らず、端を直角に押すと最大になる", async ({ app, screen, browser }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/#cross-product");
    await screen.getByRole("button", { name: "挑戦する" }).click();
    const r = screen.getByRole("slider", { name: "押す位置" });
    const angle = screen.getByRole("slider", { name: "力の向き" });
    await r.press("Home");
    await expect(screen.getByText("ドアは回らない")).toBeVisible();
    await r.press("End");
    await expect(angle).toHaveValue("60");
    for (let i = 0; i < 6; i++) await angle.press("ArrowRight");
    await screen.getByRole("button", { name: "押してみる" }).click();
    await expect(screen.getByText("✓ クリア")).toBeVisible();
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await expect(screen.getByRole("status")).toHaveText("6");
  });

  test("平行にして戻した後、係数を変えて旗に届く", async ({ app, screen }) => {
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "2 本を平行にする" }).click();
    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /直線上/);
    await screen.getByRole("button", { name: "2 方向に戻す" }).click();
    await screen.getByRole("button", { name: "挑戦する" }).click();
    for (let i = 0; i < 2; i++) await screen.getByRole("slider", { name: "係数 s" }).press("ArrowRight");
    for (let i = 0; i < 4; i++) await screen.getByRole("slider", { name: "係数 t" }).press("ArrowLeft");
    await expect(screen.getByText("✓ クリア")).toBeVisible();
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await expect(screen.getByRole("status")).toHaveText("(5, 0)");
  });

  test("格子をせん断して行列式で面積を確認し、ゼロを通って裏返す", async ({ app, screen, browser }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/#matrix-transform");
    await screen.getByRole("button", { name: "挑戦する" }).click();
    await screen.getByRole("button", { name: "横にずらす" }).click();
    await expect(screen.getByText("✓ クリア")).toBeVisible();
    await screen.getByRole("link", { name: "行列式" }).click();
    await expect(screen.getByText(/面積は元の 1 倍/)).toBeVisible();
    await screen.getByRole("button", { name: "線にする" }).click();
    await expect(screen.getByText("面積が消えた！")).toBeVisible();
    await screen.getByRole("slider", { name: "縦の倍率" }).press("PageDown");
    await screen.getByRole("slider", { name: "縦の倍率" }).press("PageDown");
    await screen.getByRole("slider", { name: "縦の倍率" }).press("ArrowLeft");
    await screen.getByRole("slider", { name: "縦の倍率" }).press("ArrowLeft");
    await expect(screen.getByText("✓ クリア")).toBeVisible();
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await expect(screen.getByRole("status")).toHaveText("-1");
  });

  test("幅 320px で全教材の挑戦を操作できる", async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 320, height: 800 });
    await app.open("/");
    await screen.getByRole("button", { name: "挑戦する" }).click();
    for (const [label,title] of [["内積","影だけ"],["外積","いちばん"],["線形結合","旗まで"],["行列変換","上辺"],["行列式","裏返せる"]]) {
      await screen.getByRole("link", { name: label, exact: true }).click();
      await expect(screen.getByRole("heading", { level: 1 })).toContainText(title);
      await screen.getByRole("button", { name: "やり直す" }).click();
      expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
});
