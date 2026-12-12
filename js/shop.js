// 通販サイトへのリンクと、LINE で送る文章

// 紹介プログラム（アフィリエイト）の設定
// 登録が済んだら、ここに ID を入れる。空のままなら、ふつうの検索リンクになる
var SHOP_CONFIG = {
  amazonTag: "",      // Amazon アソシエイトのトラッキングID（例: "xxxx-22"）
  rakutenWrap: null   // 楽天アフィリエイトのリンク形式に変える関数。楽天の管理画面の説明に合わせて設定する
};

function hasAffiliate(config) {
  return Boolean(config.amazonTag || config.rakutenWrap);
}

function shopLinks(gift, config) {
  config = config || SHOP_CONFIG;
  if (gift.shop === false || !gift.keyword) return [];
  var q = encodeURIComponent(gift.keyword);
  var amazon = "https://www.amazon.co.jp/s?k=" + q + (config.amazonTag ? "&tag=" + encodeURIComponent(config.amazonTag) : "");
  var rakuten = "https://search.rakuten.co.jp/search/mall/" + q + "/";
  if (config.rakutenWrap) rakuten = config.rakutenWrap(rakuten);
  return [
    { label: "Amazonで見る", url: amazon },
    { label: "楽天市場で見る", url: rakuten }
  ];
}

// 孫の親（自分の子ども）に、LINE で相談する文章
function consultText(childName, eventTitle, giftName) {
  var who = childName ? childName + "の" : "孫の";
  var when = eventTitle ? eventTitle + "に" : "お祝いに";
  return who + when + "「" + giftName + "」を贈ろうと思っています。\n" +
    "もう持っていたり、ほかの人と重なったりしていないかな？\n" +
    "ほかに欲しがっているものがあったら教えてね。";
}

function lineShareUrl(text) {
  return "https://line.me/R/share?text=" + encodeURIComponent(text);
}

if (typeof module !== "undefined") {
  module.exports = {
    SHOP_CONFIG: SHOP_CONFIG,
    hasAffiliate: hasAffiliate,
    shopLinks: shopLinks,
    consultText: consultText,
    lineShareUrl: lineShareUrl
  };
}
