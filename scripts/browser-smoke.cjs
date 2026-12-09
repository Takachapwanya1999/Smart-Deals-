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
    const errors = [];
    desktop.on("pageerror", (error) => errors.push(error.message));
    await desktop.goto(base, { waitUntil: "networkidle" });
    assert.equal(await desktop.locator("main h1").count(), 1);
    assert.equal(await desktop.locator(".service-card").count(), 5);
    await desktop.getByRole("link", { name: "Explore Our Services" }).click();
    assert.equal(new URL(desktop.url()).hash, "#services");
    await desktop.locator(".faq summary").first().click();
    assert.equal(await desktop.locator(".faq details[open]").count(), 1);
    const success = await desktop
      .locator(".hero-image img")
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
      assert.equal(
        await desktop.getByRole("button", { name: "Submit enquiry" }).count(),
        1,
      );
    }
    await desktop.goto(base + "/quote");
    await desktop.getByLabel("Business division").selectOption("travel");
    await desktop.getByLabel("Departure city").fill("Cape Town");
    await desktop.getByLabel("Business division").selectOption("logistics");
    await desktop.getByLabel("Collection address").fill("Collection");
    assert.equal(await desktop.getByLabel("Departure city").count(), 0);
    assert.equal(await desktop.getByLabel("Cargo description").count(), 1);
    assert.deepEqual(errors, []);
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      deviceScaleFactor: 2,
      hasTouch: true,
    });
    await mobile.goto(base);
    await mobile.getByLabel("Open navigation").click();
    await mobile
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "About Us" })
      .click();
    await mobile
      .getByRole("heading", { name: "One company. Five connected divisions." })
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
