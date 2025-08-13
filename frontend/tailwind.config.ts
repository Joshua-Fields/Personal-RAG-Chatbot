import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(216 34% 17%)",
        background: "hsl(222 47% 6%)",
        foreground: "hsl(210 40% 98%)",
        card: "hsl(222 47% 8%)",
        muted: "hsl(217 33% 17%)",
        primary: { DEFAULT: "hsl(262 83% 58%)" }
      },
      borderRadius: { xl: "1rem" }
    }
  },
  plugins: []
}
export default config
