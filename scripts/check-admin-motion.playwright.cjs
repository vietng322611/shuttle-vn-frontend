// Run with Playwright MCP in a dedicated Admin browser context.
// Uses read-only interactions on Kindstep and real local API calls on ShuttleVN.
module.exports = async function checkAdminMotion(page, options = {}) {
  const baseURL = options.baseURL ?? "http://localhost:3000";
  const kindstepURL = "https://kindstep-six.vercel.app/dashboard";
  const desktop = { width: 1440, height: 900 };
  const standard = "cubic-bezier(0.4, 0, 0.2, 1)";
  const arrive = "cubic-bezier(0.22, 1, 0.36, 1)";
  const results = [];
  const rail = page.locator("#admin-sidebar");
  const trigger = page.getByRole("button", { name: "Tra cứu nhanh", exact: true });
  const lookup = page.locator("dialog:modal").filter({ has: page.locator("#quick-lookup-keyword") });
  const reference = await page.context().newPage();

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  async function run(name, test) {
    try {
      results.push({ name, status: "pass", ...await test() });
    } catch (error) {
      const [reason] = error.message.split("\n");
      const locator = error.message.match(/waiting for (?:locator|getByRole)[^\n]*/)?.[0];
      results.push({ name, status: "fail", reason, locator });
    }
  }

  function style(locator) {
    return locator.evaluate((element) => {
      const css = getComputedStyle(element);
      const matrix = new DOMMatrixReadOnly(css.transform === "none" ? undefined : css.transform);
      const { x, width } = element.getBoundingClientRect();
      return {
        x, width, scale: matrix.a, dx: matrix.e, dy: matrix.f, opacity: Number(css.opacity),
        property: css.transitionProperty, duration: css.transitionDuration, curve: css.transitionTimingFunction,
        animation: css.animationName, animationDuration: css.animationDuration,
      };
    });
  }

  async function go(route = "/dashboard", viewport = desktop) {
    await page.setViewportSize(viewport);
    const response = await page.goto(baseURL + route, { waitUntil: "domcontentloaded" });
    assert(response.ok(), `GET ${route} failed`);
    await trigger.waitFor();
  }

  async function goReference(viewport = desktop) {
    await reference.setViewportSize(viewport);
    const response = await reference.goto(kindstepURL, { waitUntil: "load" });
    assert(response.ok(), "Kindstep reference unavailable");
  }

  async function settle(locator) {
    await locator.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => {}))));
  }

  async function heldScale(target, control) {
    await control.hover();
    await target.mouse.down();
    try {
      await settle(control);
      return (await style(control)).scale;
    } finally {
      await target.mouse.move(3, 3);
      await target.mouse.up();
    }
  }

  page.setDefaultTimeout(10000);
  reference.setDefaultTimeout(10000);
  try {
    if (options.email && options.password) {
      await page.goto(baseURL + "/login");
      await page.locator("#email").fill(options.email);
      await page.locator("#password").fill(options.password);
      await page.getByRole("button", { name: "ĐĂNG NHẬP" }).click();
    } else {
      await page.goto(baseURL + "/dashboard");
    }
    await page.waitForURL("**/dashboard");

    await run("Rail desktop và pressed navigation đối chiếu Kindstep", async () => {
      await goReference();
      const kindRail = reference.locator("aside:visible").first();
      const kindNav = reference.getByRole("link", { name: "Intake", exact: true });
      const kindPress = await heldScale(reference, kindNav);
      await reference.getByRole("button", { name: "Collapse sidebar" }).click();
      await settle(kindRail);
      const model = await style(kindRail);
      await go();
      const nav = page.locator('#admin-navigation a[href="/schedule"]');
      assert((await style(nav)).duration === "0.15s", "Nav should use 150ms feedback");
      const appPress = await heldScale(page, nav);
      assert(Math.abs(appPress - 0.98) < 0.005 && Math.abs(appPress - kindPress) < 0.005, "Pressed navigation scale differs");
      const before = await style(rail);
      await page.getByRole("button", { name: "Thu gọn thanh bên" }).click();
      const middle = await style(rail);
      await nav.focus();
      await settle(rail);
      const after = await style(rail);
      assert(before.width === 270 && middle.width > 76 && after.width === model.width && model.width === 76, "Rail does not move through 270→76px");
      assert(after.property.startsWith("width") && after.duration.startsWith("0.3s") && after.curve.startsWith(arrive), "Rail must match the reference width timing");
      await page.waitForFunction(() => {
        const link = document.querySelector('#admin-navigation a[href="/schedule"]');
        const tooltip = document.querySelector('#admin-sidebar div[aria-hidden="true"][style*="left"]');
        return tooltip && Math.abs(tooltip.getBoundingClientRect().left - link.getBoundingClientRect().right) < 1;
      });
      await page.getByRole("button", { name: "Mở rộng thanh bên" }).click();
      await settle(rail);
      assert((await style(rail)).width === 270, "Rail did not expand back to 270px");
      return { reference: model.duration, shuttle: after.duration, scale: appPress };
    });

    await run("Search desktop và native dialog enter, backdrop, focus ngay", async () => {
      await goReference();
      await reference.getByRole("button", { name: /Search or press/ }).click();
      const kindPanel = reference.getByRole("dialog", { name: "Search" });
      const kind = await style(kindPanel);
      assert(kind.dy < 0 && kind.scale < 1 && kind.opacity < 1, "Kindstep search entrance did not expose an intermediate frame");
      await reference.keyboard.press("Escape");
      await go();
      await trigger.click();
      const panel = lookup.locator(":scope > div").first();
      const first = await style(panel);
      const backdrop = await lookup.evaluate((element) => {
        const css = getComputedStyle(element, "::backdrop");
        return { duration: css.animationDuration, background: css.backgroundColor, filter: css.backdropFilter };
      });
      assert(first.dy < 0 && first.scale < 1 && first.opacity < 1, "ShuttleVN search should enter from y−10 with a fade and scale");
      assert(first.animationDuration === "0.5s, 0.35s" && backdrop.duration === "0.26s", "Unexpected search/backdrop timing");
      assert((await style(lookup.locator("#quick-lookup-keyword"))).duration === "0s", "Search input focus should have no transition");
      assert(backdrop.filter === "blur(4px)" && backdrop.background !== "rgba(0, 0, 0, 0)", "Backdrop treatment was lost");
      assert(await page.evaluate(() => document.activeElement.id === "quick-lookup-keyword"), "Native dialog focus waited for motion");
      await page.keyboard.press("Escape");
      await lookup.waitFor({ state: "hidden" });
      assert(await trigger.evaluate((element) => element === document.activeElement), "Search trigger did not regain focus");
      await page.getByRole("button", { name: "Thu gọn thanh bên" }).click();
      await settle(rail);
      await trigger.click();
      assert((await style(panel)).animationDuration === first.animationDuration, "Collapsed rail changed native dialog motion");
      await page.keyboard.press("Escape");
      return { reference: { dy: kind.dy, scale: kind.scale }, shuttle: { dy: first.dy, scale: first.scale } };
    });

    await run("Popover tài khoản enter/exit và thứ tự focus", async () => {
      await goReference();
      await reference.getByRole("button", { name: /Sarah Johnson/ }).click();
      const kind = await style(reference.getByRole("menu"));
      assert(kind.dy > 0 && kind.scale < 1, "Kindstep account should enter upwards");
      await reference.keyboard.press("Escape");
      await go();
      const account = rail.locator('button[aria-label^="Tùy chọn tài khoản"]');
      const menu = page.locator("#admin-account-actions");
      await account.focus();
      await page.keyboard.press("Enter");
      const first = await style(menu);
      assert(first.dy > 0 && first.scale < 1 && first.duration.startsWith("0.35s"), "Account popover entrance differs");
      await settle(menu);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Escape");
      const closing = await menu.evaluate((element) => ({
        inert: getComputedStyle(element).interactivity,
        duration: getComputedStyle(element).transitionDuration,
        hidden: element.getAttribute("aria-hidden"),
      }));
      assert(closing.inert === "inert" && closing.hidden === "true" && closing.duration.startsWith("0.12s"), "Account exit did not isolate the visual layer");
      assert(await account.evaluate((element) => element === document.activeElement), "Account focus return waited for exit");
      await page.keyboard.press("Enter");
      assert((await style(menu)).opacity > 0.4, "Reopening the account popover reset a visible exit to a blank frame");
      await settle(menu);
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "hidden" });
    });

    for (const width of [768, 390]) {
      await run(`Drawer ${width}px slide, backdrop và focus phục hồi`, async () => {
        const viewport = { width, height: 844 };
        await goReference(viewport);
        await reference.getByRole("button", { name: "Open menu" }).click();
        const kindDrawer = reference.locator('aside[class*="absolute"]');
        const kind = await style(kindDrawer);
        assert(kind.x < 0, "Kindstep drawer should arrive from the left");
        await reference.mouse.click(width - 4, 160);
        await go("/dashboard", viewport);
        const menu = page.getByRole("button", { name: "Mở menu điều hướng" });
        await menu.click();
        const first = await style(rail);
        assert(first.x < 0 && first.duration === "0.46s", "Drawer did not slide in from the left");
        const backdrop = page.locator('[data-admin-motion="drawer-backdrop"]');
        assert((await style(backdrop)).duration === "0.26s", "Drawer backdrop must match the reference duration");
        await settle(rail);
        assert((await style(rail)).x === 0, "Drawer did not settle at the left edge");
        await page.keyboard.press("Escape");
        assert(await menu.evaluate((element) => element === document.activeElement), "Drawer focus return waited for exit");
        const closing = await style(rail);
        assert(closing.duration.startsWith("0.23s"), "Drawer exit timing was lost");
        assert(await page.evaluate(() => document.body.style.overflow !== "hidden"), "Drawer scroll lock waited for exit");
        await rail.waitFor({ state: "hidden" });
      });
    }

    await run("Shared buttons, card, bảng, input, select, tabs, dropdown lịch và pagination", async () => {
      await go();
      const card = page.locator('[data-admin-motion="card"]');
      await card.waitFor();
      const cardBounds = await card.boundingBox();
      await card.hover();
      await page.waitForFunction(() => {
        const card = document.querySelector('[data-admin-motion="card"]');
        return getComputedStyle(card, "::before").opacity === "1";
      });
      const hovered = await card.boundingBox();
      assert(hovered.width === cardBounds.width && hovered.y === cardBounds.y, "Interactive card hover moved the hit target");
      assert(await card.evaluate((element) => {
        const shade = getComputedStyle(element, "::before");
        return shade.opacity === "1" && shade.transitionDuration === "0.3s, 0.3s";
      }), "Interactive card has no 300ms hover feedback");
      await go("/all-bookings");
      const row = page.locator("main tbody tr").first();
      await row.waitFor();
      assert((await style(row)).duration === "0.15s" && (await style(row)).animation === "none", "Table rows need color feedback without replay");
      const input = page.locator('main input:not([type="hidden"])').first();
      await input.focus();
      const field = await style(input);
      assert(field.property.includes("border-color") && field.property.includes("box-shadow") && field.curve.includes(standard), "Input focus feedback timing differs");
      const select = await style(page.locator("main select").first());
      assert(select.property.includes("border-color") && select.duration.startsWith("0.15s"), "Select feedback timing differs");
      const paginate = page.getByRole("button", { name: "Sau", exact: true }).last();
      assert((await style(paginate)).duration === "0.2s", "Pagination should inherit shared button feedback");
      const action = page.locator('main button[data-ui-button]:not(:disabled)').first();
      await action.scrollIntoViewIfNeeded();
      const bounds = await action.boundingBox();
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height - 0.5);
      await settle(action);
      assert(await action.evaluate((element) => element.matches(":hover") && getComputedStyle(element).transform === "none"), "Hover must keep the button edge under the pointer");
      assert(Math.abs(await heldScale(page, action) - 0.96) < 0.005, "Shared action press should scale to 0.96");
      await go("/statistics");
      const tab = page.locator('[data-admin-motion="tab"]').last();
      assert((await style(tab)).duration === "0.15s", "Tab press should use 150ms");
      assert(Math.abs(await heldScale(page, tab) - 0.96) < 0.005, "Tab press should scale to 0.96");
      await page.locator("#stats-from-date").click();
      const calendar = page.getByRole("dialog", { name: "Chọn ngày" });
      assert((await style(calendar)).animationDuration === "0.35s", "Calendar popover timing differs");
      await page.mouse.click(4, 4);
      await calendar.waitFor({ state: "hidden" });
    });

    await run("Reduced motion và loading API thật", async () => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      try {
        await go();
        await page.getByRole("button", { name: "Thu gọn thanh bên" }).click();
        await page.getByRole("button", { name: "Mở rộng thanh bên" }).waitFor();
        await settle(rail);
        assert((await style(rail)).width === 76, "Reduced rail should reach the end state without movement");
        await trigger.click();
        const panel = await style(lookup.locator(":scope > div").first());
        assert(panel.animation === "none" && panel.dy === 0 && panel.opacity === 1, "Reduced dialog still moves or fades in");
        const endpoint = "**/api/quick-lookup?**";
        await page.route(endpoint, async (request) => {
          await new Promise((resolve) => setTimeout(resolve, 450));
          await request.continue();
        });
        try {
          const keyword = lookup.locator("#quick-lookup-keyword");
          await keyword.fill("phase3-no-match@example.invalid");
          const pending = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/quick-lookup");
          const submit = lookup.getByRole("button", { name: "Tra cứu", exact: true });
          const spin = submit.locator(".animate-spin");
          await submit.click();
          await spin.waitFor();
          assert(!await submit.isEnabled() && (await style(spin)).animation === "none", "Reduced motion must keep the loading feedback with a stationary indicator");
          assert((await pending).ok(), "Real Lookup request failed during reduced motion");
          await lookup.getByRole("button", { name: "Tra cứu lại" }).waitFor();
        } finally {
          await page.unroute(endpoint);
        }
        await page.keyboard.press("Escape");
        await go("/dashboard", { width: 390, height: 844 });
        await page.getByRole("button", { name: "Mở menu điều hướng" }).click();
        assert((await style(rail)).animation === "none" && (await style(rail)).x === 0, "Reduced motion must open drawer instantly");
        await page.keyboard.press("Escape");
        await rail.waitFor({ state: "hidden" });
      } finally {
        await page.emulateMedia({ reducedMotion: "no-preference" });
      }
    });

    await run("Tra cứu refetch dữ liệu thật giữ hàng và không phát lại motion", async () => {
      await go("/all-bookings");
      const code = page.locator("main").getByText(/^DS-[\w-]+$/).first();
      await code.waitFor();
      const keyword = (await code.innerText()).trim();
      await go();
      await trigger.click();
      await lookup.locator("#quick-lookup-keyword").fill(keyword);
      const panel = lookup.locator(":scope > div").first();
      const submit = lookup.getByRole("button", { name: "Tra cứu", exact: true });
      const row = lookup.locator("tbody tr").first();
      async function search() {
        const response = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/quick-lookup");
        await submit.click();
        assert((await response).ok(), "Live lookup request failed");
        await row.waitFor();
      }
      await search();
      await settle(panel);
      const initialRow = await row.elementHandle();
      await search();
      assert(await row.evaluate((element, initial) => element === initial, initialRow), "Refetch remounted the existing result row");
      assert(await row.evaluate((element) => !element.getAnimations().some((animation) => animation instanceof CSSAnimation)), "Refetch animated the result row");
      assert(await panel.evaluate((element) => !element.getAnimations().some((animation) => animation instanceof CSSAnimation)), "Refetch replayed the dialog entrance");
      await page.keyboard.press("Escape");
    });

    await run("Phạm vi 11 route Admin và cách ly Customer/Auth", async () => {
      const routes = ["/dashboard", "/statistics", "/schedule", "/booking-requests", "/payments", "/manage-courts", "/employees", "/all-bookings", "/audits", "/customers"];
      for (const route of routes) {
        await go(route);
        assert((await style(trigger)).duration === "0.2s", `Motion scope missing on ${route}`);
        assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), `Page overflows horizontally on ${route}`);
      }
      await page.getByRole("button", { name: "Chi tiết", exact: true }).first().click();
      await page.waitForURL("**/customers/*");
      assert((await style(trigger)).duration === "0.2s", "Motion scope missing on customer detail in Admin");

      const anonymous = await page.context().browser().newContext();
      try {
        const external = await anonymous.newPage();
        await external.goto(baseURL + "/login");
        const auth = await style(external.locator("form button[type=submit]"));
        assert(auth.property === "all" && auth.duration === "0.15s", "Admin motion leaked into Auth");
        await external.goto(baseURL + "/courts");
        assert(await external.locator(".admin-shell").count() === 0, "Admin motion leaked into Customer");
      } finally {
        await anonymous.close();
      }
      return { routes: routes.length + 1 };
    });
    return results;
  } finally {
    await reference.close();
  }
};
