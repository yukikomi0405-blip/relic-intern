// 画面の設定（文字の大きさ）。データではないので repository とは分ける
export type FontSize = 'normal' | 'large'
const KEY = 'mago:font-size'

export function loadFontSize(): FontSize {
  try {
    return localStorage.getItem(KEY) === 'large' ? 'large' : 'normal'
  } catch {
    return 'normal'
  }
}

export function saveFontSize(size: FontSize): void {
  try {
    localStorage.setItem(KEY, size)
  } catch {
    // 保存できなくても動かす
  }
}

export function applyFontSize(size: FontSize): void {
  document.documentElement.classList.toggle('text-large', size === 'large')
}
