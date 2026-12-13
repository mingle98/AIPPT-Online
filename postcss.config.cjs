module.exports = {
  plugins: {
    tailwindcss: {},
    // 不启用 autoprefixer：reveal.js 自带的旧版主题 CSS 会触发大量
    // "Gradient has outdated direction syntax" 警告，现代浏览器无需前缀
  },
}
