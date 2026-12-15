import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
const base = "http://127.0.0.1:4531";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const server = spawn(
  "zfb",
  ["preview", "--host", "127.0.0.1", "--port", "4531"],
  { stdio: "inherit" },
);
const paper = "rgb(225, 242, 236)",
  ink = "rgb(16, 75, 64)",
  sea = "rgb(20, 103, 87)",
  sun = "rgb(255, 199, 99)",
  night = "rgb(23, 39, 49)";
const shots = ".zfb-shots";
const lessonNames = [
  ...readFileSync("components/lessons.ts", "utf8").matchAll(
    /\n\s+"([A-Z][A-Za-z]+)",/g,
  ),
].map((match) => match[1]);
mkdirSync(shots, { recursive: true });
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("preview exited");
    if (await fetch(base).catch(() => false)) break;
    await sleep(100);
  }
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4000);
  const css = (sel, key) =>
    page.locator(sel).evaluate((el, k) => getComputedStyle(el)[k], key);
  const child = (n) => "#demo > div > :nth-child(" + n + ")";
  for (const width of [390, 639, 640, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto(base);
    assert.equal(await page.locator("nav a").count(), lessonNames.length);
    for (let i = 0; i <= lessonNames.length; i++) {
      const id = String(i).padStart(2, "0");
      if (i) {
        await page
          .locator(i === 1 ? "nav a" : "footer:last-child a:last-child")
          .first()
          .click();
        await page.waitForURL(base + "/" + id + "/");
        await page.waitForLoadState();
        assert(
          (await page.locator("pre code").nth(2).innerText()).includes("{"),
        );
      }
      console.log(width, id);
      assert(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll("#demo *")].every(
              (el) => el.getBoundingClientRect().right <= innerWidth + 1,
            ),
        ),
      );
      await page.screenshot({
        path: shots + "/" + width + "-" + id + ".png",
        fullPage: true,
      });
      switch (i) {
        case 1: {
          const box = await page
            .locator("section div")
            .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
          assert.equal(box[0].y === box[1].y, width >= 640);
          assert.equal(
            width >= 640
              ? box[1].left - box[0].right
              : box[1].top - box[0].bottom,
            12,
          );
          assert.equal(await css("section", "gap"), "12px");
          assert.equal(await css("html", "fontSize"), "16px");
          assert.equal(
            await css("section div:first-child", "backgroundColor"),
            paper,
          );
          assert.equal(
            await page
              .locator("html")
              .evaluate((el) =>
                getComputedStyle(el)
                  .getPropertyValue("--zw-color-paper")
                  .trim(),
              ),
            "#e1f2ec",
          );
          for (const w of [390, 639, 640]) {
            await page.locator('[data-width="' + w + '"]').click();
            await page.waitForFunction(
              (w) =>
                document
                  .querySelector("output")
                  .textContent.startsWith(w + "px") &&
                document
                  .querySelector("iframe")
                  ?.contentDocument.querySelector("section"),
              w,
            );
            const actual = await page
              .frameLocator("iframe")
              .locator("section")
              .evaluate((el) => [
                innerWidth,
                getComputedStyle(el).gridTemplateColumns.split(" ").length,
              ]);
            assert.deepEqual(actual, [w, w === 640 ? 2 : 1]);
          }
          await page.locator('[data-width="全幅"]').click();
          assert.equal(await page.locator("iframe").count(), 0);
          break;
        }
        case 2:
          assert.equal(await css(child(1), "backgroundColor"), paper);
          assert.equal(await css(child(2), "color"), ink);
          assert.equal(await css(child(3), "borderTopColor"), sea);
          assert.equal(await css(child(3), "borderTopWidth"), "2px");
          break;
        case 3:
          assert.deepEqual(
            await Promise.all([1, 2, 3].map((n) => css(child(n), "padding"))),
            ["8px", "24px", "8px 16px"],
          );
          break;
        case 4:
          assert.deepEqual(
            await Promise.all(
              ["fontSize", "fontWeight", "lineHeight"].map((k) =>
                css(child(2), k),
              ),
            ),
            ["24px", "700", "30px"],
          );
          assert.equal(await css(child(1), "textTransform"), "uppercase");
          if (width === 390)
            assert((await page.locator(child(3)).boundingBox()).height > 60);
          break;
        case 5:
          assert.equal(await css(child(1), "justifyContent"), "space-between");
          assert.equal(await css(child(2), "flexDirection"), "column");
          assert.equal(await css(child(3), "flexWrap"), "wrap");
          if (width === 390)
            assert(
              await page
                .locator(child(3))
                .evaluate(
                  (el) =>
                    el.firstElementChild.offsetTop <
                    el.lastElementChild.offsetTop,
                ),
            );
          break;
        case 6:
          assert.equal(await css(child(1), "borderRadius"), "8px");
          assert.equal(await css(child(2), "padding"), "16px");
          break;
        case 7: {
          await page.locator(child(1)).hover();
          assert.equal(await css(child(1), "backgroundColor"), sea);
          await page.mouse.move(0, 0);
          await page.locator("header a").focus();
          await page.keyboard.press("Tab");
          assert.equal(
            await css("button:focus-visible", "backgroundColor"),
            sun,
          );
          assert.equal(await css("button:focus-visible", "color"), ink);
          assert(await page.locator(child(2)).isDisabled());
          assert.equal(await css(child(2), "opacity"), "0.5");
          await page.keyboard.press("Tab");
          assert(
            !(await page
              .locator(child(2))
              .evaluate((el) => el === document.activeElement)),
          );
          break;
        }
        case 8:
          assert.equal(await css("#sample div", "backgroundColor"), paper);
          await page.click("#theme");
          assert.equal(await css("#sample div", "backgroundColor"), night);
          assert.equal(
            await css("[data-theme=light] div", "backgroundColor"),
            paper,
          );
          await page.click("#theme");
          assert.equal(await css("#sample div", "backgroundColor"), paper);
          break;
        case 9:
          for (const sel of ["article", "span"]) {
            assert.equal(await css("#demo " + sel, "backgroundColor"), paper);
            assert.deepEqual(
              await page
                .frameLocator("#alternate")
                .locator(sel)
                .evaluate((el) => [
                  getComputedStyle(el).backgroundColor,
                  getComputedStyle(el).borderRadius,
                ]),
              ["rgb(255, 235, 207)", "24px"],
            );
          }
          break;
        case 10:
          assert.equal(await css(child(4), "backgroundColor"), sun);
          assert.equal(await css(child(3), "backgroundColor"), ink);
          assert.match(await page.innerText("#error"), /ZW006/);
          break;
        case 11: {
          const cssText = await page.locator("pre code").nth(2).innerText();
          assert.match(cssText, /@layer/);
          assert.match(cssText, /-webkit-line-clamp: 3/);
          assert.match(cssText, /-webkit-line-clamp: unset/);
          if (width === 390 || width === 1440) {
            await page.locator("header a").focus();
            await page.keyboard.press("Tab");
            assert.equal(
              await page.evaluate(
                () => document.activeElement?.getAttribute("data-width"),
              ),
              "390",
            );
            assert.notEqual(
              await css("#widths button:focus-visible", "outlineStyle"),
              "none",
            );
            await page.screenshot({
              path: shots + "/11-key-" + width + ".png",
              fullPage: true,
            });
            await page.locator("#theme").click();
            assert.equal(await css("#demo article", "backgroundColor"), night);
            assert.equal(
              await css("#demo article", "color"),
              "rgb(255, 255, 255)",
            );
            await page.screenshot({
              path: shots + "/11-dark-" + width + ".png",
              fullPage: true,
            });
            await page.locator("#theme").click();
            assert.equal(await css("#demo article", "backgroundColor"), paper);
          }
          const clampAt = async (w) => {
            await page.locator('[data-width="' + w + '"]').click();
            await page.waitForFunction(
              (w) =>
                document.querySelector("iframe")?.contentDocument
                  ?.querySelector("[data-clamp]") &&
                document.querySelector("iframe").contentDocument.defaultView
                  .innerWidth === w,
              w,
            );
            return page
              .frameLocator("iframe")
              .locator("[data-clamp]")
              .evaluate((el) => getComputedStyle(el).webkitLineClamp);
          };
          assert.equal(await clampAt(639), "3");
          if (width === 1440)
            await page.screenshot({
              path: shots + "/11-width-639.png",
              fullPage: true,
            });
          assert.equal(await clampAt(640), "none");
          if (width === 1440)
            await page.screenshot({
              path: shots + "/11-width-640.png",
              fullPage: true,
            });
          break;
        }
        case 12: {
          const cssText = await page.locator("pre code").nth(2).innerText();
          assert.match(cssText, /@property --zw-ring-width/);
          assert.match(cssText, /@property --zw-elevation/);
          assert.match(cssText, /--zw-ring-offset-width: 2px/);
          assert.match(cssText, /--zw-elevation: var\(--zw-shadow-card\)/);
          const button = page.locator("#demo button");
          const shadow = await css("#demo button", "boxShadow");
          assert.match(shadow, /5px 10px/);
          assert.match(shadow, /225, 242, 236/);
          assert.doesNotMatch(shadow, /255, 199, 99/);
          assert.equal(
            await button.evaluate((el) =>
              getComputedStyle(el).getPropertyValue("--zw-ring-offset-width").trim(),
            ),
            "2px",
          );
          await page.locator("header a").focus();
          await page.keyboard.press("Tab");
          const focused = await css("button:focus-visible", "boxShadow");
          assert.match(focused, /5px 10px/);
          assert.match(focused, /225, 242, 236/);
          assert.match(focused, /255, 199, 99/);
          assert.equal(
            await page.locator("button:focus-visible").evaluate((el) =>
              getComputedStyle(el).getPropertyValue("--zw-ring-width").trim(),
            ),
            "2px",
          );
          if (width === 390 || width === 1440) {
            await page.screenshot({
              path: shots + "/12-focus-" + width + ".png",
              fullPage: true,
            });
            await page.locator("#theme").click();
            assert.equal(await css("#demo button", "backgroundColor"), night);
            await page.locator("#theme").focus();
            await page.keyboard.press("Shift+Tab");
            const darkShadow = await css("button:focus-visible", "boxShadow");
            assert.match(darkShadow, /5px 10px/);
            assert.match(darkShadow, /23, 39, 49/);
            assert.match(darkShadow, /255, 199, 99/);
            await page.screenshot({
              path: shots + "/12-dark-focus-" + width + ".png",
              fullPage: true,
            });
            await page.locator("#theme").click();
            assert.equal(await css("#demo button", "backgroundColor"), ink);
          }
          break;
        }
        case 13: {
          const cssText = await page.locator("pre code").nth(2).innerText();
          assert.match(cssText, /@layer/);
          assert.match(cssText, /max-width: 640px/);
          assert.match(cssText, /container-type: inline-size/);
          assert.match(cssText, /container-name: card/);
          assert.match(cssText, /width: 50cqi/);
          if (width === 390 || width === 1440) {
            await page.locator("header a").focus();
            await page.keyboard.press("Tab");
            assert.equal(
              await page.evaluate(
                () => document.activeElement?.getAttribute("data-width"),
              ),
              "320",
            );
            await page.screenshot({
              path: shots + "/13-key-" + width + ".png",
              fullPage: true,
            });
          }
          for (const parent of [320, 720]) {
            await page.locator('[data-width="' + parent + '"]').click();
            await page.waitForFunction(
              (parent) =>
                document.querySelector("#stage")?.style.width === parent + "px",
              parent,
            );
            const measured = await page.evaluate(() => {
              const stage = document.querySelector("#stage");
              const root = document.documentElement;
              const sample = document.querySelector("#viewport");
              return {
                container: stage.querySelector("[data-limit]").offsetWidth,
                named: stage.querySelector("[data-named]").offsetWidth,
                pageScrollWidth: root.scrollWidth,
                pageClientWidth: root.clientWidth,
                sampleScrollWidth: sample.scrollWidth,
                sampleClientWidth: sample.clientWidth,
              };
            });
            assert.equal(
              measured.container,
              width >= 640 ? Math.min(parent, 640) : parent,
            );
            assert.equal(measured.named, parent / 2);
            assert.ok(measured.pageScrollWidth <= measured.pageClientWidth);
            if (parent === 720 && width === 390) {
              assert.ok(measured.sampleScrollWidth > measured.sampleClientWidth);
              console.log("lesson13-390 " + JSON.stringify(measured));
            }
            if ((width === 390 || width === 1440) && parent === 720) {
              await page.screenshot({
                path: shots + "/13-parent-720-at-" + width + ".png",
                fullPage: true,
              });
              await page.locator("#theme").click();
              assert.equal(
                await css("#stage [data-limit]", "backgroundColor"),
                night,
              );
              assert.equal(
                await css("#stage [data-named]", "backgroundColor"),
                "rgb(255, 255, 255)",
              );
              await page.screenshot({
                path: shots + "/13-dark-" + width + ".png",
                fullPage: true,
              });
              await page.locator("#theme").click();
              assert.equal(
                await css("#stage [data-limit]", "backgroundColor"),
                paper,
              );
            }
            if ((width === 639 || width === 640) && parent === 720) {
              await page.screenshot({
                path: shots + "/13-boundary-" + width + ".png",
                fullPage: true,
              });
            }
          }
          break;
        }
      }
    }
    await page.locator("footer:last-child a:last-child").click();
    await page.waitForURL(base + "/");
  }
  const touch = await browser.newContext({
    hasTouch: true,
    viewport: { width: 390, height: 960 },
  });
  const touchPage = await touch.newPage();
  await touchPage.goto(base + "/13/");
  await touchPage.locator('[data-width="720"]').tap();
  await touchPage.waitForFunction(
    () => document.querySelector("#stage")?.style.width === "720px",
  );
  const before = await touchPage.evaluate(() => {
    const root = document.documentElement;
    const sample = document.querySelector("#viewport");
    return {
      pageScrollWidth: root.scrollWidth,
      pageClientWidth: root.clientWidth,
      sampleScrollWidth: sample.scrollWidth,
      sampleClientWidth: sample.clientWidth,
      sampleScrollLeft: sample.scrollLeft,
    };
  });
  console.log("lesson13-touch-before " + JSON.stringify(before));
  assert.ok(before.pageScrollWidth <= before.pageClientWidth);
  assert.ok(before.sampleScrollWidth > before.sampleClientWidth);
  const box = await touchPage.locator("#viewport").boundingBox();
  const session = await touchPage.context().newCDPSession(touchPage);
  const y = Math.round(box.y + Math.min(48, box.height / 2));
  const x0 = Math.round(box.x + box.width - 24);
  const x1 = Math.round(box.x + 16);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: x0, y, id: 1 }],
  });
  for (let step = 1; step <= 8; step++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: Math.round(x0 + ((x1 - x0) * step) / 8), y, id: 1 }],
    });
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  const after = await touchPage.evaluate(() => {
    const root = document.documentElement;
    const sample = document.querySelector("#viewport");
    return {
      pageScrollWidth: root.scrollWidth,
      pageClientWidth: root.clientWidth,
      sampleScrollLeft: sample.scrollLeft,
    };
  });
  console.log("lesson13-touch-after " + JSON.stringify(after));
  assert.ok(after.sampleScrollLeft > before.sampleScrollLeft);
  assert.ok(after.pageScrollWidth <= after.pageClientWidth);
  await touchPage.screenshot({
    path: shots + "/13-touch-scroll-390.png",
    fullPage: true,
  });
  await touch.close();
  assert.deepEqual(errors, []);
  console.log(
    4 * (lessonNames.length + 1) +
      " pages verified on Chromium " +
      browser.version(),
  );
} finally {
  server.kill();
  await browser.close();
}
