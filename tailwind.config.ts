import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Themed: these follow the nearest .theme-ivory / .theme-ink scope
        bg: v("bg"),
        raise: v("raise"),
        fg: v("fg"),
        muted: v("muted"),
        accent: v("accent"),
        // Fixed
        ink: "#0b0a08",
        ivory: "#f4eee3",
        champagne: "#cfb27c",
        velvet: "#4a0a1c",
      },
      fontFamily: {
        display: ['"Bodoni Moda Variable"', "Didot", "Georgia", "serif"],
        sans: ['"Manrope Variable"', "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
      maxWidth: { site: "1440px" },
    },
  },
  plugins: [
    // Scroll-film layouts exist only when motion is allowed (html.motion-ok, set before first
    // paint in layout.tsx). Without it every section keeps its plain, readable flow.
    plugin(({ addVariant }) => {
      addVariant("film", ".motion-ok &");
      addVariant("fine", "@media (hover: hover) and (pointer: fine)");
    }),
  ],
} satisfies Config;
