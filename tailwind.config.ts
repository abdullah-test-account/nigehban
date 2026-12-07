import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#071426", 900: "#0B1F3A", 800: "#0F2A4A", 700: "#16365E", 600: "#1E4472" },
        brand: { DEFAULT: "#0E7C6B", dark: "#0A5F53", light: "#E6F4F1" },
        paper: "#F6F7F9",
        line: "#E3E7EC",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: { md: "8px", lg: "10px" },
      boxShadow: { card: "0 1px 2px rgba(11,31,58,0.06), 0 1px 3px rgba(11,31,58,0.08)" },
    },
  },
  plugins: [],
};
export default config;
