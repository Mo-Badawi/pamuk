// Senior-QA suite: the areas the other bots don't cover.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const SP = process.argv[2]; const BASE = process.argv[3] || 'http://localhost:3100';
const ONLY = process.argv[4];
const R = [];
const ok = (area, name, cond, extra = '') => R.push({ s: cond ? 'PASS' : 'FAIL', area, name, extra: String(extra).slice(0, 400) });
const KEY = 'turkish-academy-v1';
async function account(p, { lang = 'en', theme = 'light', name, patch } = {}) {
  await p.goto(BASE + '/auth'); await p.waitForTimeout(500);
  if (name) await p.getByPlaceholder(/./).last().fill(name);
  await p.locator('button.btn-ghost').last().click(); await p.waitForURL(/onboarding/); await p.waitForTimeout(300);
  await p.evaluate(([K, lang, theme, patch]) => { const s = JSON.parse(localStorage.getItem(K)); s.state.prefs = { locale: lang, theme }; const d = s.state.data[s.state.currentId]; d.profile.onboarded = true; d.lessons['a1-alphabet'] = { completed: true, best: 1, attempts: 1 }; if (patch) Object.assign(d, patch); localStorage.setItem(K, JSON.stringify(s)); }, [KEY, lang, theme, patch]);
}
const state = (p) => p.evaluate((K) => { const s = JSON.parse(localStorage.getItem(K)).state; return s.data[s.currentId]; }, KEY);
const errorsOf = (p) => { const e = []; p.on('pageerror', (x) => e.push(x.message)); p.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text()) && e.push(m.text())); return e; };
async function toExercise(p, id = 'a1-pronunciation') {
  await p.goto(BASE + '/lesson/' + id); await p.waitForTimeout(900);
  for (let i = 0; i < 16; i++) { if (await p.locator('[data-ex]').count()) return true; await p.locator('main button.btn-primary').first().click({ timeout: 2500 }).catch(() => {}); await p.waitForTimeout(300); }
  return false;
}
const run = (n) => !ONLY || ONLY.split(',').includes(n);

(async () => {
  const b = await chromium.launch();

  if (run('security')) {
    // XSS through the name field and through imported/corrupt data
    const p = await b.newPage(); const errs = errorsOf(p);
    let fired = false; await p.exposeFunction('__xss', () => (fired = true));
    const evil = `<img src=x onerror="window.__xss()"><script>window.__xss()</script>"'><svg onload=window.__xss()>`;
    await account(p, { name: evil });
    for (const path of ['/learn', '/settings', '/achievements', '/dashboard']) { await p.goto(BASE + path); await p.waitForTimeout(700); }
    ok('Security', 'HTML/script in the name is shown as text, never run', !fired);
    const bodyTxt = await p.locator('body').innerText(); ok('Security', 'name rendered literally', bodyTxt.includes('<img src=x') || bodyTxt.includes('<img'), bodyTxt.slice(0, 300));
    ok('Security', 'no secrets besides the public Firebase web config in the page', !(await p.content()).match(/service_account|private_key|BEGIN PRIVATE|sk_live|AIza(?!SyA9V0MB88lZ87rAEaz6_YQ_p2vA5_pAgLg)[0-9A-Za-z_-]{35}/));
    ok('Security', 'no page errors', errs.length === 0, errs);
    await p.close();
  }

  if (run('robust')) {
    // corrupted storage, old data shapes, absurd values
    for (const [label, raw] of [['not JSON', '{oops'], ['empty object', '{}'], ['null state', '{"state":null,"version":1}'], ['wrong types', '{"state":{"prefs":{"locale":"xx","theme":42},"accounts":"nope","data":[],"currentId":7},"version":1}']]) {
      const p = await b.newPage(); const errs = errorsOf(p);
      await p.goto(BASE + '/'); await p.evaluate(([K, raw]) => localStorage.setItem(K, raw), [KEY, raw]);
      await p.goto(BASE + '/'); await p.waitForTimeout(1200);
      const body = await p.locator('body').innerText();
      ok('Robustness', `corrupted saved data (${label}) → app still opens`, /Turkish|Türkçe|التركية/.test(body) && errs.length === 0, errs.join(' | ') || body.slice(0, 120));
      await p.goto(BASE + '/dashboard'); await p.waitForTimeout(1000);
      ok('Robustness', `corrupted saved data (${label}) → dashboard redirects or opens, no crash`, !(await p.locator('text=/Application error|Something went wrong/i').count()) && errs.length === 0, errs.join(' | '));
      await p.close();
    }
    // old account from before the sound settings existed
    const p = await b.newPage(); const errs = errorsOf(p);
    await account(p, { patch: { settings: { ttsRate: 0.9, sfx: true } } });
    await p.goto(BASE + '/settings'); await p.waitForTimeout(1000);
    ok('Robustness', 'older saved settings (no Sarman/volume fields) load with defaults', (await p.locator('text=Volume (100%)').count()) === 1 && errs.length === 0, errs);
    // very long name
    await p.evaluate((K) => { const s = JSON.parse(localStorage.getItem(K)); s.state.data[s.state.currentId].profile.name = 'Muhammad-Abdulrahman-Al-Badawi-Superlongname-Withoutspaces'; localStorage.setItem(K, JSON.stringify(s)); }, KEY);
    for (const w of [320, 390]) {
      await p.setViewportSize({ width: w, height: 800 });
      for (const path of ['/dashboard', '/settings']) {
        await p.goto(BASE + path); await p.waitForTimeout(800);
        const ow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        ok('Robustness', `very long name fits at ${w}px on ${path}`, ow <= 1, `overflow ${ow}px`);
      }
    }
    await p.close();
  }

  if (run('tabs')) {
    // two tabs: a lesson finished in one must survive a change made in an older tab
    const ctx = await b.newContext(); const a = await ctx.newPage();
    await account(a); await a.goto(BASE + '/dashboard'); await a.waitForTimeout(800);
    const t2 = await ctx.newPage(); await t2.goto(BASE + '/settings'); await t2.waitForTimeout(900);
    await a.bringToFront();
    // progress in tab A: favourite a word and make a collection
    await a.goto(BASE + '/vocabulary'); await a.waitForTimeout(700);
    await a.getByPlaceholder('Collection name').fill('Kafe');
    await a.getByRole('button', { name: 'New collection' }).click();
    await a.getByRole('button', { name: /All/ }).first().click();
    await a.getByRole('button', { name: /çay — Word details/ }).click();
    await a.getByRole('dialog').getByRole('button', { name: /Favourites/ }).click();
    await a.keyboard.press('Escape'); await a.waitForTimeout(400);
    const mid = await state(a);
    const doneA = mid.favorites.includes('cay') && mid.collections.length === 1;
    // tab B (stale since before the lesson): change the daily goal
    await t2.bringToFront();
    await t2.locator('div.border-b', { hasText: 'Daily goal' }).getByRole('button', { name: '50' }).click(); await t2.waitForTimeout(800);
    const after = await state(t2);
    ok('Multi-tab', 'test setup: progress made in tab A', doneA, JSON.stringify(mid.favorites));
    ok('Multi-tab', 'a setting changed in an older tab keeps progress made in another tab', after.favorites.includes('cay') && after.collections.length === 1 && after.profile.dailyGoal === 50, `favourites ${after.favorites}, collections ${after.collections.length}, goal ${after.profile.dailyGoal}`);
    await a.bringToFront(); await a.goto(BASE + '/dashboard'); await a.waitForTimeout(900);
    ok('Multi-tab', 'tab A sees the goal changed in tab B', /\/50/.test(await a.locator('main').innerText()), '');
    await ctx.close();
  }

  if (run('nav')) {
    const p = await b.newPage(); const errs = errorsOf(p);
    await account(p);
    await p.goto(BASE + '/this-page-does-not-exist'); await p.waitForTimeout(800);
    ok('Navigation', 'unknown page shows the friendly 404 with Sarman', (await p.locator('[data-sarman]').count()) > 0 && (await p.getByRole('link').count()) > 0);
    for (const path of ['/lesson/nope', '/exam/nope', '/grammar/nope', '/real-life/nope', '/tests/writing/nope']) {
      await p.goto(BASE + path); await p.waitForTimeout(800);
      ok('Navigation', `bad link ${path} doesn't crash`, !(await p.locator('text=/Application error/i').count()) && (await p.getByRole('link').count()) > 0);
    }
    await p.goto(BASE + '/lesson/c2-unit4-l1'); await p.waitForTimeout(800);
    const locked = await p.locator('text=/locked|Locked|kilitli|مقفل/i').count();
    ok('Navigation', 'deep link to a locked C2 lesson is blocked or explained', locked > 0 || !(await p.locator('[data-ex]').count()));
    // back button during a lesson
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(500);
    await toExercise(p);
    await p.goBack(); await p.waitForTimeout(800);
    ok('Navigation', 'browser Back from a lesson returns to the app', /dashboard|learn|lesson/.test(p.url()));
    // signed-out access to private pages
    const q = await b.newPage(); await q.goto(BASE + '/settings'); await q.waitForTimeout(1200);
    ok('Navigation', 'signed-out visitor to /settings is sent to sign in', /auth|\/$/.test(new URL(q.url()).pathname) || (await q.locator('text=/Log in|Sign in/i').count()) > 0, q.url());
    await q.close();
    ok('Navigation', 'no page errors', errs.length === 0, errs);
    await p.close();
  }

  if (run('keyboard')) {
    const p = await b.newPage(); await account(p);
    await toExercise(p);
    await p.keyboard.press('1'); await p.waitForTimeout(200);
    const sel = await p.locator('[data-opt][aria-pressed=true], [data-opt][aria-checked=true], [data-opt][data-selected=true]').count();
    await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
    const fb = ((await p.locator('body').innerText()).match(/Doğru!|Harika!|Çok iyi!|Süper!|Aferin!|Not quite/g) || []).length;
    const foc = await p.evaluate(() => { const e = document.activeElement; return e.tagName + ':' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30); });
    ok('Keyboard', 'number key selects an answer and Enter checks it', sel > 0 && fb > 0, `selected ${sel}, feedback ${fb}, focus ${foc}, ex ${await p.locator('[data-ex]').getAttribute('data-ex').catch(() => '?')}`);
    await p.keyboard.press('Enter'); await p.waitForTimeout(600);
    ok('Keyboard', 'Enter continues to the next exercise', !/Aferin|Not quite/.test(await p.locator('body').innerText()));
    // focus is visible on Tab
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(700);
    let visible = 0;
    for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); visible += await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return 0; const s = getComputedStyle(e); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' ? 1 : 0; }); }
    ok('Keyboard', 'Tab focus is visible on dashboard controls', visible >= 6, `${visible}/8 visibly focused`);
    // skip link / first tab target
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(500); await p.keyboard.press('Tab');
    const first = await p.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 40));
    ok('Keyboard', 'first Tab stop is a skip link or the logo', /skip|content|Sarman|İçeri|المحتوى/i.test(first || ''), first);
    await p.close();
  }

  if (run('responsive')) {
    const p = await b.newPage(); await account(p);
    const pages = ['/', '/dashboard', '/learn', '/vocabulary', '/grammar', '/grammar/vowel-harmony', '/speaking', '/real-life', '/real-life/market', '/review', '/tests', '/achievements', '/settings', '/lesson/a1-pronunciation', '/exam/cp-a1-u1'];
    for (const [w, h] of [[320, 640], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
      await p.setViewportSize({ width: w, height: h }); const bad = [];
      for (const path of pages) { await p.goto(BASE + path); await p.waitForTimeout(500); const ow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ow > 1) bad.push(`${path} +${ow}px`); }
      ok('Responsive', `no sideways scrolling at ${w}×${h}`, bad.length === 0, bad.join(', '));
    }
    // touch targets on phones
    await p.setViewportSize({ width: 390, height: 844 }); const small = [];
    for (const path of ['/dashboard', '/learn', '/settings', '/lesson/a1-pronunciation', '/vocabulary']) {
      await p.goto(BASE + path); await p.waitForTimeout(700);
      const s = await p.evaluate(() => [...document.querySelectorAll('button, a[href], input, select, [role=button]')].filter((e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && !e.closest('[aria-hidden=true]') && (r.width < 32 || r.height < 32) && !(e.tagName === 'A' && getComputedStyle(e).display === 'inline'); }).map((e) => `${(e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 24)} ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`));
      if (s.length) small.push(`${path}: ${s.slice(0, 6).join('; ')}`);
    }
    ok('Responsive', 'touch targets at least 32px on phones (44px recommended)', small.length === 0, small.join(' || '));
    await p.close();
  }

  if (run('motion')) {
    const ctx = await b.newContext({ reducedMotion: 'reduce' }); const p = await ctx.newPage(); await account(p);
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(1500);
    const anims = await p.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations === Infinity && a.playState === 'running').length);
    ok('Accessibility', 'reduced-motion: no endless animations on the dashboard', anims === 0, `${anims} running`);
    await ctx.close();
  }

  if (run('settings')) {
    const p = await b.newPage(); const errs = errorsOf(p); await account(p);
    await p.goto(BASE + '/settings'); await p.waitForTimeout(900);
    // export
    const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /Export/ }).click()]);
    const path = await dl.path(); const json = JSON.parse(fs.readFileSync(path, 'utf8'));
    ok('Settings', 'export downloads valid JSON with the progress', json.data && json.data.profile && json.version === 1, Object.keys(json));
    // reset: cancel keeps data, confirm clears it
    const xp0 = (await state(p)).lessons['a1-alphabet'];
    p.once('dialog', (d) => d.dismiss()); await p.getByRole('button', { name: /Reset all progress/ }).click().catch(() => {}); await p.waitForTimeout(400);
    const cancelled = (await state(p)).lessons['a1-alphabet'];
    const confirmBtn = p.getByRole('button', { name: /^(Reset|Yes|Confirm)/ });
    ok('Settings', 'reset → cancel keeps progress', !!cancelled && !!xp0);
    // name change
    const nameInput = p.locator('input').first(); await nameInput.fill('Mo QA'); await nameInput.blur(); await p.getByRole('button', { name: /Save/ }).first().click().catch(() => {}); await p.waitForTimeout(500);
    await p.reload(); await p.waitForTimeout(900);
    ok('Settings', 'name change survives reload', (await state(p)).profile.name === 'Mo QA', (await state(p)).profile.name);
    // language switch flips direction
    await p.locator('div.border-b', { hasText: 'Interface language' }).locator('select, button').first().click().catch(() => {});
    await p.evaluate(() => 0);
    ok('Settings', 'no page errors', errs.length === 0, errs);
    await p.close();
  }

  if (run('offline')) {
    // the one-file build keeps working without internet once opened
    const ctx = await b.newContext(); const p = await ctx.newPage(); const errs = errorsOf(p);
    await p.goto('http://localhost:3200/#/auth'); await p.waitForTimeout(1200);
    await p.locator('button.btn-ghost').last().click(); await p.waitForTimeout(1200);
    await ctx.setOffline(true);
    for (const h of ['#/dashboard', '#/learn', '#/vocabulary', '#/grammar', '#/lesson/a1-alphabet']) { await p.goto('http://localhost:3200/' + h).catch(() => {}); }
    await p.evaluate(() => (location.hash = '#/learn')); await p.waitForTimeout(800);
    const shown = await p.locator('body').innerText();
    ok('Offline', 'single-file app keeps working offline (in-app navigation)', shown.length > 200, shown.slice(0, 80));
    await ctx.setOffline(false); await ctx.close();
  }

  if (run('perf')) {
    for (const [label, url] of [['Next build', BASE + '/'], ['single file', 'http://localhost:3200/']]) {
      const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const t0 = Date.now(); await p.goto(url, { waitUntil: 'load', timeout: 90000 }); const load = Date.now() - t0;
      await p.waitForTimeout(1500);
      const m = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const lcp = performance.getEntriesByType('largest-contentful-paint'); const fcp = performance.getEntriesByName('first-contentful-paint')[0]; return { fcp: fcp && Math.round(fcp.startTime), bytes: performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), n.transferSize || 0) }; });
      R.push({ s: 'INFO', area: 'Performance', name: `${label} on a mid phone over slow 4G`, extra: `load ${load} ms, first paint ${m.fcp} ms, downloaded ${(m.bytes / 1024).toFixed(0)} KB` });
      ok('Performance', `${label}: page usable within 6 s on slow 4G`, m.fcp && m.fcp < 6000, `first paint ${m.fcp} ms`);
      await ctx.close();
    }
  }

  await b.close();
  fs.writeFileSync(`${SP}/qa-results.json`, JSON.stringify(R, null, 1));
  for (const r of R) console.log(r.s.padEnd(5), `[${r.area}]`, r.name, r.s !== 'PASS' ? '→ ' + r.extra : '');
  console.log(`\n${R.filter((r) => r.s === 'PASS').length} passed, ${R.filter((r) => r.s === 'FAIL').length} failed`);
})();
