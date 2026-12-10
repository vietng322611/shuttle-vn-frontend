// Run checkAdminShell(page, options) in Playwright MCP with a dedicated Admin test session.
// An authenticated page may be supplied instead of email/password. Logout runs last.
module.exports = async function checkAdminShell(page, options = {}) {
  const baseURL = options.baseURL ?? "http://localhost:3000";
  const desktop = { width: 1440, height: 900 };
  const mobile = { width: 390, height: 844 };
  const results = [];
  const trigger = page.getByRole("button", { name: "Tra cứu nhanh", exact: true });
  const lookup = page.getByRole("dialog", { name: "Tra cứu nhanh đơn đặt sân" });
  const detail = page.getByRole("dialog", { name: "Chi tiết đặt sân" });
  const keyword = lookup.locator("#quick-lookup-keyword");
  const submit = lookup.getByRole("button", { name: "Tra cứu", exact: true });
  const close = lookup.getByRole("button", { name: "Đóng", exact: true });
  const rows = lookup.getByRole("button", { name: /^Xem chi tiết đơn/ });
  const drawerTrigger = page.getByRole("button", { name: "Mở menu điều hướng" });
  const drawerClose = page.getByRole("button", { name: "Đóng menu điều hướng" });
  const sidebar = page.locator("#admin-sidebar");
  const navigation = page.locator("#admin-navigation");
  const account = sidebar.locator('button[aria-label^="Tùy chọn tài khoản"]');
  const tooltip = sidebar.locator('div[aria-hidden="true"]').filter({ hasText: /.+/ });
  const schedule = navigation.locator('a[href="/schedule"]');
  const routes = [
    ["/dashboard", "Bảng điều khiển"],
    ["/schedule", "Lịch sân"],
    ["/booking-requests", "Yêu cầu đặt sân"],
    ["/payments", "Thanh toán"],
    ["/statistics", "Báo cáo & Thống kê"],
  ];

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  async function run(name, test) {
    try {
      const evidence = await test();
      results.push({ name, status: "pass", ...evidence });
    } catch (error) {
      results.push({ name, status: "fail", reason: error.message.split("\n")[0] });
    }
  }

  async function go(route, viewport = desktop) {
    await page.setViewportSize(viewport);
    const response = await page.goto(new URL(route, baseURL).href, { waitUntil: "domcontentloaded" });
    assert(response?.ok(), `GET ${route} must succeed`);
    await trigger.waitFor();
  }

  async function focused(locator, message) {
    await locator.evaluate((element) => new Promise((resolve) => requestAnimationFrame(() => {
      resolve(element === document.activeElement);
    }))).then((matches) => assert(matches, message));
  }

  async function collapsed() {
    await page.getByRole("button", { name: "Thu gọn thanh bên" }).click();
    await page.getByRole("button", { name: "Mở rộng thanh bên" }).waitFor();
  }

  async function openLookup() {
    await trigger.click();
    await lookup.waitFor();
    await focused(keyword, "Opening lookup must focus the keyword input");
  }

  async function apiAction(path, action) {
    const pending = page.waitForResponse((response) => path.test(new URL(response.url()).pathname));
    await action();
    return (await pending).status();
  }

  async function search(value) {
    await keyword.fill(value);
    const status = await apiAction(/^\/api\/quick-lookup$/, () => submit.click());
    assert(status === 200, `Real quick-lookup API returned ${status}`);
  }

  async function focusCycle(dialog) {
    const controls = await dialog.locator("button:visible:enabled, input:visible:enabled, a[href]:visible").elementHandles();
    assert(controls.length > 1, "Expected multiple enabled dialog controls");
    for (const [key, ordered] of [["Tab", controls], ["Shift+Tab", controls.toReversed()]]) {
      await ordered[0].focus();
      for (const target of [...ordered.slice(1), ordered[0]]) {
        await page.keyboard.press(key);
        // Chromium may make scroll containers with no focusable children keyboard scrollable.
        const scrollRegion = await dialog.evaluate((element) => {
          const active = document.activeElement;
          return element.contains(active) && active.tagName === "DIV" &&
            (active.scrollHeight > active.clientHeight || active.scrollWidth > active.clientWidth);
        });
        if (scrollRegion) await page.keyboard.press(key);
        assert(await target.evaluate((element) => document.activeElement === element), `${key} left the expected dialog focus order`);
      }
    }
    return controls.length;
  }

  page.setDefaultTimeout(10000);
  if (options.email && options.password) {
    await page.goto(new URL("/login", baseURL).href);
    await page.locator("#email").fill(options.email);
    await page.locator("#password").fill(options.password);
    const status = await apiAction(/^\/api\/auth\/login$/, () => page.getByRole("button", { name: "ĐĂNG NHẬP" }).click());
    assert(status === 200, `Admin login returned ${status}`);
  } else {
    await page.goto(new URL("/dashboard", baseURL).href);
  }
  await page.waitForURL("**/dashboard");
  await navigation.locator('a[href="/audits"]').waitFor();

  let lookupValue = options.lookupKeyword;
  if (!lookupValue) {
    await go("/all-bookings");
    const code = page.locator("main").getByText(/^DS-[\w-]+$/).first();
    await code.waitFor();
    lookupValue = (await code.innerText()).trim();
  }

  await run("P3 · trạng thái nhấn và tooltip avatar", async () => {
    await go("/dashboard");
    await page.emulateMedia({ reducedMotion: "reduce" });
    try {
      for (const [name, control] of [["navigation", schedule], ["lookup", trigger]]) {
        await control.hover();
        const hover = await control.evaluate((element) => getComputedStyle(element).backgroundColor);
        await page.mouse.down();
        try {
          const pressed = await control.evaluate(async (element) => {
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            return {
              color: getComputedStyle(element).backgroundColor,
              token: getComputedStyle(element).getPropertyValue("--color-brand-subtle").trim(),
            };
          });
          assert(hover !== pressed.color && pressed.color === "rgb(232, 246, 239)" && pressed.token.toLowerCase() === "#e8f6ef", `${name} pressed state must apply the approved token (hover ${hover}, pressed ${pressed.color})`);
        } finally {
          await page.mouse.move(0, 0);
          await page.mouse.up();
        }
      }
      await collapsed();
      await account.hover();
      await tooltip.filter({ hasText: "Tùy chọn tài khoản" }).waitFor();
      await page.mouse.move(0, 0);
      await account.focus();
      await tooltip.filter({ hasText: "Tùy chọn tài khoản" }).waitFor();
      await page.keyboard.press("Escape");
      await tooltip.filter({ hasText: "Tùy chọn tài khoản" }).waitFor({ state: "hidden" });
      await focused(account, "Dismissing the avatar tooltip must keep focus on the avatar");
    } finally {
      await page.emulateMedia({ reducedMotion: null });
    }
  });

  for (const [mode, viewport] of [["desktop expanded", desktop], ["desktop collapsed", desktop], ["mobile", mobile]]) {
    async function setup() {
      await go("/dashboard", viewport);
      if (mode === "desktop collapsed") await collapsed();
    }

    await run(`P1 · ${mode} · focus, Tab hai chiều, Escape và các cơ chế đóng`, async () => {
      await setup();
      await openLookup();
      const controlCount = await focusCycle(lookup);
      const shellFocusBlocked = await page.evaluate(() => {
        const trigger = document.querySelector("header button[aria-keyshortcuts]");
        const sidebarLink = document.querySelector('#admin-navigation a[href="/schedule"]');
        trigger.focus();
        sidebarLink.focus();
        return !!document.activeElement.closest("dialog");
      });
      assert(shellFocusBlocked, "Header and sidebar must be inert");
      await page.keyboard.press("Escape");
      await lookup.waitFor({ state: "hidden" });
      await focused(trigger, "Escape must return focus to the lookup button");

      const opener = viewport === mobile ? drawerTrigger : schedule;
      for (const [shortcut, closeMethod] of [["Control+K", "button"], ["Meta+K", "backdrop"]]) {
        await opener.focus();
        await page.keyboard.press(shortcut);
        await lookup.waitFor();
        await focused(keyword, `${shortcut} must focus the keyword input`);
        if (closeMethod === "button") await close.click();
        else await page.mouse.click(2, 2);
        await lookup.waitFor({ state: "hidden" });
        await focused(opener, `${closeMethod} must return focus to the shortcut opener`);
      }
      if (viewport === mobile) {
        await drawerTrigger.focus();
        await page.keyboard.press("Control+K");
        await focused(keyword, "Mobile shortcut must focus the input before resize");
        await page.setViewportSize(desktop);
        await page.keyboard.press("Escape");
        await lookup.waitFor({ state: "hidden" });
        await focused(trigger, "Hidden shortcut opener should fall back to the lookup button");
      }
      return { controlCount };
    });

    await run(`P1 · ${mode} · kết quả động, detail lồng và giữ phân trang`, async () => {
      await setup();
      const originalOverflow = await page.evaluate(() => document.body.style.overflow);
      await openLookup();
      await search(lookupValue);
      await rows.first().waitFor();
      const lastPageButton = lookup.getByRole("button", { name: "Sau", exact: true });
      const canPaginate = await lastPageButton.isEnabled();
      if (canPaginate) {
        assert(await apiAction(/^\/api\/quick-lookup$/, () => lastPageButton.click()) === 200, "Real pagination request failed");
        await rows.first().waitFor();
      }
      const pagination = lastPageButton.locator("..");
      const pageLabel = await pagination.innerText();
      const booking = rows.first();
      const resultLabels = await rows.evaluateAll((elements) => elements.map((element) => element.getAttribute("aria-label")));
      await focusCycle(lookup);
      await booking.focus();
      const status = await apiAction(/^\/api\/booking-requests\/[^/]+$/, () => page.keyboard.press("Enter"));
      assert(status === 200, `Real booking detail API returned ${status}`);
      await detail.waitFor();
      assert(await detail.evaluate((element) => element.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))), "Nested detail must be above lookup and shell");
      const closeDetail = detail.getByRole("button", { name: "Đóng", exact: true }).first();
      await focused(closeDetail, "Nested detail must focus its first control");
      await focusCycle(detail);
      await page.keyboard.press("Escape");
      await detail.waitFor({ state: "hidden" });
      await lookup.waitFor();
      await focused(booking, "Closing detail must restore the result button");
      assert(await keyword.inputValue() === lookupValue, "Lookup keyword was reset by detail");
      assert(await rows.evaluateAll((elements, labels) => (
        JSON.stringify(elements.map((element) => element.getAttribute("aria-label"))) === JSON.stringify(labels)
      ), resultLabels), "Lookup results changed on detail close");
      assert(await pagination.innerText() === pageLabel, "Lookup pagination changed on detail close");
      assert(await page.evaluate(() => document.body.style.overflow) === "hidden", "Nested close released the lookup scroll lock");

      for (const closeMethod of ["button", "backdrop"]) {
        await booking.click();
        await detail.waitFor();
        if (closeMethod === "button") await closeDetail.click();
        else await page.mouse.click(2, 2);
        await detail.waitFor({ state: "hidden" });
        await lookup.waitFor();
        await focused(booking, `Nested ${closeMethod} must return focus to the booking button`);
      }

      await search("phase21-no-match@example.invalid");
      const reset = lookup.getByRole("button", { name: "Tra cứu lại" });
      await reset.waitFor();
      await reset.click();
      await focused(keyword, "Removing the focused reset button should restore the input");
      assert(await rows.count() === 0, "Old results remained in a reset lookup");
      await focusCycle(lookup);
      await page.keyboard.press("Escape");
      await lookup.waitFor({ state: "hidden" });
      await focused(trigger, "Closing lookup must restore the shell trigger");
      assert(await page.evaluate(() => document.body.style.overflow) === originalOverflow, "Scroll lock leaked after closing lookup");
      return { resultCount: resultLabels.length, canPaginate };
    });

    await run(`P1 · ${mode} · đổi route khi hai lớp đang mở`, async () => {
      await setup();
      if (viewport === mobile) {
        await drawerTrigger.click();
        await drawerClose.waitFor();
        await page.keyboard.press("Control+K");
        await drawerClose.waitFor({ state: "hidden" });
        await focused(keyword, "Opening lookup from the drawer must hand off focus");
      } else await openLookup();
      await search(lookupValue);
      await rows.first().click();
      await detail.waitFor();
      // Next App Router applies native history changes to usePathname. The inert background stays untouched by the user.
      await page.evaluate(() => history.pushState(null, "", "/schedule"));
      await page.waitForURL("**/schedule");
      await detail.waitFor({ state: "hidden" });
      await lookup.waitFor({ state: "hidden" });
      await focused(trigger, "Route change with both dialogs open must restore shell focus");
      assert(await page.evaluate(() => document.body.style.overflow) !== "hidden", "Route change must release the scroll lock");
    });
  }

  await run("Phase 2 · 01 · 10 link Admin và shell trên 5 route", async () => {
    for (const viewport of [desktop, mobile]) {
      for (const [route, title] of routes) {
        await go(route, viewport);
        assert(await navigation.locator("a").count() === 10, "Admin must have ten navigation links");
        assert(await navigation.locator('a[aria-current="page"]').getAttribute("href") === route, "Wrong active navigation link");
        assert((await page.locator("header").innerText()).includes(title), "Wrong header page label");
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Admin shell overflows horizontally");
      }
    }
  });

  await run("Phase 2 · 02 · rail 270/76 px và active route sau khi điều hướng", async () => {
    await go("/dashboard");
    assert(Math.round((await sidebar.boundingBox()).width) === 270, "Expanded rail must be 270px");
    await collapsed();
    await sidebar.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    assert(Math.round((await sidebar.boundingBox()).width) === 76, "Collapsed rail must be 76px");
    await schedule.click();
    await page.waitForURL("**/schedule");
    assert(await schedule.getAttribute("aria-current") === "page", "Clicked route was not marked active");
  });

  await run("Phase 2 · 03 · tooltip điều hướng khi hover và focus", async () => {
    await go("/dashboard");
    await collapsed();
    await schedule.hover();
    await tooltip.filter({ hasText: "Lịch sân" }).waitFor();
    await page.mouse.move(0, 0);
    await schedule.focus();
    await tooltip.filter({ hasText: "Lịch sân" }).waitFor();
    await page.keyboard.press("Escape");
    await tooltip.filter({ hasText: "Lịch sân" }).waitFor({ state: "hidden" });
  });

  await run("Phase 2 · 04 · skip link và chỉ báo focus", async () => {
    await go("/dashboard");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Bỏ qua điều hướng" });
    await focused(skip, "The skip link must be the first keyboard stop");
    await page.keyboard.press("Enter");
    await focused(page.locator("#admin-main"), "Skip link must focus main");
    await schedule.focus();
    assert(await schedule.evaluate((element) => getComputedStyle(element).outlineStyle) === "solid", "A keyboard focused nav link must have an outline");
  });

  await run("Phase 2 · 05 · popover tài khoản", async () => {
    await go("/dashboard");
    await account.focus();
    await page.keyboard.press("Enter");
    const profile = page.getByRole("link", { name: "Hồ sơ cá nhân" });
    await profile.waitFor();
    await page.keyboard.press("Tab");
    await focused(profile, "Account popover has the wrong first keyboard stop");
    await page.keyboard.press("Escape");
    await profile.waitFor({ state: "hidden" });
    await focused(account, "Account popover must restore focus on Escape");
    await account.click();
    await page.locator("header").click({ position: { x: 10, y: 10 } });
    await profile.waitFor({ state: "hidden" });
  });

  await run("Phase 2 · 06 · drawer mobile trap, Escape và focus return", async () => {
    await go("/dashboard", mobile);
    await drawerTrigger.click();
    await focused(drawerClose, "Drawer did not focus its close control");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await focused(account, "Drawer did not wrap backward");
    await page.keyboard.press("Tab");
    await focused(sidebar.locator('a[href="/dashboard"]').first(), "Drawer did not wrap forward");
    await account.click();
    await page.keyboard.press("Escape");
    assert(await drawerClose.isVisible(), "Escape closed the drawer instead of the account popover");
    await page.keyboard.press("Escape");
    await drawerClose.waitFor({ state: "hidden" });
    await focused(drawerTrigger, "Drawer did not restore focus");
  });

  await run("Phase 2 · 07 · khóa cuộn drawer và breakpoint 1023/1024", async () => {
    await go("/dashboard", { width: 1023, height: 800 });
    await drawerTrigger.click();
    await drawerClose.waitFor();
    assert(await page.evaluate(() => document.body.style.overflow) === "hidden", "Drawer failed to lock scrolling");
    await page.setViewportSize({ width: 1024, height: 800 });
    await sidebar.waitFor();
    await focused(page.locator("#admin-main"), "Breakpoint transition must focus main");
    assert(await page.evaluate(() => document.body.style.overflow) !== "hidden", "Drawer scroll lock leaked across breakpoint");
  });

  await run("Phase 2 · 08 · reduced motion", async () => {
    await go("/dashboard");
    await page.emulateMedia({ reducedMotion: "reduce" });
    try {
      await collapsed();
      const duration = await sidebar.evaluate((element) => getComputedStyle(element).transitionDuration);
      assert(duration.split(",").every((value) => parseFloat(value) <= 0.01), "Rail still animates with reduced motion");
    } finally {
      await page.emulateMedia({ reducedMotion: null });
    }
  });

  await run("Phase 2 · 09 · mục tiêu chạm 44 px", async () => {
    await go("/dashboard", mobile);
    for (const locator of [drawerTrigger, trigger]) {
      const box = await locator.boundingBox();
      assert(box.width >= 44 && box.height >= 44, "Header touch target is smaller than 44×44px");
    }
    await drawerTrigger.click();
    for (const locator of [drawerClose, schedule]) {
      const box = await locator.boundingBox();
      assert(box.width >= 44 && box.height >= 44, "Drawer touch target is smaller than 44×44px");
    }
  });

  await run("Phase 2 · 10 · shortcut và API Tra cứu thật", async () => {
    await go("/dashboard");
    await page.keyboard.press("Control+K");
    await focused(keyword, "Ctrl+K must focus the keyword input");
    await search(lookupValue);
    await rows.first().waitFor();
  });

  await run("Phase 2 · 11 · Tra cứu đóng khi đổi route", async () => {
    await go("/dashboard");
    await openLookup();
    await page.evaluate(() => history.pushState(null, "", "/payments"));
    await lookup.waitFor({ state: "hidden" });
    await focused(trigger, "Single-layer route change must restore the trigger");
  });

  await run("Phase 2 · 12 · Hồ sơ cá nhân", async () => {
    await go("/dashboard");
    await account.click();
    await page.getByRole("link", { name: "Hồ sơ cá nhân" }).click();
    await page.waitForURL("**/profile");
  });

  await run("Phase 2 · 13 · đăng xuất, direct URL và nền đăng nhập", async () => {
    await go("/dashboard");
    await account.click();
    const status = await apiAction(/^\/api\/auth\/logout$/, () => page.getByRole("button", { name: "Đăng xuất" }).click());
    assert(status === 204, `Real logout API returned ${status}`);
    for (const [route] of routes) {
      await page.goto(new URL(route, baseURL).href);
      await page.waitForURL("**/courts");
      assert(!await trigger.isVisible(), "Logged-out visitor can see the Admin shell");
    }
    await page.goto(new URL("/login", baseURL).href);
    await page.locator("#email").waitFor();
    assert(await page.locator(".admin-shell").count() === 0, "Admin shell theme leaked into login");
  });

  return results;
};
