import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("内積のステップ実行", () => {
  test.beforeEach(async ({ app, screen, browser }) => {
    await browser.clock.install({ time: new Date("2026-01-01T09:00:00Z") });
    await browser.clock.pauseAt(new Date("2026-01-01T10:00:00Z"));
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
  });

  test("再生を一時停止すると、その時点の成分積で止まる", async ({ screen, browser }) => {
    await screen.getByRole("button", { name: "再生" }).click();
    await browser.clock.runFor(3100);
    await screen.getByRole("button", { name: "一時停止" }).click();
    await browser.clock.runFor(10000);

    const products = screen.getByRole("button", { name: /同じ軸/ });
    await expect(products).toHaveAttribute("aria-current", "step");
    await expect(products).toContainText("3 × Bₓ ≈ 3.00");
    await expect(screen.getByRole("button", { name: "再生" })).toBeVisible();
  });

  test("手動で進むと再生を止め、戻ると一つ前の計算を表示する", async ({ screen, browser }) => {
    await screen.getByRole("button", { name: "再生" }).click();
    await screen.getByRole("button", { name: "進む" }).click();
    await screen.getByText("2 / 4").waitFor();
    await browser.clock.runFor(6000);
    await screen.getByRole("button", { name: "戻る" }).click();

    await expect(screen.getByRole("button", { name: /成分を読む/ })).toHaveAttribute("aria-current", "step");
    await expect(screen.getByRole("button", { name: "戻る" })).toBeDisabled();
  });

  test("末尾の射影で自動停止する", async ({ screen, browser }) => {
    await screen.getByRole("button", { name: "再生" }).click();
    await browser.clock.runFor(14000);

    const projection = screen.getByRole("button", { name: /射影で/ });
    await expect(projection).toHaveAttribute("aria-current", "step");
    await expect(projection).toContainText("Bₓ ≈ 1.00");
    await expect(screen.getByRole("button", { name: "進む" })).toBeDisabled();
    await expect(screen.getByRole("button", { name: "もう一度" })).toBeVisible();
  });

  test("再生中に角度を変えると、新しい入力で先頭に戻って停止する", async ({ screen, browser }) => {
    await screen.getByRole("button", { name: "再生" }).click();
    await browser.clock.runFor(6100);
    await screen.getByText("3 / 4").waitFor();
    await screen.getByRole("slider").press("End");
    await browser.clock.runFor(10000);

    const first = screen.getByRole("button", { name: /成分を読む/ });
    await expect(first).toHaveAttribute("aria-current", "step");
    await expect(first).toContainText("B ≈ (-2.00, 0.00)");
    await expect(screen.getByRole("status")).toHaveText("-6.00");
    await expect(screen.getByRole("button", { name: "再生" })).toBeVisible();
  });

  test("手順を選んだ後は同じ角度でもリセットできる", async ({ screen }) => {
    await screen.getByRole("button", { name: /射影で/ }).click();
    await screen.getByText("4 / 4").waitFor();
    await screen.getByRole("button", { name: "リセット" }).click();

    await expect(screen.getByText("1 / 4")).toBeVisible();
    await expect(screen.getByRole("slider")).toHaveValue("60");
  });

  test("狭い画面でも逆向きの内積を確認し、巻き戻すと後続の手順が式に戻る", async ({ browser, screen }) => {
    await browser.setViewport({ width: 375, height: 812 });
    await screen.getByRole("slider").press("End");
    await screen.getByRole("button", { name: /射影で/ }).click();
    await screen.getByText("(A · B) ÷ |A| = Bₓ ≈ -2.00").waitFor();
    await screen.getByRole("button", { name: "戻る" }).click();

    const sum = screen.getByRole("button", { name: /積を足し/ });
    await expect(sum).toHaveAttribute("aria-current", "step");
    await expect(sum).toContainText("-6.00 + 0 = -6.00");
    await expect(screen.getByRole("button", { name: /射影で/ })).not.toContainText("-2.00");
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
