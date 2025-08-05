/** @type {import('tailwindcss').Config} */
module.exports = {
  plugins: ["@tailwindcss/postcss"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-fira)", "ui-monospace", "SFMono-Regular"],
      },
    },
  },
};
