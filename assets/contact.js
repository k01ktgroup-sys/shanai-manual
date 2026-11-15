/* =========================================================
   総務部の連絡先（ホーム・トラブルのページで共通）
   ・<div data-contact></div> の場所に連絡先の枠を出す
   ・連絡先が変わったら、このファイルの CONTACT だけを直す
   ・公開ページに名前・電話・LINE を出すことはユーザー了承済み（2026-11-15）
   ========================================================= */
window.CONTACT = {
  dept: "総務部",
  name: "菊竹",
  tel: "090-8490-7356",
  hours: "平日 9:00〜17:00",
  lineUrl: "https://line.me/ti/p/AZssFh-7BE"
};

(function () {
  var C = window.CONTACT;
  // このファイルの場所から assets フォルダの場所を求める（ページの深さに関係なく画像を出すため）
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/contact\.js(\?.*)?$/, "") : "assets/";

  function html() {
    return '' +
      '<div class="contact-box">' +
        '<p class="contact-ttl">📞 ' + C.dept + '　担当：' + C.name + '</p>' +
        '<div class="contact-grid">' +
          '<div class="contact-col">' +
            '<p class="contact-sub">電話する</p>' +
            '<a class="btn-big btn-tel" href="tel:' + C.tel.replace(/-/g, "") + '">📞 ' + C.tel + '</a>' +
            '<p class="contact-note">' + C.hours + '</p>' +
          '</div>' +
          '<div class="contact-col">' +
            '<p class="contact-sub">LINE で送る</p>' +
            '<a class="btn-big btn-line" href="' + C.lineUrl + '" target="_blank" rel="noopener">💬 LINEで友だち追加</a>' +
            '<img class="line-qr" src="' + base + 'line-qr.png" alt="総務部（' + C.name + '）のLINEのQRコード" width="150" height="150">' +
            '<p class="contact-note">スマホで見ているときは上のボタン。パソコンで見ているときは、スマホのLINEでこのQRコードを読み取ります。</p>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  document.querySelectorAll("[data-contact]").forEach(function (el) { el.innerHTML = html(); });
})();
