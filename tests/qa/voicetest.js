const { chromium, devices } = require('playwright');
const fake = require('./realvoice.js');
const SP = process.argv[2]; const BASE = process.argv[3] || 'http://localhost:3100';
const R = []; const ok = (name, cond, extra = '') => { R.push([cond ? 'PASS' : 'FAIL', name, extra]); };
async function account(p, lang, patch) {
  await p.goto(BASE + '/auth'); await p.waitForTimeout(600);
  await p.locator('button.btn-ghost').last().click(); await p.waitForURL(/onboarding/); await p.waitForTimeout(400);
  await p.evaluate(([lang, patch]) => { const k = 'turkish-academy-v1'; const s = JSON.parse(localStorage.getItem(k)); s.state.prefs = { locale: lang, theme: 'light' }; const d = s.state.data[s.state.currentId]; d.profile.onboarded = true; d.lessons['a1-alphabet'] = { completed: true, best: 1, attempts: 1 }; Object.assign(d.settings, patch || {}); localStorage.setItem(k, JSON.stringify(s)); sessionStorage.clear(); }, [lang, patch]);
}
const S = (p) => p.evaluate(() => window.__speech);
async function toExercise(p) {
  await p.goto(BASE + '/lesson/a1-pronunciation'); await p.waitForTimeout(900);
  for (let i = 0; i < 14; i++) { if (await p.locator('[data-ex]').count()) return true; await p.locator('main button.btn-primary').first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(350); }
  return false;
}
async function answer(p, k) { await p.locator('[data-opt]').nth(k).click(); await p.locator('main button.btn-primary').last().click({ timeout: 3000 }).catch(() => {}); }
(async () => {
  const b = await chromium.launch();
  for (const [dev, label] of [[devices['iPhone 13'], 'iphone'], [devices['Pixel 7'], 'android']]) {
    // 0. the very first touch is a tap on Sarman: he must answer (no other sound needed first)
    {
      const c0 = await b.newContext({ ...dev }); const q = await c0.newPage(); await q.addInitScript(fake, {});
      await account(q, 'en'); await q.evaluate(() => sessionStorage.setItem('sarman-greeted', '1'));
      await q.goto(BASE + '/dashboard'); await q.waitForTimeout(1500);
      await q.locator('main [data-sarman]').first().tap({ timeout: 8000 }); await q.waitForTimeout(2500);
      const s0 = await S(q); const line = s0.done.find((d) => d.text.trim() && d.pitch > 1.2);
      ok(`${label}: first tap on Sarman speaks (nothing else played before)`, !!line && s0.refused.length === 0, JSON.stringify(s0));
      ok(`${label}: tap bubble shows what he said`, (await q.locator('[role=status]').count()) > 0);
      await c0.close();
    }
    // 0b. the browser refuses the whole first tap: the second tap must still work
    {
      const c0 = await b.newContext({ ...dev }); const q = await c0.newPage(); await q.addInitScript(fake, { ignoreFirstTap: true });
      await account(q, 'en'); await q.evaluate(() => sessionStorage.setItem('sarman-greeted', '1'));
      await q.goto(BASE + '/dashboard'); await q.waitForTimeout(1500);
      await q.locator('main [data-sarman]').first().tap({ timeout: 8000 }); await q.waitForTimeout(1500);
      await q.locator('main [data-sarman]').first().tap({ timeout: 8000 }); await q.waitForTimeout(2500);
      const s0 = await S(q);
      ok(`${label}: if the first tap is refused, the next tap speaks`, s0.refused.length > 0 && s0.done.some((d) => d.text.trim() && d.pitch > 1.2), JSON.stringify(s0));
      await c0.close();
    }
    // 0c. desktop mouse click on Sarman
    if (label === 'iphone') {
      const c0 = await b.newContext({ viewport: { width: 1280, height: 800 } }); const q = await c0.newPage(); await q.addInitScript(fake, {});
      await account(q, 'en'); await q.evaluate(() => sessionStorage.setItem('sarman-greeted', '1'));
      await q.goto(BASE + '/learn'); await q.waitForTimeout(1500);
      await q.locator('main [data-sarman]').first().click({ timeout: 8000 }); await q.waitForTimeout(2500);
      const s0 = await S(q);
      ok(`desktop: first click on Sarman speaks`, s0.refused.length === 0 && s0.done.some((d) => d.text.trim() && d.pitch > 1.2), JSON.stringify(s0));
      await c0.close();
    }
    // 1. greeting waits for the first touch, then plays
    let ctx = await b.newContext({ ...dev }); let p = await ctx.newPage(); await p.addInitScript(fake, {});
    p.on('pageerror', (e) => ok(`${label}: no page errors`, false, e.message));
    await account(p, 'en');
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(1500);
    let s = await S(p);
    ok(`${label}: nothing spoken or refused before first touch`, s.started.length === 0 && s.refused.length === 0, JSON.stringify(s));
    ok(`${label}: greeting shown on screen`, /Günaydın|İyi günler|İyi akşamlar|İyi geceler/.test(await p.locator('h1').first().innerText()));
    await p.locator('main').first().tap({ position: { x: 5, y: 5 } }).catch(async () => p.mouse.click(5, 300));
    await p.waitForTimeout(1800); s = await S(p);
    const g = s.done.find((d) => /Günaydın|İyi günler|İyi akşamlar|İyi geceler/.test(d.text));
    ok(`${label}: greeting spoken after first touch`, !!g, JSON.stringify(s.done));
    ok(`${label}: Turkish voice used (late voice list)`, g && g.voice && g.lang === 'tr-TR', JSON.stringify(g));
    ok(`${label}: Sarman talks like a kitten by default (high but not robotic-max pitch, quick)`, g && g.pitch >= 1.6 && g.pitch <= 1.9 && g.rate > 1, JSON.stringify(g));
    ok(`${label}: Sarman's voice differs from the lessons' voice (Yelda, not Tolga)`, g && g.voice === 'Yelda', JSON.stringify(g));
    // 2. lesson: the word audio and Sarman's praise both play, in order
    ok(`${label}: reached an exercise`, await toExercise(p));
    let before = (await S(p)).done.length;
    await answer(p, 0); await p.waitForTimeout(3500); s = await S(p);
    const after = s.done.slice(before).map((d) => d.text);
    ok(`${label}: Sarman speaks after an answer (even while the word is spoken)`, after.some((t) => /!/.test(t)), JSON.stringify(after));
    const word = s.done.slice(before).find((d) => d.pitch <= 1.2);
    ok(`${label}: the lesson keeps its own normal voice`, !word || (word.voice === 'Tolga' && word.pitch === 1), JSON.stringify(word));
    await p.screenshot({ path: `${SP}/shots/vt-${label}-feedback.png` });
    await ctx.close();
    // 3. Sarman off: lesson answers stay quiet, effects still play
    ctx = await b.newContext({ ...dev }); p = await ctx.newPage(); await p.addInitScript(fake, {});
    await account(p, 'ar', { pamuk: false });
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(800); await p.mouse.click(5, 300); await p.waitForTimeout(1200);
    await toExercise(p); before = (await S(p)).done.length; const osc0 = await p.evaluate(() => window.__osc);
    await answer(p, 1); await p.waitForTimeout(3000); s = await S(p);
    ok(`${label}: Sarman off → no Sarman lines`, !s.done.slice(before).some((d) => d.pitch > 1.2) && !s.done.some((d) => /Günaydın|İyi /.test(d.text)), JSON.stringify(s.done));
    ok(`${label}: Sarman off → sound effects still play`, (await p.evaluate(() => window.__osc)) > osc0);
    await ctx.close();
    // 4. effects off, Sarman on, volume 0.4
    ctx = await b.newContext({ ...dev }); p = await ctx.newPage(); await p.addInitScript(fake, {});
    await account(p, 'tr', { sfx: false, volume: 0.4 });
    await p.goto(BASE + '/dashboard'); await p.waitForTimeout(800); await p.mouse.click(5, 300); await p.waitForTimeout(1500);
    await toExercise(p); before = (await S(p)).done.length; const osc1 = await p.evaluate(() => window.__osc);
    await answer(p, 0); await p.waitForTimeout(3500); s = await S(p);
    const pl = s.done.slice(before).filter((d) => d.pitch > 1.2);
    ok(`${label}: effects off → no effect sounds`, (await p.evaluate(() => window.__osc)) === osc1);
    ok(`${label}: effects off → Sarman still talks, at volume 0.4`, pl.length > 0 && Math.abs(pl[0].volume - 0.4) < 0.01, JSON.stringify(pl));
    await ctx.close();
    // 5. settings page: toggles, test button, status
    ctx = await b.newContext({ ...dev }); p = await ctx.newPage(); await p.addInitScript(fake, {});
    await account(p, 'en');
    await p.goto(BASE + '/settings'); await p.waitForTimeout(1500);
    await p.locator('[data-test-sarman]').scrollIntoViewIfNeeded(); await p.locator('[data-test-sarman]').tap(); await p.waitForTimeout(1500); s = await S(p);
    ok(`${label}: settings test button speaks`, s.done.some((d) => d.pitch > 1.2), JSON.stringify(s.done));
    ok(`${label}: settings shows the voice in use`, /Yelda/.test(await p.locator('[data-voice-status]').innerText()));
    {
      const styleRow = p.locator('div.border-b', { hasText: 'voice style' });
      const n0 = (await S(p)).done.length;
      await styleRow.getByRole('button', { name: 'Young girl' }).tap({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(2500);
      const sample = (await S(p)).done.slice(n0).find((d) => d.text.trim());
      ok(`${label}: voice style "Young girl" plays a sample at its pitch`, sample && sample.pitch >= 1.4 && sample.pitch <= 1.6, JSON.stringify(sample));
      await p.reload(); await p.waitForTimeout(1500);
      ok(`${label}: voice style survives reload`, (await p.locator('div.border-b', { hasText: 'voice style' }).getByRole('button', { name: 'Young girl' }).getAttribute('aria-pressed', { timeout: 5000 }).catch(() => null)) === 'true');
      ok(`${label}: Sarman's own voice can be chosen (device has 2 Turkish voices)`, (await p.locator('#sarman-voice option').count()) === 3);
    }
    const sarmanRow = p.locator('div.border-b', { hasText: 'Sarman’s voice' });
    await sarmanRow.getByRole('button', { name: 'Off' }).tap(); await p.waitForTimeout(300);
    ok(`${label}: Sarman toggle off disables test button`, await p.locator('[data-test-sarman]').isDisabled());
    const saved = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('turkish-academy-v1')).state; return s.data[s.currentId].settings; });
    ok(`${label}: setting saved`, saved.pamuk === false, JSON.stringify(saved));
    await p.reload(); await p.waitForTimeout(1200);
    ok(`${label}: setting survives reload`, await p.locator('[data-test-sarman]').isDisabled());
    await p.locator('[data-test-sarman]').scrollIntoViewIfNeeded();
    await p.screenshot({ path: `${SP}/shots/vt-${label}-settings.png`, fullPage: false });
    await ctx.close();
    // 6. no Turkish voice on the device: still speaks with lang tr-TR
    ctx = await b.newContext({ ...dev }); p = await ctx.newPage(); await p.addInitScript(fake, { noTurkish: true });
    await account(p, 'en');
    await p.goto(BASE + '/settings'); await p.waitForTimeout(1500);
    await p.locator('[data-test-sarman]').tap(); await p.waitForTimeout(1500); s = await S(p);
    ok(`${label}: without a Turkish voice, Sarman still speaks (tr-TR)`, s.done.some((d) => d.pitch > 1.2 && d.lang === 'tr-TR' && !d.voice), JSON.stringify(s.done));
    await ctx.close();
  }
  await b.close();
  for (const r of R) console.log(r[0], r[1], r[0] === 'FAIL' ? r[2].slice(0, 300) : '');
  console.log(`${R.filter((r) => r[0] === 'PASS').length}/${R.length} passed`);
})();
