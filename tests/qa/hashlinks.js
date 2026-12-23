// The simit button on the single-file (hash-routed) build, like the live site: must open the dashboard at the treasure bag, never "not found".
const { chromium, devices } = require('playwright');
// Single-file build served on :3200 (python3 -m http.server 3200 in a folder with index.html): node tests/qa/hashlinks.js <shots-dir>
const SP0 = process.argv[2] || '.';
(async () => { const b = await chromium.launch(); const R = [];
  for (const [tag, dev] of [['phone', devices['iPhone 13']], ['laptop', { viewport: { width: 1280, height: 900 } }]]) {
    const ctx = await b.newContext(dev); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://localhost:3200/#/auth'); await p.waitForTimeout(1500); await p.locator('button.btn-ghost').last().click(); await p.waitForTimeout(1500);
    await p.evaluate(() => { const K='turkish-academy-v1'; const s = JSON.parse(localStorage.getItem(K)); const d = s.state.data[s.state.currentId]; d.profile.onboarded = true; d.lessons['a1-alphabet'] = { completed: true, best: 1, attempts: 1, perfect: true }; localStorage.setItem(K, JSON.stringify(s)); });
    for (const from of ['#/learn', '#/dashboard']) {
      await p.goto('http://localhost:3200/' + from); await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => window.scrollTo(0, 0));
      await p.screenshot({ path: SP0 + '/shots/bb-' + tag + '.png' }); console.log(tag, from, p.url(), await p.locator('a[aria-label]').evaluateAll((n) => n.map((x) => x.getAttribute('aria-label')).slice(0, 8).join(','))); await p.locator(`a[aria-label^="Simit"]:visible`).first().click(); await p.waitForTimeout(2000);
      const url = p.url(); const nf = await p.getByText(/not found|bulunamadı/i).count();
      const top = await p.evaluate(() => { const r = document.getElementById('treasure')?.getBoundingClientRect(); return r ? Math.round(r.top) : null; });
      R.push(`${tag} from ${from}: url=${url.split('3200/')[1]} notFound=${nf} bagTop=${top} ${nf === 0 && /#\/dashboard$/.test(url) && top !== null && top >= 0 && top < 400 ? 'PASS' : 'FAIL'}`);
    }
    if (errs.length) R.push('errors ' + errs.join(' | '));
    await ctx.close(); }
  console.log(R.join('\n')); await b.close(); })();
