import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("線形結合と成分入力", () => {
  test("再生中に係数や成分を変えると先頭で停止し、リセットで両方が戻る", async ({ app, screen, browser }) => {
    await browser.clock.install({ time: new Date("2026-01-01T09:00:00Z") });
    await browser.clock.pauseAt(new Date("2026-01-01T10:00:00Z"));
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    const play = screen.getByRole("button", { name: "再生" });
    const s = screen.getByRole("slider", { name: "係数 s" });
    const result = screen.getByRole("status", { name: "合成ベクトル" });
    await play.click();
    await browser.clock.runFor(3100);
    await screen.getByText("2 / 4").waitFor();
    await s.press("Home");
    await browser.clock.runFor(9000);
    await expect(result).toHaveText("(-7, -1)");
    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(screen.getByText(/反転させます/)).toBeVisible();

    await play.click();
    await browser.clock.runFor(3100);
    await screen.getByRole("spinbutton", { name: "B の x 成分" }).fill("-1.25");
    await browser.clock.runFor(9000);
    await expect(play).toBeVisible();
    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(result).toHaveText("(-7.25, -1)");
    await screen.getByRole("button", { name: "リセット" }).click();
    await expect(s).toHaveValue("1");
    await expect(result).toHaveText("(1, 3)");
  });

  test("成分の編集を内積と外積に引き継ぎ、角度の入力も保つ", async ({ app, screen }) => {
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("slider").press("End");
    await screen.getByRole("link", { name: "線形結合" }).click();
    const x = screen.getByRole("spinbutton", { name: "B の x 成分" });
    await x.fill("1.5");
    await screen.getByRole("link", { name: "内積" }).click();
    await screen.getByRole("button", { name: /射影で/ }).click();
    await expect(screen.getByRole("status")).toHaveText("5");
    await expect(screen.getByRole("img")).toContainText("P");
    await screen.getByRole("button", { name: "角度", exact: true }).click();
    await expect(screen.getByRole("slider")).toHaveValue("180");
    await screen.getByRole("button", { name: "成分", exact: true }).click();
    await expect(x).toHaveValue("1.5");
    await screen.getByRole("link", { name: "外積" }).click();
    await expect(screen.getByRole("status")).toHaveText("2.5");
    await screen.getByRole("button", { name: "順序を入れ替える" }).click();
    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /z 成分 -2.5/);
  });

  test("入力範囲外では最後の有効な値を使い、フォーカスを外すと元に戻る", async ({ app, screen }) => {
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    const field = screen.getByRole("spinbutton", { name: "A の x 成分" });
    await screen.getByRole("button", { name: /対応する成分/ }).click();
    await field.fill("11");
    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(screen.getByRole("alert")).toBeVisible();
    await expect(screen.getByRole("status")).toHaveText("(1, 3)");
    await field.press("Tab");
    await expect(field).toHaveValue("2");
    await field.fill("");
    for (const key of ["-", "1", ".", "2", "5"]) await field.press(key);
    await expect(field).toHaveValue("-1.25");
    await expect(screen.getByRole("status")).toHaveText("(-2.25, 3)");
  });

  test("打ち消し合う場合と射影の方向が定まらない場合を区別する", async ({ app, screen }) => {
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("spinbutton", { name: "B の x 成分" }).fill("-2");
    await screen.getByRole("spinbutton", { name: "B の y 成分" }).fill("-1");
    await screen.getByRole("button", { name: /対応する成分/ }).click();
    await expect(screen.getByRole("status")).toHaveText("(0, 0)");
    await expect(screen.getByText(/原点に重なります/)).toBeVisible();
    await screen.getByRole("link", { name: "内積" }).click();
    await screen.getByRole("spinbutton", { name: "A の x 成分" }).fill("0");
    await screen.getByRole("spinbutton", { name: "A の y 成分" }).fill("0");
    await screen.getByRole("button", { name: /射影で/ }).click();
    await expect(screen.getByText(/射影は定義できません/)).toBeVisible();
    await expect(screen.getByRole("status")).toHaveText("0");
    await screen.getByRole("link", { name: "外積" }).click();
    await expect(screen.getByText("向きなし")).toBeVisible();
    await expect(screen.getByRole("status")).toHaveText("0");
  });

  test("モバイル幅で小数の計算を最後まで表示し、手順を戻せる", async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 375, height: 812 });
    await app.open("/#linear-combination");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    for (const name of ["A の x 成分", "A の y 成分", "B の x 成分", "B の y 成分"]) {
      await screen.getByRole("spinbutton", { name }).fill("-9.99");
    }
    for (const name of ["係数 s", "係数 t"]) {
      await screen.getByRole("slider", { name }).press("ArrowRight");
    }
    await screen.getByRole("button", { name: /対応する成分/ }).click();
    await expect(screen.getByRole("status")).toHaveText("(-29.97, -29.97)");
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await screen.getByRole("button", { name: "戻る" }).click();
    await expect(screen.getByText("3 / 4")).toBeVisible();
  });
});
