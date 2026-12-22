import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--afb-paper)",
        paper: "var(--afb-paper)",
        band: "var(--afb-band)",
        raised: "var(--afb-raised)",
        navy: "var(--afb-ink)",
        "navy-soft": "var(--afb-panel)",
        "dark-band": "var(--afb-dark)",
        cobalt: {
          DEFAULT: "var(--afb-blue)",
          hover: "var(--afb-hover)",
          press: "var(--afb-press)",
        },
        // Map legacy teal classes onto the approved cobalt blue token so all inner pages stay consistent
        teal: {
          DEFAULT: "var(--afb-blue)",
          dark: "var(--afb-hover)",
          soft: "var(--afb-band)",
        },
        gold: {
          DEFAULT: "var(--afb-star-light)",
          dark: "var(--afb-star-dark)",
          soft: "var(--afb-band)",
        },
        ink: "var(--afb-ink)",
        muted: "var(--afb-body)",
        line: "var(--afb-divider)",
        "control-border": "var(--afb-control-border)",
        "on-dark": "var(--afb-on-dark)",
        "accent-dark": "var(--afb-accent-dark)",
      },
      fontFamily: {
        sans: ["var(--font-public-sans)", "system-ui", "-apple-system", "sans-serif"],
        heading: ["var(--font-archivo)", "var(--font-public-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        btn: "10px",
        card: "14px",
      },
      boxShadow: {
        "card-hover": "0 8px 24px -10px rgba(16, 32, 68, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
