// 話題と応援の贈り物のデータ（DB には入れない）
// 話題を増やすときは TOPICS に足す。贈り物は必ず3つで、
// 「贈り物（item）」「お金＋ひとこと（cash）」「お金のかからない応援（free）」を1つずつにする
import type { Grade, MemoCategory, Topic } from '@/types'

export const MEMO_CATEGORIES: { value: MemoCategory; label: string; example: string }[] = [
  { value: "club", label: "部活・スポーツ", example: "例：バスケ部に入った" },
  { value: "lesson", label: "習いごと", example: "例：ピアノの発表会がある" },
  { value: "study", label: "勉強・受験", example: "例：英検を受けるらしい" },
  { value: "likes", label: "好きなもの", example: "例：恐竜の本が好き" },
  { value: "event", label: "学校の行事", example: "例：文化祭で劇をする" },
  { value: "friends", label: "友だち", example: "例：仲のいい子ができた" },
  { value: "other", label: "その他", example: "例：背が伸びたらしい" }
]

// months: 出す月 / grades: 出す学年（"j3" のような学年か、"j" のような区分）
// priority: 大きいほど優先 / memoCategory: この種類のメモがあれば優先する
// questions: 後回しにした「聞いてみること」用のデータ（今は画面に出さない）
export const TOPICS: Topic[] = [
  {
    id: "exam", months: [1, 2], grades: ["j3", "h3"], priority: 9, memoCategory: "study",
    title: "受験本番の時期です",
    note: "成績や志望校のことは、本人から話すまで待ってあげると安心です。",
    questions: ["寒いけど、体調はどう？", "ちゃんと眠れている？", "終わったら何をしたい？"],
    gifts: [
      { type: "item", name: "合格祈願のお守り", price: "1,000円くらい", message: "いつも応援しているよ。体に気をつけてね。" },
      { type: "cash", name: "試験の日のお昼代（ひとことを添えて）", price: "1,000〜2,000円くらい", message: "試験の日は、好きなものを食べてね。" },
      { type: "free", name: "「終わったらごちそうするね」と約束する", price: null, message: "試験が終わったら、好きなものを食べに行こうね。" }
    ]
  },
  {
    id: "exam-prep", months: [10, 11, 12], grades: ["j3", "h3"], priority: 7, memoCategory: "study",
    title: "受験に向けて、がんばる時期です",
    note: "成績や志望校のことは、本人から話すまで待ってあげると安心です。",
    questions: ["体調はくずしていない？", "息ぬきは何をしているの？", "何か必要なものはある？"],
    gifts: [
      { type: "item", name: "夜食になるお菓子・カップスープ", price: "2,000〜3,000円くらい", message: "勉強の合間に食べてね。" },
      { type: "cash", name: "参考書代（ひとことを添えて）", price: "3,000〜5,000円くらい", message: "参考書代にしてね。応援しているよ。" },
      { type: "free", name: "電話で「無理しないでね」と声をかける", price: null, message: "がんばりすぎないでね。いつでも応援しているよ。" }
    ]
  },
  {
    id: "graduation", months: [3], grades: ["e6", "j3", "h3", "u4"], priority: 8,
    title: "卒業の時期です",
    note: "",
    questions: ["卒業式はいつ？", "いちばんの思い出は？", "春からはどうするの？"],
    gifts: [
      { type: "cash", name: "卒業祝い（ひとことを添えて）", price: "5,000〜1万円くらい", message: "卒業おめでとう。新しい生活に使ってね。" },
      { type: "item", name: "名前入りのペン", price: "3,000〜5,000円くらい", message: "卒業おめでとう。これからも応援しているよ。" },
      { type: "free", name: "お祝いの食事に誘う", price: null, message: "卒業おめでとう。今度お祝いしようね。" }
    ]
  },
  {
    id: "new-school", months: [4], grades: ["e1", "j1", "h1", "u1"], priority: 8,
    title: "新しい学校での生活が始まりました",
    note: "",
    questions: ["新しい学校はどう？", "仲よくなった子はいる？", "通うのは大変じゃない？"],
    gifts: [
      { type: "cash", name: "入学祝い（ひとことを添えて）", price: "5,000〜1万円くらい", message: "入学おめでとう。必要なものに使ってね。" },
      { type: "item", name: "図書カード", price: "3,000円くらい", message: "好きな本を見つけてね。" },
      { type: "free", name: "電話で「新しい学校どう？」と聞く", price: null, message: "新しい学校はどう？ 今度聞かせてね。" }
    ]
  },
  {
    id: "coming-of-age", months: [11, 12, 1], grades: ["u2"], priority: 8,
    title: "成人式（二十歳のつどい）の年です",
    note: "日にちは市区町村によって変わります。",
    questions: ["成人式には出るの？", "どんな服を着るの？", "地元の友だちに会える？"],
    gifts: [
      { type: "cash", name: "お祝い金（ひとことを添えて）", price: "1万〜3万円くらい", message: "二十歳おめでとう。これからも応援しているよ。" },
      { type: "item", name: "記念の腕時計", price: "1万〜3万円くらい", message: "大人の仲間入り、おめでとう。" },
      { type: "free", name: "「晴れ姿の写真を送ってね」とお願いする", price: null, message: "成人式の写真、楽しみにしているね。" }
    ]
  },
  {
    id: "tournament", months: [6, 7], grades: ["j", "h"], priority: 6, memoCategory: "club",
    title: "夏の大会の時期です",
    note: "部活をしている場合です。中3・高3は最後の大会になることが多いです。",
    questions: ["試合はいつ？", "レギュラーになれた？", "チームの調子はどう？"],
    gifts: [
      { type: "cash", name: "差し入れ代（ひとことを添えて）", price: "3,000円くらい", message: "スポーツドリンク代にしてね。試合がんばって！" },
      { type: "item", name: "スポーツタオル", price: "2,000円くらい", message: "試合、応援しているよ。" },
      { type: "free", name: "「結果を教えてね」と伝えておく", price: null, message: "試合の結果、楽しみにしているね。" }
    ]
  },
  {
    id: "school-trip", months: [5, 6, 10, 11], grades: ["e6", "j3", "h2"], priority: 5, memoCategory: "event",
    title: "修学旅行の時期かもしれません",
    note: "時期や行き先は、学校によって変わります。",
    questions: ["修学旅行はどこに行くの？", "同じ班の子は誰？", "帰ってきたら、おみやげ話を聞かせてね"],
    gifts: [
      { type: "cash", name: "おこづかい（ひとことを添えて）", price: "3,000〜5,000円くらい", message: "旅行で好きなものを買ってね。気をつけて行ってらっしゃい。" },
      { type: "item", name: "旅行用のポーチ・折りたたみバッグ", price: "2,000円くらい", message: "修学旅行、楽しんでね。" },
      { type: "free", name: "「写真を見せてね」とお願いする", price: null, message: "帰ってきたら写真を見せてね。" }
    ]
  },
  {
    id: "sports-day", months: [5, 6, 9, 10], grades: ["e"], priority: 5,
    title: "運動会の季節です",
    note: "時期は学校によって変わります。",
    questions: ["運動会では何に出るの？", "練習はたいへん？", "かけっこは何番だった？"],
    gifts: [
      { type: "item", name: "新しい運動ぐつ", price: "3,000〜5,000円くらい", message: "運動会、がんばってね。" },
      { type: "cash", name: "おこづかい（ひとことを添えて）", price: "1,000〜2,000円くらい", message: "運動会おつかれさま。よくがんばったね。" },
      { type: "free", name: "見に行けるか、親御さんに聞いてみる", price: null, message: "運動会、見に行けたらいいな。" }
    ]
  },
  {
    id: "festival", months: [9, 10, 11], grades: ["j", "h", "u"], priority: 5, memoCategory: "event",
    title: "文化祭（学園祭）の季節です",
    note: "時期は学校によって変わります。",
    questions: ["文化祭では何をするの？", "準備はたいへん？", "当日はどうだった？"],
    gifts: [
      { type: "cash", name: "差し入れ代（ひとことを添えて）", price: "3,000円くらい", message: "準備おつかれさま。みんなでお菓子でも食べてね。" },
      { type: "item", name: "好きなお菓子の詰め合わせ", price: "2,000円くらい", message: "文化祭、楽しんでね。" },
      { type: "free", name: "「写真を見せてね」とお願いする", price: null, message: "文化祭の写真、見せてね。" }
    ]
  },
  {
    id: "job-hunt", months: [12, 1, 2, 3, 4, 5, 6], grades: ["u3", "u4"], priority: 6,
    title: "就職活動の時期かもしれません",
    note: "結果は、本人から話すまで待ってあげると安心です。",
    questions: ["忙しいけど、ちゃんと食べてる？", "どんな仕事に興味があるの？", "体調はどう？"],
    gifts: [
      { type: "cash", name: "スーツ・カバン代（ひとことを添えて）", price: "1万円くらい", message: "就職活動、応援しているよ。必要なものに使ってね。" },
      { type: "item", name: "食べものの詰め合わせ", price: "3,000円くらい", message: "忙しくても、ちゃんと食べてね。" },
      { type: "free", name: "電話で「体に気をつけてね」と声をかける", price: null, message: "無理しないでね。いつでも応援しているよ。" }
    ]
  },
  {
    id: "new-grade", months: [4, 5], grades: ["e", "j", "h", "u"], priority: 3, memoCategory: "friends",
    title: "新しい学年が始まりました",
    note: "",
    questions: ["新しいクラスはどう？", "担任の先生はどんな人？", "今年がんばりたいことは？"],
    gifts: [
      { type: "item", name: "文房具・ノート", price: "1,000〜2,000円くらい", message: "新しい学年も応援しているよ。" },
      { type: "cash", name: "おこづかい（ひとことを添えて）", price: "3,000円くらい", message: "進級おめでとう。好きなことに使ってね。" },
      { type: "free", name: "電話で「新しいクラスどう？」と聞く", price: null, message: "新しいクラスはどう？ 今度聞かせてね。" }
    ]
  },
  {
    id: "summer-e", months: [7, 8], grades: ["e"], priority: 3, memoCategory: "likes",
    title: "夏休みの時期です",
    note: "",
    questions: ["夏休みの宿題は進んでる？", "自由研究は何にするの？", "どこかへ出かける予定はある？"],
    gifts: [
      { type: "item", name: "自由研究に使える図鑑・実験キット", price: "2,000〜4,000円くらい", message: "自由研究、何にするか教えてね。" },
      { type: "cash", name: "おこづかい（ひとことを添えて）", price: "2,000円くらい", message: "夏休みに楽しいことに使ってね。" },
      { type: "free", name: "遊びに来たら、いっしょに出かける約束をする", price: null, message: "夏休みに遊びにおいで。いっしょに出かけよう。" }
    ]
  },
  {
    id: "summer", months: [7, 8], grades: ["j", "h", "u"], priority: 3,
    title: "夏休みの時期です",
    note: "",
    questions: ["夏休みに楽しみにしていることは？", "どこかへ行く予定はある？", "暑いけど、体調はどう？"],
    gifts: [
      { type: "cash", name: "おこづかい（ひとことを添えて）", price: "3,000〜5,000円くらい", message: "夏休みに楽しいことに使ってね。" },
      { type: "item", name: "アイス・冷たいお菓子のセット", price: "3,000円くらい", message: "暑いから、体に気をつけてね。" },
      { type: "free", name: "帰省したときの食事に誘う", price: null, message: "夏休みに会えたら、ごはんを食べに行こうね。" }
    ]
  },
  {
    id: "winter", months: [12, 1], grades: ["e", "j", "h", "u"], priority: 3,
    title: "冬休み・お正月の時期です",
    note: "",
    questions: ["冬休みの予定は？", "お正月は会えるかな？", "今年いちばんの思い出は？"],
    gifts: [
      { type: "cash", name: "お年玉（ひとことを添えて）", price: "学年に合わせて", message: "あけましておめでとう。今年も応援しているよ。" },
      { type: "item", name: "クリスマス・冬休みのプレゼント", price: "3,000〜5,000円くらい", message: "いい冬休みを過ごしてね。" },
      { type: "free", name: "いっしょに初詣に行く約束をする", price: null, message: "お正月に会えたら、いっしょに初詣に行こうね。" }
    ]
  },
  {
    id: "spring-break", months: [3], grades: ["e", "j", "h", "u"], priority: 3,
    title: "もうすぐ春休みです",
    note: "",
    questions: ["1年間でいちばん楽しかったことは？", "春休みの予定は？", "来年がんばりたいことは？"],
    gifts: [
      { type: "item", name: "図書カード", price: "2,000〜3,000円くらい", message: "1年間おつかれさま。好きな本を読んでね。" },
      { type: "cash", name: "おこづかい（ひとことを添えて）", price: "3,000円くらい", message: "1年間よくがんばったね。" },
      { type: "free", name: "春休みにいっしょに出かける約束をする", price: null, message: "春休みに会えたら、いっしょに出かけよう。" }
    ]
  }
]

/** どの時期にも当てはまらないときの話題 */
export const DEFAULT_TOPIC: Topic = {
  id: "default", months: [], grades: [], priority: 0,
  title: "最近どうしているか、聞いてみませんか",
  note: "",
  questions: ["最近ハマっていることは？", "学校はどう？", "今度会えるのはいつごろ？"],
  gifts: [
    { type: "item", name: "好きなお菓子の詰め合わせ", price: "2,000円くらい", message: "元気にしてる？ いつも応援しているよ。" },
    { type: "cash", name: "おこづかい（ひとことを添えて）", price: "3,000円くらい", message: "好きなことに使ってね。" },
    { type: "free", name: "電話で「最近どう？」と聞く", price: null, message: "元気にしてる？ 今度話を聞かせてね。" }
  ]
}

/** 誕生日が近いときの話題（学年で中身を少し変える） */
export function birthdayTopic(age: number, grade: Grade): Topic {
  const young = grade.stage === 'pre' || grade.stage === 'e'
  return {
    id: 'birthday',
    months: [],
    grades: [],
    priority: 10,
    title: `もうすぐ${age}歳のお誕生日です`,
    note: '',
    questions: young
      ? ['誕生日に欲しいものはある？', '誕生日はどうやってお祝いするの？', '最近楽しいことは何？']
      : ['誕生日はどう過ごすの？', '最近ハマっていることは？', '今、欲しいものはある？'],
    gifts: [
      young
        ? { type: 'item', name: '好きなことに合わせた本・おもちゃ', price: '3,000〜5,000円くらい', message: `${age}歳のお誕生日おめでとう。` }
        : { type: 'item', name: '図書カード・ギフトカード', price: '3,000〜5,000円くらい', message: `${age}歳のお誕生日おめでとう。` },
      { type: 'cash', name: 'お祝い（ひとことを添えて）', price: '5,000円くらい', message: `${age}歳おめでとう。好きなことに使ってね。` },
      { type: 'free', name: '誕生日の当日に電話する', price: null, message: 'お誕生日おめでとう。元気な声が聞けてうれしいよ。' },
    ],
  }
}
