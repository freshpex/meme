/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FF4081", // vibrant pink
        secondary: "#9C27B0", // purple
        accent: "#FFC107", // amber/gold
        dark: "#292929", // near black
        light: "#FAFAFA", // near white
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Bangers', 'cursive'],
      },
    },
  },
  plugins: [],
}

