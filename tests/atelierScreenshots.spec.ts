import { test, expect } from "@playwright/test";

test.describe("Atelier 3D Dev Lab Screenshots (Steps 1-3)", () => {
  test("Capture Steps 1, 2, and 3 on /dev/atelier", async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("http://localhost:3006/dev/atelier", { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);

    // Step 1: Objects showcase
    await page.screenshot({ path: "qa/screenshots/atelier/step1_objects.png" });

    // Step 2: Blouse silhouette sampling
    await page.getByTestId("atelier-tab-silhouette").click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: "qa/screenshots/atelier/step2_silhouette.png" });

    // Step 3: Physics & Scroll Modes
    await page.getByTestId("atelier-tab-physics").click();
    await page.waitForTimeout(1400); // allow fly-in entrance to settle
    await page.screenshot({ path: "qa/screenshots/atelier/step3_hero.png" });

    // Scroll to Story 02 (Drop mode, p ~ 1.0)
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.95));
    await page.waitForTimeout(1400);
    await page.screenshot({ path: "qa/screenshots/atelier/step3_drop.png" });

    // Scroll to Story 03 (Blouse Form mode, p ~ 2.0)
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2.0));
    await page.waitForTimeout(1600);
    await page.screenshot({ path: "qa/screenshots/atelier/step3_form.png" });

    // Mobile 390px check in Form mode
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2.0));
    await page.waitForTimeout(1400);
    await page.screenshot({ path: "qa/screenshots/atelier/step3_mobile_form.png" });

    // Verify no horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });
});
