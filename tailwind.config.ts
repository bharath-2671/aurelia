import type { Config } from "tailwindcss";

/**
 * Aurelia design tokens — "a private sky."
 * The palette is a dawn gradient: deep indigo/plum night dissolving into a
 * warm first-light peach horizon. Feminine through warmth and softness,
 * elegant through restraint. Glass surfaces float over the living sky.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Night end of the gradient
        night: {
          900: "#1A1530", // deepest indigo-plum
          800: "#241B45",
          700: "#322459",
          600: "#43306E",
        },
        // First-light / horizon warmth
        dawn: {
          500: "#7C5BC9", // soft violet
          400: "#B98AD9", // orchid
          300: "#F3A6C0", // rose
          200: "#FFC9A3", // peach
          100: "#FFE8D2", // warm cream light
        },
        // Accent — aurora teal, the one cool counterpoint
        aurora: {
          DEFAULT: "#5FE3C8",
          soft: "#9FF0E0",
        },
        // Text on dark sky
        moon: {
          DEFAULT: "#FBF7FF",
          muted: "#CDBFE6",
          faint: "#9385B0",
        },
      },
      fontFamily: {
        // Display: characterful, used with restraint for greetings & headings.
        display: ["var(--font-display)", "Georgia", "serif"],
        // Body: warm, highly readable sans.
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Intentional type scale
        "display-xl": ["3.5rem", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-lg": ["2.5rem", { lineHeight: "1.1", letterSpacing: "-0.015em" }],
        "display-md": ["1.875rem", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "title": ["1.25rem", { lineHeight: "1.3", letterSpacing: "-0.005em" }],
        "body": ["1rem", { lineHeight: "1.6" }],
        "caption": ["0.8125rem", { lineHeight: "1.4", letterSpacing: "0.01em" }],
      },
      spacing: {
        // 4px base unit scale (named for clarity)
        "xs": "0.25rem",
        "sm": "0.5rem",
        "md": "1rem",
        "lg": "1.5rem",
        "xl": "2rem",
        "2xl": "3rem",
        "3xl": "4rem",
      },
      borderRadius: {
        "glass": "1.5rem",
        "pill": "9999px",
      },
      boxShadow: {
        "glass": "0 8px 32px rgba(26, 21, 48, 0.37)",
        "glow": "0 0 40px rgba(95, 227, 200, 0.25)",
        "lift": "0 12px 40px rgba(124, 91, 201, 0.3)",
      },
      backdropBlur: {
        glass: "20px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "drift": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "scale-in": "scale-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "drift": "drift 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
