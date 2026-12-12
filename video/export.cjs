// video/index.html を1コマずつ撮って、TikTok 用の MP4（1080×1920・30fps・15秒）にする
// 使い方: node video/export.cjs [出力先]
// 必要なもの: playwright（Chromium つき）と ffmpeg
// 社内プロキシなどを通すときは PW_PROXY=http://host:port を指定する
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const FPS = 30;
const SECONDS = 15;
const out = path.resolve(process.argv[2] || path.join(__dirname, 'mago-oiwai-15s.mp4'));
const page = pathToFileURL(path.join(__dirname, 'index.html')).href + '?export';

(async () => {
  const ffmpeg = spawn(process.env.FFMPEG || 'ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
    '-r', String(FPS), '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const proxy = process.env.PW_PROXY ? { server: process.env.PW_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
  const browser = await chromium.launch({ proxy });
  const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  tab.on('pageerror', (e) => errors.push(e.message));

  await tab.goto(page);
  await tab.evaluate(() => window.__ready);
  const fontOk = await tab.evaluate(() => document.fonts.check('700 40px "BIZ UDPGothic"', 'お祝い'));
  if (!fontOk) console.warn('注意: BIZ UDPゴシックが読み込めていません（ネットにつながっているか確認）');

  for (let i = 0; i < FPS * SECONDS; i++) {
    await tab.evaluate((t) => window.__seek(t), i / FPS);
    const png = await tab.screenshot({ type: 'png' });
    if (!ffmpeg.stdin.write(png)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  }
  ffmpeg.stdin.end();
  const code = await new Promise((r) => ffmpeg.on('close', r));
  await browser.close();

  if (errors.length) console.warn('ページのエラー:', errors);
  if (code !== 0) {
    console.error('ffmpeg が失敗しました');
    process.exit(1);
  }
  console.log('書き出しました:', out);
})();
