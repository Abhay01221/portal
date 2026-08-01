import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design system — fixed palette
        primary: {
          DEFAULT: "#EF4444", // Coral Red
          foreground: "#FFFFFF",
          hover: "#DC2626",
          light: "#FEF2F2",
        },
        background: {
          DEFAULT: "#FFFFFF",
          secondary: "#F9FAFB",
          card: "#F3F4F6",
        },
        text: {
          primary: "#111827",
          secondary: "#6B7280",
        },
        border: {
          DEFAULT: "#E5E7EB",
        },
        // Status colors
        status: {
          paid: "#10B981",
          partial: "#F59E0B",
          overdue: "#EF4444",
          upcoming: "#3B82F6",
          pending: "#6B7280",
          waived: "#8B5CF6",
        },
      },
      borderRadius: {
        "2xl": "20px",
        "3xl": "24px",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Inter",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px 0 rgba(0,0,0,0.04)",
        "card-hover":
          "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -1px rgba(0,0,0,0.04)",
        glass: "0 8px 32px 0 rgba(31,38,135,0.06)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
