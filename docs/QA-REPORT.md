# Sarman (formerly Pamuk) — QA report

**Date:** 23 December 2026 · **Build:** `main` after commit "QA pass: Pamuk's voice on phones, sound settings, GitHub-black dark mode, bug fixes"
**Scope:** the whole app (A1–C2 course, accounts, settings, Pamuk) in both builds — the Next.js app and the one-file site served from `index.html`.
**Verdict:** ✅ Ready. 9 defects found and fixed (2 high, 3 medium, 4 low); every suite passes after the fixes.

## 1. Results at a glance

| Suite | What it covers | Result |
|---|---|---|
| Core tests (`npm test`) | grammar engine, suffixes, vowel harmony, every exercise's answer key, content integrity in 3 languages | **48,844 / 48,844** |
| Journey (end-to-end) | register → onboarding → every A1 & A2 lesson and checkpoint → practice, flashcards, grammar lab, real-life scenarios, writing, skill tests, vocabulary, weekly challenge, settings, placement test | **0 issues** |
| Level runs B1, B2, C1, C2 | every lesson, checkpoint, final exam, scenario, writing task and grammar topic of each level | **0 issues** (each level) |
| Page sweep | all 152 pages on a phone, both languages: errors, overflow, broken content | **152 / 152 clean** |
| Accessibility (axe, WCAG 2 AA) | 23 key pages × 5 combinations (EN light, EN dark, AR dark, TR light, TR dark) | **0 violations** |
| New QA suite (`tests/qa/qa.js`) | security, corrupted data, multi-tab, navigation, keyboard, responsive, touch targets, reduced motion, settings, offline, performance | **48 / 48** |
| Pamuk's voice (`tests/qa/voicetest.js`) | realistic phone speech engine on emulated iPhone 13 and Pixel 7 | **32 / 32** |
| Firebase (local emulator) | sign-up, 2nd device sync, offline then sync, logout, wrong password, reset password, security rules, guest upgrade, delete account | **0 issues** |
| Firebase (real project) | the one-file build signing up / in against the live Firebase project | **0 issues** |
| PWA install | manifest + Chrome installability, both builds | **0 errors** |
| Pamuk interaction | tap, pet ×5, hearts, moods, no errors | **pass** |

## 2. Defects found and fixed

| # | Severity | Area | Defect | Fix |
|---|---|---|---|---|
| 1 | **High** | Sound | **Pamuk was silent on phones.** (a) He refused to speak while anything else was speaking — and a lesson says the word aloud right when you answer, so his praise was almost always skipped; (b) iPhone loads its voice list late and never announces it, so the app thought there was no Turkish voice; (c) phones need audio "unlocked" by a touch; (d) some browsers drop unfinished utterances. | Pamuk's line now queues after the word; the voice list is re-read when needed; the first touch unlocks speech and sound; utterances are kept until they end, with a safety timeout; a paused queue is resumed. Without a listed Turkish voice he still speaks with the device's tr-TR voice, like the lessons. |
| 2 | **High** | Data | **Progress lost with two tabs open.** A favourite word and a new collection made in one tab were wiped the moment an older tab changed a setting (the older tab saved its stale copy). | Every tab reloads from storage when another tab saves. |
| 3 | Medium | Keyboard | Pressing **Enter on a focused "Continue" button skipped a teaching step** (1 → 3). | Enter is handled once: by the focused button, or by the shortcut — never both. |
| 4 | Medium | Keyboard | After clicking Continue with the mouse, **pressing Enter didn't check the answer** chosen with the number keys (the old button kept focus). | Enter checks the answer unless focus is on a button inside the exercise itself (e.g. play audio). |
| 5 | Medium | Layout | **Vocabulary page scrolled sideways at 1024 px** (tablet landscape); the search box collapsed to its icon. | Filters wrap; the word grid can shrink to its column. |
| 6 | Low | Layout | A very long name pushed the dashboard sideways on 320 px phones. | Long names wrap. |
| 7 | Low | Content | At night the dashboard said "Günaydın" (good morning) while Pamuk said "İyi geceler". | Both use the same clock (morning, afternoon, evening, night). |
| 8 | Low | Touch | Small touch targets: the lesson ✕ could shrink to 30 px, settings sliders were 16 px tall, "Learning path" link 20 px tall. | All ≥ 40 px. |
| 9 | Low | Data | Progress export still said `"app": "turkish-academy"`. | Now `"pamuk"`. |

## 3. New in this build

- **Settings → Sounds & audio:** separate switches for *Sound effects* and *Pamuk's voice*, a *Volume* slider for both, a *Hear Pamuk* button, the name of the Turkish voice he uses (or a note when the device has none), and a hint about the iPhone silent switch. Older saved settings load with the new defaults.
- **Dark mode in GitHub style:** near-black canvas `#0d1117`, neutral grey surfaces and borders, bright teal/blue/green/red accents, a quieter tile pattern, a night skyline; the phone status bar matches. Contrast passes WCAG AA in all three languages.

## 4. What was tested and how

**Functional** — every lesson, checkpoint and final exam A1–C2; right, wrong and retry paths; combos; results; practice of mistakes; flashcards with spaced repetition; grammar topics and the harmony lab; real-life comprehension and role-play; writing tasks; generated skill tests; vocabulary search (with and without Turkish letters, in Arabic), favourites and collections; weekly challenge; achievements; placement test; settings (name, languages, theme, goal, sounds, export, reset with cancel).

**Accounts & data** — guest, local and Firebase accounts; email + password and its validation; wrong password; password reset; second device; offline learning then sync; guest → account upgrade; logout; account deletion; Firestore rules (a user can only reach their own document; everything else is closed).

**System & robustness** — corrupted saved data (invalid JSON, empty, null, wrong types): the app opens and recovers; data from older versions; two tabs at once; unknown pages and bad links (friendly 404, no crashes); locked lessons opened by link; browser Back during a lesson; signed-out access to private pages; the one-file build offline after opening.

**Security** — HTML/script typed into the name is shown as text and never runs; no secret keys in the page (only Firebase's public web config, which is designed to be public and is protected by the security rules); no `eval`, no unsafe external links; the only raw HTML is a fixed theme script.

**UI/UX & accessibility** — no sideways scrolling at 320, 390, 768, 1024, 1440 and 1920 px; touch targets; Arabic right-to-left; light and dark; keyboard-only lessons (1–9 choose, Enter checks/continues), visible focus, skip link; reduced-motion (no endless animations); axe WCAG 2 AA scan.

**Performance** (mid-range phone, 4× slower CPU, slow 4G):

| Build | Downloaded | First paint | Fully loaded |
|---|---|---|---|
| Next.js build (separate files) | 1.08 MB | 0.6 s | 5.9 s |
| One-file site, compressed as GitHub Pages serves it | 0.92 MB (3.6 MB uncompressed) | 0.6 s | 6.3 s |

## 5. Limits of this test and recommendations

1. **Real-device listening.** Speech was tested with a realistic simulation of the iPhone and Android speech engines, not a real phone speaker. Please try on your phone: tap once anywhere, answer a question, and use *Settings → Hear Pamuk*. If he is silent there, the screen shows which voice the phone offers.
2. **Google sign-in** was verified by you on the real site; the automated tests can't open Google's sign-in window.
3. **Load time.** The one-file site downloads the whole A1–C2 course at once. Moving to **Cloudflare Pages** with the normal multi-file build would load only what each page needs (about 1 MB on first visit) and allow security headers.
4. **Security hardening for the domain step:** restrict the Firebase API key to the app's domain in Google Cloud; add the new domain to Firebase's allowed domains; enable Firebase App Check; on Cloudflare add a Content-Security-Policy, HSTS and `X-Frame-Options`.

## 7. Follow-up round (design feedback)

| # | Area | Change |
|---|---|---|
| 10 | Bottom bar | "More" was smaller and sat lower than the other tabs (it was styled separately). All five tabs now share one style: same height (56 px), icons on one line, same label size, same active highlight. |
| 11 | Dark mode | Canvas moved to GitHub's darkest black (`#010409`) with cards and bars on `#0d1117`, so the teal, gold and coral stand out more; the soft tints were darkened to match. |
| 12 | Top bar (phone) | The second menu button at the top duplicated "More"; it now shows the Pamuk name and logo instead. |
| 13 | Dashboard | Pamuk's greeting bubble covered the heading on phones; the heading already shows the greeting, so the bubble now appears only when you tap him. The listen button sits inside the translation chip. |
| 14 | Voice notice | On iPhone the "no Turkish voice" warning could show before the phone had listed its voices; it now waits up to 3.5 s. It can be closed, and stays closed on that device. |

## 8. Pamuk's own voice

| # | Severity | Defect / change | Fix |
|---|---|---|---|
| 15 | **High** | **Tapping Pamuk was silent on phones until some other sound had played.** Phones only allow sound from a finished tap (finger lifted); the app unlocked sound, and Pamuk reacted, at finger-down, which iPhone refuses. The earlier test fake accepted finger-down, which hid it. | Sound unlocks on touchend/click/key; Pamuk reacts to a full tap; if a browser still refuses, the line is kept and said on the next tap. The test fake now follows browser rules (verified: the old build fails it, the new one passes). |
| 16 | Feature | Pamuk sounded like the lessons' adult voice. | New *voice style* setting — **Kitten** (default, child-like: highest pitch, a little quicker), **Young girl**, **Natural**. Pamuk picks a different Turkish voice from the lessons when the device has more than one (preferring a female voice, which sounds most childlike when pitched up), and can be set by hand. Lessons keep their normal voice. |

Voice test: **51 / 51** on iPhone and Android emulation, plus a desktop click.

## 9. Google sign-in in the home-screen app

| # | Severity | Defect | Fix |
|---|---|---|---|
| 17 | **High** | "Continue with Google" did nothing in the app added to the phone's home screen (fine on a laptop). Firebase's popup opens in a separate window that can't report back from a home-screen app; on iPhone the sign-in helper frame (on the Firebase auth domain, another site) is also blocked. | **Android home-screen app:** full-page redirect sign-in. **iPhone home-screen app:** the button explains that Google can't open there and points to email + "Forgot your password?", which gives a Google account a password for the same account (verified on the emulator: same account, and Google still works afterwards). **Browser tabs:** popup as before; a blocked popup falls back to redirect. **Follow-up (done):** the Google sign-in helper now lives on the app's own site (the `mo-badawi.github.io` root-site repository, `/__/auth/`), so iPhone home-screen apps use redirect sign-in like Android; the email note remains only as a fallback. |

`tests/qa/googletest.js` (emulator): **9 / 9**.

## 6. Re-running the tests

```bash
# app with device-only accounts, then the suites
NEXT_PUBLIC_FIREBASE_API_KEY="" npx next build && npx next start -p 3100
npm test
node tests/qa/qa.js <output-folder> http://localhost:3100        # add areas: security,robust,tabs,nav,keyboard,responsive,motion,settings,offline,perf
node tests/qa/voicetest.js <output-folder> http://localhost:3100
```
`offline` and `perf` also expect the one-file build served at `http://localhost:3200/`.
