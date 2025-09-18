/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable dark mode with class strategy
  theme: {
    extend: {
      colors: {
        primary: "#FF4081", // vibrant pink
        secondary: "#9C27B0", // purple
        accent: "#FFC107", // amber/gold
        dark: "#292929", // dark background color
        light: "#FAFAFA", // light background color
        darkText: "#FAFAFA", // light text color for dark mode
        lightText: "#292929", // dark text color for light mode
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Bangers', 'cursive'],
      },
    },
  },
  plugins: [],
}

