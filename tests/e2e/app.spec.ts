import { expect, test } from "@playwright/test";
test("shows the LEO v2 application shell",async({page})=>{await page.goto("/");await expect(page.getByText("TRADING ASSISTANT · V2")).toBeVisible();await expect(page.getByRole("heading",{name:"Dashboard"})).toBeVisible();});
test("restores the selected indicator and its parameters after reload",async({page})=>{
  await page.goto("/indicators");
  const indicator=page.getByLabel("Indikator");
  await indicator.selectOption("rsi");
  const period=page.getByLabel("Periode");
  await period.fill("21");
  await period.blur();
  await expect(indicator).toHaveValue("rsi");
  await expect(period).toHaveValue("21");
  await page.reload();
  await expect(page.getByLabel("Indikator")).toHaveValue("rsi");
  await expect(page.getByLabel("Periode")).toHaveValue("21");
});
