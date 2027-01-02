import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("行列変換", () => {
  test("線形結合で編集した A を反時計回りに 90° 回転する", async ({ app, screen }) => {
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("spinbutton", { name: "A の y 成分" }).fill("-1.5");
    await screen.getByRole("link", { name: "行列変換" }).click();
    await screen.getByRole("button", { name: /変換後のベクトルを描く/ }).click();

    await expect(screen.getByRole("status", { name: "変換後のベクトル" })).toHaveText("(1.5, 2)");
    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /A = \(2, -1.5\)、変換後の A′ = \(1.5, 2\)/);
    await expect(screen.getByText(/反時計回り/)).toBeVisible();
  });

  test("計算を巻き戻すと 1 行目と x 成分の説明に戻る", async ({ app, screen, browser }) => {
    await app.open("/#matrix-transform");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "半分" }).click();
    await screen.getByRole("button", { name: /2 行目から/ }).click();
    await screen.getByText("3 / 4").waitFor();
    await screen.getByRole("button", { name: "戻る" }).click();

    await expect(screen.getByRole("button", { name: /1 行目から/ })).toHaveAttribute("aria-current", "step");
    await expect(screen.getByText(/変換後の x 成分 1 です/)).toBeVisible();
    await expect(browser.locator('[data-active="true"] input[aria-label="M の 1 行 1 列"]')).toBeVisible();
    await expect(screen.getByRole("status")).toHaveText("(1, 0.5)");
  });

  test("再生中に行列を書き換えると新しい入力の先頭で停止する", async ({ app, browser, screen }) => {
    await browser.clock.install({ time: new Date("2026-01-01T09:00:00Z") });
    await browser.clock.pauseAt(new Date("2026-01-01T10:00:00Z"));
    await app.open("/#matrix-transform");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "再生" }).click();
    await browser.clock.runFor(6100);
    await screen.getByText("3 / 4").waitFor();
    await screen.getByRole("spinbutton", { name: "M の 2 行 1 列" }).fill("-0.25");
    await browser.clock.runFor(10000);

    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(screen.getByRole("button", { name: "再生" })).toBeVisible();
    await expect(screen.getByRole("button", { name: "90°回転" })).toHaveAttribute("aria-pressed", "false");
    await expect(screen.getByRole("status")).toHaveText("(-1, -0.5)");
  });

  test("ゼロ行列で終点が原点に移る", async ({ app, screen }) => {
    await app.open("/#matrix-transform");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("spinbutton", { name: "M の 1 行 2 列" }).fill("0");
    await screen.getByRole("spinbutton", { name: "M の 2 行 1 列" }).fill("0");
    await screen.getByRole("button", { name: /変換後のベクトルを描く/ }).click();

    await expect(screen.getByText(/終点は原点に移ります/)).toBeVisible();
    await expect(screen.getByRole("status")).toHaveText("(0, 0)");
  });

  test("リセットして内積に戻っても B の編集値を保つ", async ({ app, screen }) => {
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("spinbutton", { name: "B の y 成分" }).fill("4");
    await screen.getByRole("link", { name: "行列変換" }).click();
    await screen.getByRole("spinbutton", { name: "A の x 成分" }).fill("-1");
    await screen.getByRole("button", { name: "2倍" }).click();
    await screen.getByRole("status").filter({ hasText: "(-2, 2)" }).waitFor();
    await screen.getByRole("button", { name: "リセット" }).click();
    await screen.getByRole("status").filter({ hasText: "(-1, 2)" }).waitFor();
    await screen.getByRole("link", { name: "内積" }).click();

    await expect(screen.getByRole("spinbutton", { name: "B の y 成分" })).toHaveValue("4");
    await expect(screen.getByRole("status")).toHaveText("2");
  });

  test("狭い画面でも大きな小数の行列積が収まる", async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 320, height: 800 });
    await app.open("/#matrix-transform");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    for (const name of ["M の 1 行 1 列", "M の 1 行 2 列", "M の 2 行 1 列", "M の 2 行 2 列", "A の x 成分", "A の y 成分"]) {
      await screen.getByRole("spinbutton", { name }).fill("-9.99");
    }
    await screen.getByRole("button", { name: /変換後のベクトルを描く/ }).click();

    await expect(screen.getByRole("status")).toHaveText("(199.6002, 199.6002)");
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
