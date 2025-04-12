/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#9E39BF", 
        "primary-2": "#F1E3F6",
      },
      fontFamily: {
        'sans': ['Poppins-Regular'],
        'medium': ['Poppins-Medium'],
        'semibold': ['Poppins-SemiBold'],
        'bold': ['Poppins-Bold'],
      },
    },
  },
  plugins: [],
};

