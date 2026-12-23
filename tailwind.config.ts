import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        "surface-2": token("surface-2"),
        ink: token("ink"),
        muted: token("muted"),
        line: { DEFAULT: token("line"), strong: token("line-strong") },
        brand: { DEFAULT: token("brand"), soft: token("brand-soft"), ink: token("brand-ink") },
        cobalt: { DEFAULT: token("cobalt"), soft: token("cobalt-soft"), ink: token("cobalt-ink") },
        accent: { DEFAULT: token("accent"), soft: token("accent-soft"), ink: token("accent-ink") },
        gold: { DEFAULT: token("gold"), soft: token("gold-soft"), ink: token("gold-ink"), deep: token("gold-deep") },
        good: { DEFAULT: token("good"), soft: token("good-soft"), ink: token("good-ink") },
        bad: { DEFAULT: token("bad"), soft: token("bad-soft"), ink: token("bad-ink") },
        pink: { DEFAULT: token("pink"), soft: token("pink-soft"), ink: token("pink-ink") },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
      },
      borderRadius: { xl: "0.9rem", "2xl": "1.25rem", "3xl": "1.75rem" },
      boxShadow: {
        card: "0 1px 2px rgb(var(--shadow) / 0.06), 0 8px 24px -12px rgb(var(--shadow) / 0.18)",
        lift: "0 2px 4px rgb(var(--shadow) / 0.08), 0 18px 40px -18px rgb(var(--shadow) / 0.35)",
        press: "0 4px 0 0 rgb(var(--brand-ink) / 0.9)",
        edge: "0 4px 0 0 rgb(var(--line-strong))",
      },
      keyframes: {
        shake: { "0%,100%": { transform: "translateX(0)" }, "20%,60%": { transform: "translateX(-6px)" }, "40%,80%": { transform: "translateX(6px)" } },
        bob: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        pawWave: { "0%,100%": { transform: "rotate(-11deg)" }, "50%": { transform: "rotate(11deg)" } },
        pawHi: { "0%,62%,100%": { transform: "rotate(0deg)" }, "68%,80%": { transform: "rotate(-11deg)" }, "74%,86%": { transform: "rotate(11deg)" } },
        tailArt: { "0%,100%": { transform: "rotate(-4deg)" }, "50%": { transform: "rotate(5deg)" } },
        tassel: { "0%,100%": { transform: "rotate(-6deg)" }, "50%": { transform: "rotate(8deg)" } },
        breathe: { "0%,100%": { transform: "scale(1, 1)" }, "50%": { transform: "scale(1.015, 1.035)" } },
        ear: { "0%,86%,100%": { transform: "rotate(0deg)" }, "89%": { transform: "rotate(-12deg)" }, "92%": { transform: "rotate(4deg)" }, "95%": { transform: "rotate(-6deg)" } },
        twinkle: { "0%,100%": { transform: "scale(1)", opacity: "1" }, "50%": { transform: "scale(0.6)", opacity: "0.6" } },
        loader: { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(300%)" } },
        wave: { "0%,100%": { transform: "rotate(0deg)" }, "50%": { transform: "rotate(-18deg)" } },
        tail: { "0%,100%": { transform: "rotate(0deg)" }, "50%": { transform: "rotate(8deg)" } },
        blink: { "0%,92%,100%": { transform: "scaleY(1)" }, "96%": { transform: "scaleY(0.1)" } },
      },
      animation: { shake: "shake 0.4s ease-in-out", bob: "bob 1.6s ease-in-out infinite", blink: "blink 4.5s infinite" },
    },
  },
  plugins: [],
} satisfies Config;
