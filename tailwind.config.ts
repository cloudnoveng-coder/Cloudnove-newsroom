import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0E12",
        panel: "#111820",
        panel2: "#161F29",
        line: "#232E3A",
        amber: "#E8A33D",
        wire: "#4A90D9",
        ash: "#8A94A0",
        paper: "#E9EDF1",
        up: "#3DDC84",
        down: "#E85D5D"
      },
      fontFamily: {
        display: ["var(--font-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"]
      },
      keyframes: {
        sweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" }
        },
        pulse2: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.35" }
        }
      },
      animation: {
        sweep: "sweep 6s linear infinite",
        pulse2: "pulse2 2s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
export default config;
