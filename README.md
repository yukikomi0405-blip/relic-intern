# まごのお祝い帳

孫の学校生活に合わせて、**話すきっかけ**と**応援の贈り物**を提案する、祖父母向けの Web アプリのプロトタイプです。

- 企画書：[docs/企画書.md](docs/企画書.md)
- アプリ作成の指示書：[docs/指示書.md](docs/指示書.md)

## 検証したいこと

祖父母5人に1週間使ってもらい、3人以上が、アプリを見たあとに「孫へ連絡する」か「贈り物を贈る」のどちらかを1回以上したら当たり。
結果は、検証用ページ（`/log`）を祖父母に見せてもらって確かめます。

## 動かし方

```bash
npm install
```

```bash
npm run dev
```

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発用サーバーを起動する |
| `npm run build` | 公開用のファイルを `dist/` に作る |
| `npm test` | テストを実行する |
| `npm run lint` | コードの書き方を確認する |

公開するときは、どの URL でも `index.html` を返す設定（SPA のリライト）が必要です。画面の切りかえに react-router-dom の BrowserRouter を使っているためです。

## ページ構成

| URL | 画面 | 内容 |
| --- | --- | --- |
| `/` | ホーム | 孫ごとのカード。学年と今の話題、メモの一言、ボタン2つ（応援の贈り物を見る／電話や贈り物を記録する）。初回は見本の孫が1人入る |
| `/add` | 孫の登録 | 呼び名と誕生日（年・月・日を選ぶ）。選ぶとすぐ学年が出る |
| `/grandchild/:id/edit` | 登録の変更 | 登録の変更と削除（確認ダイアログつき） |
| `/grandchild/:id/gifts` | 応援の贈り物 | いちばん大事な画面。「贈り物」「お金＋ひとこと」「お金のかからない応援」を1つずつ。ひとことを LINE で送れる |
| `/grandchild/:id/order?gift=0` | 手配のお申し込み | 試作。申し込んでも実際の注文はされない |
| `/grandchild/:id/record` | 記録 | 「孫と電話・LINEをした」「贈り物を贈った」を記録。聞いた話のメモ |
| `/log` | 検証用の記録 | ナビには出さない。当たりかどうかと、行動の回数（見本の分は数えない） |

## ファイル構成

```
src/
├── types.ts                 データの型（Grandchild / Memo / OrderRequest / Activity ほか）
├── data/topics.ts           話題と応援の贈り物のデータ（DB には入れない）
├── lib/
│   ├── repository.ts        保存と読み込み（今は localStorage）★Supabase に移すときに差し替える
│   ├── school.ts            学年の計算と、今の話題の選び方
│   ├── dates.ts             日付の計算（date-fns）
│   ├── sample.ts            初回の見本の孫
│   ├── verification.ts      検証の集計
│   ├── line.ts              LINE で送るリンク
│   ├── preferences.ts       文字の大きさの設定
│   └── __tests__/           テスト（vitest）
├── hooks/useGrandchild.ts   孫1人分のデータを読む
├── pages/                   画面（Home / GrandchildForm / Gifts / Order / Record / Log）
└── components/
    ├── ui/                  shadcn/ui の部品（Button / Card / Input / Dialog / Toast）
    └── Layout.tsx ほか       共通の部品
```

shadcn/ui の部品は、CLI を使わずに同じ形で手で置いています。

## Supabase に移すとき

差し替えるのは `src/lib/repository.ts` だけです。

- 画面は repository の関数（`listGrandchildren` / `createGrandchild` / `updateGrandchild` / `deleteGrandchild` / `listMemos` / `addMemo` / `deleteMemo` / `createOrderRequest` / `logActivity` / `listActivities` ほか）を通してしか保存・読み込みをしません
- どの関数も Promise を返す非同期関数なので、中身を Supabase の呼び出しに変えるだけで動きます
- テーブルは `src/types.ts` の型（`Grandchild` / `Memo` / `OrderRequest` / `Activity`）と同じ形で作ります。`user_id` は今は `null` です。ログインを入れたら、ここにユーザーの id を入れます
- 初回かどうかの印（`markInitialized`）は、端末ごとの情報なので localStorage のままでも構いません
- 話題と贈り物のデータ（`src/data/topics.ts`）は DB に移す必要はありません

## 話題の選び方

1. 誕生日が21日以内なら、誕生日の話題を出す
2. それ以外は、今の月と学年に合う話題のうち、優先度が一番高いものを出す（例：中3・高3の1〜2月は「受験本番」、中高生の6〜7月は「夏の大会」）
3. 話題に関係する種類のメモが半年以内にあれば、その話題の優先度を上げる
4. どれにも当てはまらなければ「最近どうしているか、聞いてみませんか」を出す

学年は、4月2日〜翌年4月1日生まれを同じ学年として計算します。
大会・文化祭・修学旅行の時期は学校によって違うため、画面に「時期は学校によって変わります」と添えています。

## シニア向けの工夫

- 文字は基本 20px、「大きく」で 24px。ボタンは高さ 60px 以上
- 1画面のボタンはできるだけ少なく。登録項目は呼び名と誕生日だけ
- 文字と背景のコントラスト比は 4.5 以上（WCAG 2.2 の AA 基準）
- 書体は、読みやすさを重視した BIZ UDPGothic

## 参考にした資料

- [学校教育法 第17条（e-Gov法令検索）](https://laws.e-gov.go.jp/law/322AC0000000026) … 小学校に入る年齢
- [年齢計算ニ関スル法律（e-Gov法令検索）](https://laws.e-gov.go.jp/law/135AC0000000050) … 早生まれの境目が4月1日になる理由
- [LINE URL スキーム（LINE Developers）](https://developers.line.biz/ja/docs/line-login/using-line-url-scheme/) … LINE で文章を送るリンク
- [WCAG 2.2（W3C）](https://www.w3.org/TR/WCAG22/) … 文字と背景のコントラスト比の基準
- [ウェブアクセシビリティ導入ガイドブック（デジタル庁）](https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook)
- [shadcn/ui](https://ui.shadcn.com/) … 画面の部品の形
