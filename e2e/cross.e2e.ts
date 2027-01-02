import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("外積", () => {
  test("内積で直交させた角度を外積に引き継ぎ、面積が最大になる", async ({ app, screen, browser }) => {
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "直交させる" }).click();
    await screen.getByRole("status").filter({ hasText: "0.00" }).waitFor();
    await screen.getByRole("link", { name: "外積" }).click();

    await expect(screen.getByRole("slider")).toHaveValue("90");
    await expect(screen.getByRole("status", { name: "面積" })).toHaveText("6.00");
    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /A × B の z 成分 6.00/);
    await expect(browser.locator(".katex-mathml math annotation").filter({ hasText: /sin.*90/ })).toHaveCount(1);
  });

  test("再生中に順序を交換すると向きだけが反転し、先頭で停止する", async ({ app, screen, browser }) => {
    await browser.clock.install({ time: new Date("2026-01-01T09:00:00Z") });
    await browser.clock.pauseAt(new Date("2026-01-01T10:00:00Z"));
    await app.open("/#cross-product");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "再生" }).click();
    await browser.clock.runFor(3100);
    await screen.getByText("2 / 4").waitFor();
    await screen.getByRole("button", { name: "順序を入れ替える" }).click();
    await browser.clock.runFor(10000);

    await expect(screen.getByRole("img")).toHaveAttribute("aria-label", /B × A の z 成分 -5.20/);
    await expect(screen.getByRole("status")).toHaveText("5.20");
    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(screen.getByRole("button", { name: "再生" })).toBeVisible();
  });

  test("平行なら外積はゼロになり、向きを表示しない", async ({ app, screen }) => {
    await app.open("/#cross-product");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("slider").press("End");
    await screen.getByRole("button", { name: /右手の法則/ }).click();

    await expect(screen.getByRole("status")).toHaveText("0.00");
    await expect(screen.getByText("向きなし")).toBeVisible();
    await expect(screen.getByRole("img")).not.toContainText("A × B");
    await expect(screen.getByText(/ゼロベクトル/)).toBeVisible();
  });

  test("ドラッグと矢印キーで視点を変えても面積は変化しない", async ({ app, screen, browser }) => {
    await app.open("/#cross-product");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    const image = screen.getByRole("img");
    const box = await image.boundingBox();
    if (!box) throw new Error("外積の図が見つかりません");
    const corners = () => browser.evaluate(() => document.querySelector("svg polygon")?.getAttribute("points") ?? "");
    const before = await corners();
    await browser.mouse.move(box.x + 100, box.y + 100);
    await browser.mouse.down();
    await browser.mouse.move(box.x + 170, box.y + 125);
    await browser.mouse.up();
    const dragged = await corners();
    await image.press("ArrowRight");
    const rotated = await corners();
    await screen.getByRole("button", { name: "視点を戻す" }).click();

    expect(dragged).not.toBe(before);
    expect(rotated).not.toBe(dragged);
    await expect(browser.locator("svg polygon")).toHaveAttribute("points", before);
    await expect(screen.getByRole("status")).toHaveText("5.20");
  });

  test("モバイル幅で最終手順まで表示でき、内積へ戻ると角度が保たれる", async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 375, height: 812 });
    await app.open("/#cross-product");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("slider").press("ArrowRight");
    await screen.getByRole("button", { name: /面積を求める/ }).click();
    await screen.getByText("4 / 4").waitFor();
    const fits = await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    await screen.getByRole("link", { name: "内積" }).click();

    expect(fits).toBe(true);
    await expect(screen.getByRole("slider")).toHaveValue("61");
    await expect(screen.getByRole("status")).toHaveText("2.91");
    await expect(screen.getByRole("heading", { name: /内積/ })).toBeVisible();
  });
});
