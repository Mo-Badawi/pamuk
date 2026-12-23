const { chromium, devices } = require('playwright');
// Run against an app built for the Firebase emulators (auth + firestore):
//   node tests/qa/googletest.js <shots-dir> http://localhost:3400
const SHOTS = process.argv[2] || '.'; const B = process.argv[3] || 'http://localhost:3400';
const standalone = (ios) => {
  const mm = window.matchMedia.bind(window);
  window.matchMedia = (q) => (q.includes('display-mode: standalone') ? { matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } } : mm(q));
  if (ios) Object.defineProperty(navigator, 'standalone', { value: true });
};
async function fakeGoogle(pg) {
  await pg.waitForURL(/9099/, { timeout: 20000 });
  await pg.getByText(/Add new account/i).click({ timeout: 15000 });
  await pg.getByText(/Auto-generate user information/i).click({ timeout: 5000 });
  await pg.getByText(/Sign in with Google/i).click({ timeout: 5000 });
}
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${c ? '' : x}`);
(async () => {
  const b = await chromium.launch();
  // A. Android home-screen app: full-page redirect, then back signed in
  { const ctx = await b.newContext({ ...devices['Pixel 7'] }); await ctx.addInitScript(standalone, false); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(B + '/auth'); await p.waitForTimeout(1500);
    let popup = false; ctx.on('page', () => (popup = true));
    await p.getByTestId('google').click();
    await fakeGoogle(p).catch((e) => ok('android: reached Google page in the same window', false, e.message + ' url=' + p.url()));
    await p.waitForURL(/onboarding|dashboard/, { timeout: 25000 }).catch(() => {});
    ok('android app: Google sign-in by redirect ends signed in', /onboarding|dashboard/.test(p.url()), p.url());
    ok('android app: no popup window used', !popup);
    const signed = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('turkish-academy-v1') || '{}').state; return !!(s && s.currentId && s.accounts[s.currentId] && s.accounts[s.currentId].cloud); });
    ok('android app: cloud account adopted', signed);
    ok('android app: no page errors', errs.length === 0, errs.join(' | '));
    await ctx.close(); }
  // B. iPhone home-screen app: explain, don't hang
  { const ctx = await b.newContext({ ...devices['iPhone 13'] }); await ctx.addInitScript(standalone, true); const p = await ctx.newPage();
    await p.goto(B + '/auth'); await p.waitForTimeout(1500);
    let popup = false; ctx.on('page', () => (popup = true));
    await p.getByTestId('google').click(); await p.waitForTimeout(1500);
    const txt = await p.locator('body').innerText();
    ok('iphone app: explains and points to email + forgot password', /iPhone home-screen app/.test(txt) && /Forgot your password/.test(txt), txt.slice(0, 200));
    ok('iphone app: button not stuck busy', await p.getByTestId('google').isEnabled());
    ok('iphone app: no popup / navigation', !popup && /\/auth/.test(p.url()));
    await p.screenshot({ path: SHOTS + '/g-iphone-app.png' });
    await ctx.close(); }
  // C. normal phone browser tab: popup as before
  { const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
    await p.goto(B + '/auth'); await p.waitForTimeout(1500);
    const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 15000 }).catch(() => null), p.getByTestId('google').click()]);
    ok('browser tab: popup opens', !!pop);
    if (pop) await fakeGoogle(pop).catch((e) => ok('browser tab: fake Google page', false, e.message));
    await p.waitForURL(/onboarding|dashboard/, { timeout: 25000 }).catch(() => {});
    ok('browser tab: signed in via popup', /onboarding|dashboard/.test(p.url()), p.url());
    await ctx.close(); }
  await b.close(); console.log(R.join('\n'));
})();
