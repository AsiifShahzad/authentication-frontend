export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        primary: "#0066CC",
        "primary-hover": "#0052A3",
        secondary: "#00B4A6",
        danger: "#D32F2F",
        warning: "#F57C00",
        "text-main": "#1C1C1C",
        "text-muted": "#666666",
        "text-light": "#999999",
        border: "#E0E0E0",
      },
    },
  },
  plugins: [],
}