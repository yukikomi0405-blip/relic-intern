/** LINE で文章を送る画面を開く URL */
export function lineShareUrl(text: string): string {
  return 'https://line.me/R/share?text=' + encodeURIComponent(text)
}
