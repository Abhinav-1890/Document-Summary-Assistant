import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F1EFE8",
        "paper-dim": "#E7E4D9",
        ink: "#1B1A16",
        "ink-soft": "#57544A",
        rule: "#D3CFC0",
        accent: "#B23A2E",
        "accent-soft": "#E4C9C4",
        success: "#3F6B4A",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
