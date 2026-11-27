import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: "#E98A94",
          cream: "#FDF1EC",
          mint: "#D5ECE3",
          brown: "#6B4032",
          green: "#1F9D5C",
        },
      },
    },
  },
  plugins: [],
};
export default config;