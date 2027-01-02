import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("行列式", () => {
  test("行列変換で 2 倍にすると単位正方形の面積は 4 倍になる", async ({ app, screen }) => {
    await app.open("/#matrix-transform");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "2倍" }).click();
    await screen.getByRole("link", { name: "行列式" }).click();
    await screen.getByRole("button", { name: /面積と向き/ }).click();

    await expect(screen.getByRole("status", { name: "行列式" })).toHaveText("4");
    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /面積 4、反時計回り/);
    await expect(screen.getByText(/面積は 4 倍/)).toBeVisible();
  });

  test("列を交換すると面積を保ったまま符号と向きが反転する", async ({ app, screen }) => {
    await app.open("/#determinant");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "面積3倍" }).click();
    await screen.getByRole("status").filter({ hasText: /^3$/ }).waitFor();
    await screen.getByRole("button", { name: "列を交換" }).click();
    await screen.getByRole("button", { name: /面積と向き/ }).click();

    await expect(screen.getByRole("status")).toHaveText("-3");
    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /面積 3、時計回り/);
    await expect(screen.getByText(/向きは反転します/)).toBeVisible();
  });

  test("行列式で編集した小数の行列を行列変換でも使う", async ({ app, screen }) => {
    await app.open("/#determinant");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "せん断" }).click();
    await screen.getByRole("spinbutton", { name: "M の 2 行 1 列" }).fill("-1.25");
    await screen.getByRole("link", { name: "行列変換" }).click();

    await expect(screen.getByRole("spinbutton", { name: "M の 2 行 1 列" })).toHaveValue("-1.25");
    await expect(screen.getByRole("status")).toHaveText("(3, -1.5)");
  });

  test("再生中に行列を編集すると先頭に戻りタイマーが停止する", async ({ app, browser, screen }) => {
    await browser.clock.install({ time: new Date("2026-01-01T09:00:00Z") });
    await browser.clock.pauseAt(new Date("2026-01-01T10:00:00Z"));
    await app.open("/#determinant");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "単位行列" }).click();
    await screen.getByRole("button", { name: "再生" }).click();
    await browser.clock.runFor(6100);
    await screen.getByText("3 / 4").waitFor();
    await screen.getByRole("spinbutton", { name: "M の 1 行 1 列" }).fill("-0.5");
    await browser.clock.runFor(10000);

    await expect(screen.getByRole("status")).toHaveText("-0.5");
    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(screen.getByRole("button", { name: "再生" })).toBeVisible();
  });

  test("狭い画面で面積がゼロになる例を確認して巻き戻す", async ({ app, browser, screen }) => {
    await browser.setViewport({ width: 320, height: 800 });
    await app.open("/#determinant");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "一直線" }).click();
    await screen.getByRole("button", { name: /面積と向き/ }).click();
    await screen.getByText("4 / 4").waitFor();
    await screen.getByRole("button", { name: "戻る" }).click();

    await expect(screen.getByRole("status")).toHaveText("0");
    await expect(screen.getByText("向きなし")).toBeVisible();
    await expect(screen.getByText(/正方形は線分/)).toBeVisible();
    await expect(screen.getByText("3 / 4")).toBeVisible();
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
