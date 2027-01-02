/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["DM Sans", "sans-serif"], display: ["Manrope", "sans-serif"] },
      colors: {
        ink: "#20231f",
        paper: "#f4f3ef",
        muted: "#858981",
        lime: "#d5f36a",
        forest: "#284b3e",
        orange: "#f0784b",
      },
      boxShadow: { soft: "0 14px 45px rgba(30,38,31,.07)" },
    },
  },
  plugins: [],
};
