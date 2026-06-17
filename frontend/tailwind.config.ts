import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#2463eb",
          yellow: "#ffd94d",
          ink: "#152238",
          coral: "#f45b69",
          mint: "#26b99a"
        }
      },
      boxShadow: {
        soft: "0 14px 40px rgba(21, 34, 56, 0.10)"
      },
      animation: {
        shimmer: "shimmer 1.4s infinite linear",
        float: "float 5s ease-in-out infinite"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-700px 0" },
          "100%": { backgroundPosition: "700px 0" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
