"use client";

/**
 * Application state (zustand). Persistence goes through `storage` (lib/storage.ts),
 * currently the browser's localStorage. All learner data is keyed by account id
 * so several people can share a device and switching interface language never
 * touches progress.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ACHIEVEMENTS, CHALLENGES, isUnlocked } from "@/content/achievements";
import type { Exercise, Locale } from "@/content/types";
import { dayKey, addDays, weekKey } from "./dates";
import { type Grade, newCard, review } from "./fsrs";
import { type Account, emptyDay, emptyUserData, type DayStat, type Prefs, type ThemePref, type UserData } from "./model";
import { type CloudUser, cloudDeleteAccount, cloudEnabled, cloudSignIn, cloudGoogleRedirectResult, cloudSignInWithGoogle, cloudSignOut, cloudSignUp, loadState, saveState } from "./cloud";
import { hashPassword, newId, storage } from "./storage";

export type SyncStatus = "off" | "synced" | "saving" | "offline" | "signedOut";
export type RegisterResult = "ok" | "exists" | "offline" | "error";
export type LoginResult = "ok" | "wrong" | "cancelled" | "redirecting" | "offline" | "error";
export type DeleteResult = "ok" | "cancelled" | "wrong" | "error";

export interface Toast {
  id: string;
  kind: "achievement" | "info" | "xp" | "unlock" | "goal";
  title: string; // already localised or an achievement id
  emoji?: string;
  achievementId?: string;
}

interface State {
  prefs: Prefs;
  accounts: Record<string, Account>;
  data: Record<string, UserData>;
  currentId?: string;
  toasts: Toast[];

  setLocale: (l: Locale) => void;
  setTheme: (t: ThemePref) => void;

  sync: { status: SyncStatus; at?: number };

  register: (name: string, email: string, password: string) => Promise<RegisterResult>;
  login: (email: string, password: string) => Promise<LoginResult>;
  loginWithGoogle: () => Promise<LoginResult>;
  /** Finish a Google sign-in that left the page (installed Android app); null when none was pending. */
  finishGoogleRedirect: () => Promise<LoginResult | null>;
  /** Signs a cloud user in locally: loads their cloud progress or migrates progress from this device. */
  adoptCloudUser: (user: CloudUser) => Promise<"ok" | "error">;
  continueAsGuest: (name: string) => void;
  logout: () => Promise<void>;
  /** askPassword: Firebase asks who you are again before deleting an account. */
  deleteAccount: (askPassword?: () => string | null) => Promise<DeleteResult>;

  update: (fn: (d: UserData) => void) => void;
  addXP: (n: number) => void;
  addStudyTime: (seconds: number) => void;
  recordAnswer: (ex: Exercise, correct: boolean, source: string) => void;
  introduceWords: (ids: string[]) => void;
  reviewCard: (id: string, grade: Grade) => void;
  completeLesson: (id: string, score: number, xp: number) => void;
  completeTest: (id: string, score: number, passed: boolean, xp: number) => void;
  applyPlacement: (units: string[], score: number) => void;
  completeScenario: (id: string, roleplay: boolean) => void;
  recordSpeaking: () => void;
  toggleFavorite: (id: string) => void;
  claimChallenge: (id: string) => void;
  resetProgress: () => void;

  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

function day(d: UserData, key = dayKey()): DayStat {
  return (d.days[key] ??= emptyDay());
}

function touchStreak(d: UserData) {
  const today = dayKey();
  const s = d.streak;
  if (s.last === today) return;
  s.current = s.last === addDays(today, -1) ? s.current + 1 : 1;
  s.last = today;
  s.longest = Math.max(s.longest, s.current);
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      /** Mutate the current learner's data immutably, then evaluate achievements. */
      const mutate = (fn: (d: UserData) => void) => {
        const id = get().currentId;
        if (!id) return;
        const prev = get().data[id];
        if (!prev) return;
        const next: UserData = structuredClone(prev);
        fn(next);
        next.updatedAt = Date.now();
        const goal = next.profile.dailyGoal;
        const before = prev.days[dayKey()]?.xp ?? 0;
        const after = next.days[dayKey()]?.xp ?? 0;
        const goalReached = before < goal && after >= goal;
        const unlocked: string[] = [];
        for (const a of ACHIEVEMENTS) {
          if (!next.achievements[a.id] && isUnlocked(a, next)) {
            next.achievements[a.id] = Date.now();
            unlocked.push(a.id);
          }
        }
        set((s) => ({
          data: { ...s.data, [id]: next },
          toasts: [
            ...s.toasts,
            ...unlocked.map((aid) => ({ id: newId(), kind: "achievement" as const, title: aid, achievementId: aid, emoji: ACHIEVEMENTS.find((a) => a.id === aid)?.emoji })),
            ...(goalReached ? [{ id: newId(), kind: "goal" as const, title: "", emoji: "🎯" }] : []),
          ],
        }));
      };

      const gainXP = (d: UserData, n: number) => {
        if (n <= 0) return;
        d.xp += n;
        day(d).xp += n;
        touchStreak(d);
      };

      return {
        prefs: { locale: "en", theme: "system" },
        accounts: {},
        data: {},
        currentId: undefined,
        toasts: [],
        sync: { status: "off" },

        setLocale: (locale) => set((s) => ({ prefs: { ...s.prefs, locale } })),
        setTheme: (theme) => set((s) => ({ prefs: { ...s.prefs, theme } })),

        register: async (name, email, password) => {
          const em = email.trim().toLowerCase();
          if (cloudEnabled) {
            const r = await cloudSignUp(name.trim(), em, password);
            if (r.kind === "session") return (await get().adoptCloudUser(r.user)) === "ok" ? "ok" : "error";
            if (r.kind === "error") return r.network ? "offline" : "error";
            return r.kind;
          }
          if (Object.values(get().accounts).some((a) => a.email === em)) return "exists";
          const salt = newId();
          const acc: Account = { id: newId(), name: name.trim(), email: em, salt, passHash: await hashPassword(password, salt), guest: false, createdAt: Date.now() };
          set((s) => ({ accounts: { ...s.accounts, [acc.id]: acc }, data: { ...s.data, [acc.id]: emptyUserData(acc.name) }, currentId: acc.id }));
          return "ok";
        },
        login: async (email, password) => {
          const em = email.trim().toLowerCase();
          const legacy = Object.values(get().accounts).find((a) => a.email === em && !a.cloud && a.salt);
          const legacyOk = !!legacy && (await hashPassword(password, legacy.salt!)) === legacy.passHash;
          const loginLocal = (acc: Account) => set((s) => ({ currentId: acc.id, data: s.data[acc.id] ? s.data : { ...s.data, [acc.id]: emptyUserData(acc.name) } }));
          if (cloudEnabled) {
            const r = await cloudSignIn(em, password);
            if (r.kind === "session") {
              if ((await get().adoptCloudUser(r.user)) === "ok") return "ok";
              await cloudSignOut();
              return "offline";
            }
            if (r.kind === "error") {
              if (legacyOk) return loginLocal(legacy!), "ok";
              return r.network ? "offline" : "error";
            }
            // No cloud account yet: an account created on this device before cloud sync moves to the cloud.
            if (legacyOk) {
              const up = await cloudSignUp(legacy!.name, em, password);
              if (up.kind === "session") return (await get().adoptCloudUser(up.user)) === "ok" ? "ok" : (loginLocal(legacy!), "ok");
              if (up.kind === "exists") return "wrong";
              loginLocal(legacy!);
              return "ok";
            }
            return "wrong";
          }
          const acc = legacy;
          if (!acc || !acc.salt || (await hashPassword(password, acc.salt)) !== acc.passHash) return "wrong";
          set((s) => ({ currentId: acc.id, data: s.data[acc.id] ? s.data : { ...s.data, [acc.id]: emptyUserData(acc.name) } }));
          return "ok";
        },
        finishGoogleRedirect: async () => {
          const r = await cloudGoogleRedirectResult();
          if (!r) return null;
          if (r.kind === "session") {
            if ((await get().adoptCloudUser(r.user)) === "ok") return "ok";
            await cloudSignOut();
            return "offline";
          }
          if (r.kind === "error") return r.network ? "offline" : "error";
          return r.kind === "redirecting" ? null : r.kind;
        },
        loginWithGoogle: async () => {
          const r = await cloudSignInWithGoogle();
          if (r.kind === "session") {
            if ((await get().adoptCloudUser(r.user)) === "ok") return "ok";
            await cloudSignOut();
            return "offline";
          }
          if (r.kind === "error") return r.network ? "offline" : "error";
          return r.kind;
        },
        continueAsGuest: (name) => {
          const existing = Object.values(get().accounts).find((a) => a.guest);
          if (existing) {
            set({ currentId: existing.id });
            return;
          }
          const acc: Account = { id: newId(), name: name.trim() || "Guest", guest: true, createdAt: Date.now() };
          set((s) => ({ accounts: { ...s.accounts, [acc.id]: acc }, data: { ...s.data, [acc.id]: emptyUserData(acc.name) }, currentId: acc.id }));
        },
        adoptCloudUser: async (user) => {
          const id = user.id;
          const email = (user.email ?? "").toLowerCase();
          const meta = { name: user.name };
          const s = get();
          const local = s.data[id];
          const remote = await loadState(id);
          // Without the cloud copy we must not create a new one (it would overwrite real progress).
          if (remote === "error" && !local) return "error";
          const legacy = Object.values(s.accounts).find((a) => !a.cloud && !a.guest && a.email === email);
          const guest = s.currentId && s.accounts[s.currentId]?.guest ? s.accounts[s.currentId] : undefined;
          let data: UserData;
          let upload = false;
          const dropped: string[] = [];
          if (remote && remote !== "error" && (!local || remote.updatedAt >= (local.updatedAt ?? 0))) data = remote.data;
          else if (local) {
            data = local;
            upload = remote !== "error";
          } else if (legacy && s.data[legacy.id]) {
            data = structuredClone(s.data[legacy.id]);
            dropped.push(legacy.id);
            upload = true;
          } else if (guest && s.data[guest.id]) {
            // A guest creating an account keeps everything learned so far.
            data = structuredClone(s.data[guest.id]);
            if (meta.name) data.profile.name = meta.name;
            dropped.push(guest.id);
            upload = true;
          } else {
            data = emptyUserData(meta.name || legacy?.name || email.split("@")[0] || "Learner");
            upload = true;
          }
          const acc: Account = { id, name: data.profile.name, email, guest: false, cloud: true, createdAt: s.accounts[id]?.createdAt ?? Date.now() };
          set((st) => {
            const accounts = { ...st.accounts, [id]: acc };
            const all = { ...st.data, [id]: data };
            for (const d of dropped) {
              delete accounts[d];
              delete all[d];
            }
            return { accounts, data: all, currentId: id, sync: { status: remote === "error" ? "offline" : "synced", at: Date.now() } };
          });
          if (upload) await flushSync(true);
          return "ok";
        },
        logout: async () => {
          const s = get();
          const id = s.currentId;
          if (id && s.accounts[id]?.cloud) {
            const saved = await flushSync();
            await cloudSignOut();
            // Progress is in the cloud: remove the copy on this device (unless it could not be uploaded yet).
            set((st) => {
              if (!saved) return { currentId: undefined, sync: { status: "off" } };
              const accounts = { ...st.accounts };
              const data = { ...st.data };
              delete accounts[id];
              delete data[id];
              return { accounts, data, currentId: undefined, sync: { status: "off" } };
            });
            return;
          }
          set({ currentId: undefined });
        },
        deleteAccount: async (askPassword = () => null) => {
          const s = get();
          const id = s.currentId;
          if (!id) return "error";
          if (s.accounts[id]?.cloud) {
            const r = await cloudDeleteAccount(askPassword);
            if (r !== "ok") return r;
          }
          set((st) => {
            const accounts = { ...st.accounts };
            const data = { ...st.data };
            delete accounts[id];
            delete data[id];
            return { accounts, data, currentId: undefined, sync: { status: "off" } };
          });
          return "ok";
        },

        update: (fn) => mutate(fn),
        addXP: (n) => mutate((d) => gainXP(d, n)),
        addStudyTime: (seconds) =>
          mutate((d) => {
            day(d).seconds += Math.max(0, Math.round(seconds));
          }),

        recordAnswer: (ex, correct, source) =>
          mutate((d) => {
            const sk = (d.skillStats[ex.skill] ??= { c: 0, t: 0 });
            sk.t++;
            if (correct) sk.c++;
            if (ex.tag) {
              const tg = (d.tagStats[ex.tag] ??= { c: 0, t: 0 });
              tg.t++;
              if (correct) tg.c++;
            }
            const today = day(d);
            today.total++;
            if (correct) today.correct++;
            d.mistakes = d.mistakes.filter((m) => m.exId !== ex.id);
            if (!correct) {
              d.mistakes.push({ exId: ex.id, source, skill: ex.skill, tag: ex.tag, at: Date.now() });
              if (d.mistakes.length > 120) d.mistakes.splice(0, d.mistakes.length - 120);
            }
            // Exercise results feed spaced repetition for the words involved.
            for (const v of ex.vocab ?? []) {
              const card = d.srs[v] ?? newCard(v);
              // Avoid over-scheduling: only grade if the card is new or due, or on a failure.
              if (card.reps === 0 || card.due <= Date.now() || !correct) d.srs[v] = review(card, correct ? 3 : 1);
            }
          }),

        introduceWords: (ids) =>
          mutate((d) => {
            for (const id of ids) d.srs[id] ??= newCard(id);
          }),

        reviewCard: (id, grade) =>
          mutate((d) => {
            d.srs[id] = review(d.srs[id] ?? newCard(id), grade);
            d.reviewsCount++;
            day(d).reviews++;
            gainXP(d, grade === 1 ? 1 : 2);
          }),

        completeLesson: (id, score, xp) =>
          mutate((d) => {
            const p = (d.lessons[id] ??= { completed: false, best: 0, attempts: 0 });
            const first = !p.completed;
            p.attempts++;
            p.best = Math.max(p.best, score);
            p.completed = true;
            p.completedAt ??= Date.now();
            if (score >= 0.999) p.perfect = true;
            day(d).lessons++;
            // Full XP the first time, a smaller review reward afterwards.
            gainXP(d, first ? xp : Math.round(xp / 3));
          }),

        completeTest: (id, score, passed, xp) =>
          mutate((d) => {
            const r = (d.tests[id] ??= { best: 0, last: 0, passed: false, attempts: 0, at: 0 });
            const firstPass = passed && !r.passed;
            r.attempts++;
            r.last = score;
            r.best = Math.max(r.best, score);
            r.passed ||= passed;
            r.at = Date.now();
            gainXP(d, firstPass ? xp : Math.round(xp / 4));
          }),

        applyPlacement: (units, score) =>
          mutate((d) => {
            d.placementUnits = Array.from(new Set([...d.placementUnits, ...units]));
            d.tests["placement"] = { best: score, last: score, passed: true, attempts: (d.tests["placement"]?.attempts ?? 0) + 1, at: Date.now() };
            gainXP(d, 10);
          }),

        completeScenario: (id, roleplay) =>
          mutate((d) => {
            const s = (d.scenarios[id] ??= { completed: false, roleplays: 0, at: 0 });
            const first = !s.completed;
            s.completed = true;
            s.at = Date.now();
            if (roleplay) s.roleplays++;
            day(d).scenarios++;
            gainXP(d, first ? 25 : 8);
          }),

        recordSpeaking: () =>
          mutate((d) => {
            d.speakingCount++;
            day(d).speaking++;
            gainXP(d, 2);
          }),

        toggleFavorite: (id) =>
          mutate((d) => {
            d.favorites = d.favorites.includes(id) ? d.favorites.filter((x) => x !== id) : [...d.favorites, id];
          }),

        claimChallenge: (cid) =>
          mutate((d) => {
            const key = `${weekKey()}:${cid}`;
            const c = CHALLENGES.find((x) => x.id === cid);
            if (!c || d.challengesClaimed[key] || c.value(d) < c.target) return;
            d.challengesClaimed[key] = Date.now();
            gainXP(d, c.bonus);
          }),

        resetProgress: () => {
          const id = get().currentId;
          if (!id) return;
          const prev = get().data[id];
          const fresh = emptyUserData(prev.profile.name);
          fresh.profile = { ...prev.profile };
          fresh.settings = { ...prev.settings };
          fresh.updatedAt = Date.now();
          set((s) => ({ data: { ...s.data, [id]: fresh } }));
        },

        pushToast: (t) => set((s) => ({ toasts: [...s.toasts, { ...t, id: newId() }] })),
        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      };
    },
    {
      name: "turkish-academy-v1",
      version: 1,
      // Rehydrated on the client in <Providers> so server and first client render match.
      skipHydration: true,
      storage: createJSONStorage(() => storage),
      partialize: (s) => ({ prefs: s.prefs, accounts: s.accounts, data: s.data, currentId: s.currentId }),
    },
  ),
);

/** Current learner data (undefined while logged out). */
export function useUser(): UserData | undefined {
  return useStore((s) => (s.currentId ? s.data[s.currentId] : undefined));
}

export function useAccount(): Account | undefined {
  return useStore((s) => (s.currentId ? s.accounts[s.currentId] : undefined));
}

/* ─────────── Cloud sync (only for cloud accounts) ─────────── */

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;
let applyingRemote = false;

const cloudId = () => {
  const s = useStore.getState();
  return s.currentId && s.accounts[s.currentId]?.cloud ? s.currentId : undefined;
};

/** Uploads the current learner's progress now. Resolves true when the cloud copy is up to date. */
export async function flushSync(force = false): Promise<boolean> {
  clearTimeout(saveTimer);
  const id = cloudId();
  if (!id) return true;
  if (!dirty && !force) return true;
  const data = useStore.getState().data[id];
  if (!data) return true;
  dirty = false;
  useStore.setState({ sync: { status: "saving", at: useStore.getState().sync.at } });
  const ok = await saveState(id, data);
  if (cloudId() !== id) return ok;
  if (ok) useStore.setState({ sync: { status: "synced", at: Date.now() } });
  else {
    dirty = true;
    useStore.setState({ sync: { status: "offline", at: useStore.getState().sync.at } });
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => void flushSync(), 30_000);
  }
  return ok;
}

/** Downloads the cloud copy if another device saved something newer. */
export async function pullSync(): Promise<void> {
  const id = cloudId();
  if (!id) return;
  const remote = await loadState(id);
  if (cloudId() !== id) return;
  if (remote === "error") {
    useStore.setState({ sync: { status: "offline", at: useStore.getState().sync.at } });
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => void pullSync(), 30_000);
    return;
  }
  const local = useStore.getState().data[id];
  if (remote && (!local || remote.updatedAt > (local.updatedAt ?? 0))) {
    applyingRemote = true;
    useStore.setState((s) => ({ data: { ...s.data, [id]: remote.data }, sync: { status: "synced", at: Date.now() } }));
    applyingRemote = false;
    dirty = false;
  } else if (!remote || (local && remote.updatedAt < (local.updatedAt ?? 0))) {
    await flushSync(true);
  } else useStore.setState({ sync: { status: "synced", at: Date.now() } });
}

if (typeof window !== "undefined" && cloudEnabled) {
  useStore.subscribe((s, prev) => {
    const id = cloudId();
    if (!id || applyingRemote || s.data[id] === prev.data[id] || s.currentId !== prev.currentId) return;
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void flushSync(), 1500);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flushSync();
    else void pullSync();
  });
  // Back online: upload pending changes, then compare with the cloud copy (also covers changes made before a reload).
  window.addEventListener("online", () => void flushSync().then(() => pullSync()));
}
