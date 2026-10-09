/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  // 原站使用 data-theme 控制亮暗
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'eafont',
          'HarmonyOS_M',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'STHeiti',
          'WenQuanYi Micro Hei',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}
