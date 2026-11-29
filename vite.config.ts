import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * 書体は「画面で使う文字だけ」を取り寄せる。
 * 日本語の書体を丸ごと読むと数MBになり、会場の混んだ回線では遅い。
 * src の中の日本語を集めて Google Fonts の text= に渡し、小さく抑える。
 *   見出し … しっぽり明朝 B1
 *   本文   … Zen角ゴシック New
 *   数字と欧文の添え書き … Fraunces
 * 文字を足したら、次の起動・書き出しで自動的に含まれる。
 * 取り寄せに失敗しても、端末の書体（ヒラギノなど）で表示される。
 */
function collectSourceText(dir: string): string {
  let out = ''
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out += collectSourceText(p)
    else if (/\.(ts|tsx)$/.test(name)) out += readFileSync(p, 'utf8')
  }
  return out
}

function displayGlyphs(): string {
  const src = collectSourceText(join(process.cwd(), 'src'))
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
  const set = new Set<string>()
  for (const ch of src) {
    const code = ch.codePointAt(0) ?? 0
    // かな・漢字・全角の記号だけ（英数字は別に足す）
    if (code >= 0x3000 && code <= 0x9fff) set.add(ch)
    else if (code >= 0xff00 && code <= 0xffef) set.add(ch)
  }
  return Array.from(set).sort().join('')
}

function fontSubset(): Plugin {
  return {
    name: 'xsr-font-subset',
    transformIndexHtml(html) {
      const glyphs = displayGlyphs()
      let ascii = ''
      for (let c = 0x20; c <= 0x7e; c++) ascii += String.fromCharCode(c)
      const display = encodeURIComponent(glyphs + '0123456789ABab')
      const body = encodeURIComponent(glyphs + ascii)
      const latin = encodeURIComponent(ascii)
      const links = [
        '<link rel="preconnect" href="https://fonts.googleapis.com" />',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
        `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@700&display=swap&text=${display}" />`,
        `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap&text=${body}" />`,
        `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,500&display=swap&text=${latin}" />`,
      ].join('\n    ')
      return html.replace('<!--FONT_LINK-->', links)
    },
  }
}

export default defineConfig({
  plugins: [react(), fontSubset()],
  server: { host: true },
})
