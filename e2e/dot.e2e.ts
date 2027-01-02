import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("内積", () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open("/");
    await screen.getByRole("button", { name: "仕組みを見る" }).click();
  });

  test("初期角度は 60° で内積は正", async ({ screen }) => {
    await expect(screen.getByRole("slider")).toHaveValue("60");
    await expect(screen.getByRole("status")).toHaveText("3.00");
    await expect(screen.getByText("B の水平成分は右向き。内積は正です。")).toBeVisible();
  });

  test("直交させると B の水平成分と内積が 0 になる", async ({ screen, browser }) => {
    await screen.getByRole("button", { name: "直交させる" }).click();

    await expect(screen.getByRole("slider")).toHaveValue("90");
    await expect(screen.getByRole("status")).toHaveText("0.00");
    await expect(screen.getByText("直交！ B の A 方向の成分が 0 になりました。")).toBeVisible();
    await expect(browser.locator("svg line")).toHaveAttribute("x2", "0");
  });

  test("直交からスライダーを動かすと図・符号・数値が更新される", async ({ screen, browser }) => {
    await screen.getByRole("button", { name: "直交させる" }).click();
    await screen.getByRole("status").filter({ hasText: "0.00" }).waitFor();

    await screen.getByRole("slider").press("ArrowRight");

    await expect(screen.getByRole("slider")).toHaveValue("91");
    await expect(screen.getByRole("status")).toHaveText("-0.10");
    await expect(screen.getByText("B の水平成分は左向き。内積は負です。")).toBeVisible();
    await expect(browser.locator("svg line")).toHaveAttribute("x2", /^-/);
  });

  test("リセットで角度と内積が初期値に戻る", async ({ screen }) => {
    await screen.getByRole("button", { name: "直交させる" }).click();
    await screen.getByRole("status").filter({ hasText: "0.00" }).waitFor();

    await screen.getByRole("button", { name: "リセット" }).click();

    await expect(screen.getByRole("slider")).toHaveValue("60");
    await expect(screen.getByRole("status")).toHaveText("3.00");
  });
});
