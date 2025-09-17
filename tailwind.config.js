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
        primary: {
          default: "#FF4081", // vibrant pink
          dark: "#FF4081", // adjust to a darker shade if needed
        },
        secondary: {
          default: "#9C27B0", // purple
          dark: "#9C27B0", // adjust to a darker shade if needed
        },
        accent: {
          default: "#FFC107", // amber/gold
          dark: "#FFC107", // adjust to a darker shade if needed
        },
        dark: {
          default: "#FAFAFA", // near white for light mode background
          dark: "#292929", // near black for dark mode background
        },
        light: {
          default: "#292929", // near black for light mode text
          dark: "#FAFAFA", // near white for dark mode text
        },
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Bangers', 'cursive'],
      },
    },
  },
  plugins: [require('tailwindcss-dark-mode')],
}

