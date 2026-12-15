const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { AxeBuilder } = require("@axe-core/playwright");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    headless: true,
  });
  try {
    const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
    });
    const desktop = await context.newPage();
    const reader = await browser.newPage({ javaScriptEnabled: false });
    const sitemap = await reader.request.get(base + "/sitemap.xml");
    assert.equal(sitemap.status(), 200);
    const locations = Array.from(
      (await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
      (match) => new URL(match[1]).pathname,
    );
    assert.ok(
      locations.includes("/") &&
        locations.includes("/services/immigration-relocation"),
    );
    for (const path of locations.filter(
      (path) => !/^\/(vehicles|insights)\//.test(path),
    )) {
      await reader.goto(base + path);
      await reader.getByRole("heading", { level: 1 }).first().waitFor();
      assert.equal(
        await reader.locator(".pending-view:visible").count(),
        0,
        path,
      );
      await reader.locator('footer a[href="/llms-full.txt"]').waitFor();
    }
    await reader.close();
    const errors = [];
    desktop.on("pageerror", (error) => errors.push(error.message));
    await desktop.goto(base, { waitUntil: "networkidle" });
    assert.equal(await desktop.locator("main h1").count(), 1);
    assert.equal(await desktop.locator(".service-choice").count(), 5);
    await desktop.getByRole("link", { name: "Find your service" }).click();
    assert.equal(new URL(desktop.url()).hash, "#services");
    await desktop.locator(".faq summary").first().click();
    assert.equal(await desktop.locator(".faq details[open]").count(), 1);
    const success = await desktop
      .locator(".hero-globe-wrap .globe-poster")
      .evaluate((image) => image.complete && image.naturalWidth > 0);
    assert.equal(success, true);
    if (process.env.SMOKE_SCREENSHOT) {
      await desktop.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await desktop.screenshot({
        path: process.env.SMOKE_SCREENSHOT,
        fullPage: true,
      });
    }
    const audit = await new AxeBuilder({ page: desktop })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      [],
    );
    // A service choice must preserve the shared document and division.
    await desktop.evaluate(() => {
      window.originalHeader = document.querySelector(".header");
    });
    await desktop.locator(".home-service-form select").selectOption("travel");
    await desktop.locator(".home-service-form button").click();
    await desktop.waitForURL(base + "/quote?division=travel");
    await desktop.locator("main h1").waitFor();
    assert.ok(
      await desktop.evaluate(
        () => window.originalHeader === document.querySelector(".header"),
      ),
    );
    for (const slug of [
      "immigration-relocation",
      "travel-mobility",
      "motor-vehicles",
      "logistics-clearing",
      "import-export",
    ]) {
      assert.equal(
        (await desktop.goto(base + "/services/" + slug)).status(),
        200,
      );
      await desktop
        .getByRole("link", { name: "Enquire about this service" })
        .waitFor();
      assert.match(
        await desktop
          .locator(".service-detail-hero .button.gold")
          .getAttribute("href"),
        /^\/quote\?division=\w+$/,
      );
    }
    await desktop.goto(base + "/quote");
    await desktop.locator("main .enquiry-options, main form").first().waitFor();
    if (await desktop.getByLabel("Business division").count()) {
      await desktop.getByLabel("Business division").selectOption("travel");
      await desktop.getByLabel("Departure city").fill("Cape Town");
      await desktop.getByLabel("Business division").selectOption("logistics");
      await desktop.getByLabel("Collection address").fill("Collection");
      assert.equal(await desktop.getByLabel("Departure city").count(), 0);
      assert.equal(await desktop.getByLabel("Cargo description").count(), 1);
    } else {
      await desktop.locator(".enquiry-options").waitFor();
    }
    await desktop.goto(base + "/vehicles?q=test");
    await desktop.evaluate(() => {
      window.originalHeader = document.querySelector(".header");
    });
    await desktop.getByRole("searchbox").fill("Hatchback");
    await desktop.getByRole("button", { name: "Search vehicles" }).click();
    await desktop.waitForURL(
      (url) => url.searchParams.get("q") === "Hatchback",
    );
    await desktop.locator(".vehicle-pagination").waitFor({ state: "attached" });
    assert.ok(
      await desktop.evaluate(
        () => window.originalHeader === document.querySelector(".header"),
      ),
    );
    assert.equal(
      await desktop.getByRole("searchbox").inputValue(),
      "Hatchback",
    );
    assert.deepEqual(errors, []);
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      reducedMotion: "reduce",
      deviceScaleFactor: 2,
      hasTouch: true,
    });
    await mobile.goto(base);
    await mobile.getByLabel("Navigation menu").click();
    assert.equal(
      await mobile
        .locator(".mobile-nav nav")
        .evaluate((nav) => getComputedStyle(nav).animationName),
      "none",
    );
    await mobile
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "About" })
      .click();
    await mobile
      .getByRole("heading", { name: "Five divisions. One place to start." })
      .waitFor();
    assert.equal(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    console.log(
      "Desktop, mobile, accessibility, service pages and conditional intake checks passed.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
