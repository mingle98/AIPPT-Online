/**
 * Reveal.js 主题样式表（构建时以字符串打包，运行时按需注入 <style>）。
 * 这样切换主题完全离线可用，不依赖任何 CDN。
 */
import white from 'reveal.js/dist/theme/white.css?inline'
import black from 'reveal.js/dist/theme/black.css?inline'
import beige from 'reveal.js/dist/theme/beige.css?inline'
import blood from 'reveal.js/dist/theme/blood.css?inline'
import dracula from 'reveal.js/dist/theme/dracula.css?inline'
import league from 'reveal.js/dist/theme/league.css?inline'
import moon from 'reveal.js/dist/theme/moon.css?inline'
import night from 'reveal.js/dist/theme/night.css?inline'
import serif from 'reveal.js/dist/theme/serif.css?inline'
import simple from 'reveal.js/dist/theme/simple.css?inline'
import sky from 'reveal.js/dist/theme/sky.css?inline'
import solarized from 'reveal.js/dist/theme/solarized.css?inline'

export const revealThemes = {
  white,
  black,
  beige,
  blood,
  dracula,
  league,
  moon,
  night,
  serif,
  simple,
  sky,
  solarized,
} as const

export type RevealThemeName = keyof typeof revealThemes
