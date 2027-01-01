import { expect, test } from "@playwright/test";
test("shows the LEO v2 application shell",async({page})=>{await page.goto("/");await expect(page.getByText("TRADING ASSISTANT · V2")).toBeVisible();await expect(page.getByRole("heading",{name:"Dashboard"})).toBeVisible();});
test("restores the selected indicator and its parameters after reload",async({page})=>{
  await page.goto("indicators");
  const indicator=page.locator(".lab-field").filter({hasText:"Indikator"}).locator("select");
  await indicator.selectOption("rsi");
  const period=page.getByLabel("Periode");
  await period.fill("21");
  await period.blur();
  await expect(indicator).toHaveValue("rsi");
  await expect(period).toHaveValue("21");
  await page.reload();
  await expect(page.locator(".lab-field").filter({hasText:"Indikator"}).locator("select")).toHaveValue("rsi");
  await expect(page.getByLabel("Periode")).toHaveValue("21");
});

test("offers all requested chart intervals and keeps the selected one after reload",async({page})=>{
  await page.goto("indicators");
  const timeframe=page.getByLabel("Zeitraum");
  await expect(timeframe.locator("option")).toHaveCount(12);
  await timeframe.selectOption("45m");
  await page.reload();
  await expect(page.getByLabel("Zeitraum")).toHaveValue("45m");
  await expect(page.getByLabel("Zeitraum").locator('option[value="1M"]')).toHaveText("1 Monat");
});

test("shows TradingView-style indicator settings",async({page})=>{
  await page.goto("indicators");
  await expect(page.getByRole("button",{name:"Eingaben"})).toBeVisible();
  await expect(page.getByLabel("Quelle")).toBeVisible();
  await page.getByRole("button",{name:"Stil"}).click();
  await expect(page.getByLabel("Linienfarbe")).toBeVisible();
  await expect(page.getByLabel("Linienstärke")).toBeVisible();
  await page.getByRole("button",{name:"Sichtbarkeit"}).click();
  await expect(page.getByText("Zeiträume, in denen der Indikator sichtbar sein soll.")).toBeVisible();
});
