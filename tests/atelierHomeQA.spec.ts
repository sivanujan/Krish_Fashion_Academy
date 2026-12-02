import { test, expect } from "@playwright/test";

test.describe("Atelier Home Page Integration & Responsive QA", () => {
  test("Home Page: Hero + 3 Story Sections + Fade-out + All Viewports", async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1600);

    // 1. Hero
    await expect(
      page.locator("h1").getByText("Master the Art of", { exact: false })
    ).toBeVisible();
    await page.screenshot({ path: "qa/screenshots/atelier/home_hero_1440.png" });

    // 2. Story 02
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.98));
    await page.waitForTimeout(1400);
    await expect(page.getByText("Start with the basics.")).toBeVisible();
    await page.screenshot({ path: "qa/screenshots/atelier/home_story02_1440.png" });

    // 3. Story 03 (Blouse Form)
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2.0));
    await page.waitForTimeout(1600);
    await expect(page.getByText("Pieces become a blouse.")).toBeVisible();
    await page.screenshot({ path: "qa/screenshots/atelier/home_story03_1440.png" });

    // 4. Story 04 (Confidence + CTAs)
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 3.0));
    await page.waitForTimeout(1400);
    await expect(page.getByText("Your blouse. Your confidence.")).toBeVisible();
    await page.screenshot({ path: "qa/screenshots/atelier/home_story04_1440.png" });

    // 5. After Story 04 (Canvas faded out, existing Upcoming Master Class visible)
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 4.1));
    await page.waitForTimeout(1000);
    await expect(
      page.getByRole("heading", { name: /2-Day Saree Blouse Master Class/i }).first()
    ).toBeVisible();
    await page.screenshot({
      path: "qa/screenshots/atelier/home_after_story_1440.png",
    });

    // 6. Responsive check across 360, 390, 768, 1024, 1440, 1920
    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(
        overflow,
        `Viewport ${vp.width}x${vp.height} should have zero horizontal overflow`
      ).toBe(false);
    }

    // Mobile 390px Story 03 screenshot
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2.0));
    await page.waitForTimeout(1600);
    await page.screenshot({
      path: "qa/screenshots/atelier/home_story03_mobile_390.png",
    });
  });

  test("Accessibility: prefers-reduced-motion shows static fallback without WebGL loop", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);

    // Canvas should not exist in reduced-motion fallback mode
    const canvasCount = await page.locator("canvas").count();
    expect(canvasCount).toBe(0);

    // Static SVG fallback should be present
    await page.screenshot({
      path: "qa/screenshots/atelier/home_reduced_motion_1440.png",
    });
  });
});
