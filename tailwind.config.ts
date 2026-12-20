import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // RGB CSS variables so opacity modifiers (e.g. bg-ink/55, text-mist/80) adapt in both Dark and Light mode
        ink: "rgb(var(--rgb-ink) / <alpha-value>)",
        navy: "rgb(var(--rgb-slate2) / <alpha-value>)",
        slate2: "rgb(var(--rgb-slate2) / <alpha-value>)",
        mist: "rgb(var(--rgb-mist) / <alpha-value>)",
        dim: "rgb(var(--rgb-dim) / <alpha-value>)",
        gold: "rgb(var(--rgb-gold) / <alpha-value>)",
        amber: "#e8a317",
        wave: "rgb(var(--rgb-wave) / <alpha-value>)",
        teal: "#0e7c86",
        "slate-brand": "#5b6770",
        bg: "var(--bg)",
        "bg-alt": "var(--bg-alt)",
        fg: "var(--fg)",
        muted: "var(--muted)",
        card: "var(--card)",
        "card-strong": "var(--card-strong)",
        line: "var(--border)",
        accent: "var(--accent)",
        "accent-strong": "var(--accent-strong)",
        highlight: "var(--highlight)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-et)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-poppins)", "var(--font-inter)", "var(--font-et)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "var(--font-et)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "1.5rem",
        control: "0.875rem",
      },
      keyframes: {
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-16px)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "eq-bar": {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.95)", opacity: "0.7" },
          "70%": { transform: "scale(1.25)", opacity: "0" },
          "100%": { transform: "scale(1.25)", opacity: "0" },
        },
      },
      animation: {
        "float-slow": "float-slow 9s ease-in-out infinite",
        "fade-up": "fade-up 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) forwards",
        "eq-1": "eq-bar 0.8s ease-in-out infinite",
        "eq-2": "eq-bar 0.6s ease-in-out 0.15s infinite",
        "eq-3": "eq-bar 0.9s ease-in-out 0.3s infinite",
        "eq-4": "eq-bar 0.7s ease-in-out 0.1s infinite",
        marquee: "marquee 20s linear infinite",
        shimmer: "shimmer 6s linear infinite",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.24, 0, 0.38, 1) infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
