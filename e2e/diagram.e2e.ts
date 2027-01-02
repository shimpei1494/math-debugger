import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("ベクトル図と式の連動", () => {
  test("狭い画面で B を真上までドラッグすると、射影の手順のまま直交を確認できる", async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 375, height: 900 });
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: /射影で/ }).click();
    await screen.getByText("4 / 4").waitFor();

    // 初期角度は 60°。線分の右上が B の先端、左下が原点。
    const line = await browser.locator("svg line").boundingBox();
    if (!line) throw new Error("B の線分が見つかりません");
    await browser.mouse.move(line.x + line.width, line.y);
    await browser.mouse.down();
    await browser.mouse.move(line.x, line.y);
    await browser.mouse.up();
    await browser.mouse.move(line.x - line.width, line.y);

    await expect(screen.getByRole("slider")).toHaveValue("90");
    await expect(screen.getByRole("status")).toHaveText("0.00");
    await expect(screen.getByRole("img")).toContainText("直交");
    await expect(screen.getByText("4 / 4")).toBeVisible();
    await expect(screen.getByRole("button", { name: /成分を読む/ })).toContainText("B ≈ (0.00, 2.00)");
  });

  test("負の射影から戻ると、図と計算式がどちらも負の内積に戻る", async ({ app, screen }) => {
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("slider").press("End");
    await screen.getByRole("button", { name: /射影で/ }).click();
    await screen.getByText("A と逆向き").waitFor();
    await screen.getByRole("button", { name: "戻る" }).click();

    await expect(screen.getByRole("img")).toContainText("A · B ≈ -6.00");
    await expect(screen.getByRole("button", { name: /積を足し/ })).toContainText("-6.00 + 0 = -6.00");
    await expect(screen.getByText("A と逆向き")).toHaveCount(0);
  });

  test("モーションを減らす設定ではアニメーションなしで射影を示す", async ({ app, screen, browser }) => {
    await browser.emulateMedia({ reducedMotion: "reduce" });
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
    await screen.getByRole("button", { name: "直交させる" }).click();
    await screen.getByRole("button", { name: /射影で/ }).click();

    await expect(screen.getByRole("img")).toContainText("直交");
    await expect(screen.getByRole("button", { name: /射影で/ })).toContainText("Bₓ ≈ 0.00");
    expect(await browser.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});
