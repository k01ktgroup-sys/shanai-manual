/* =========================================================
   トラブルのページ：確認を1つずつ進める
   ・.tr-step を上から1つずつ出す
   ・「解決した」→ 解決の枠を出す
   ・「解決しない（次へ）」→ 次の確認を出す。最後まで解決しなければ連絡先と「送る文」を出す
   ・data-go="contact" のボタン → すぐに連絡先へ
   ・JavaScript が動かないときや印刷のときは、全部の確認が表示される
   ========================================================= */
(function () {
  var flow = document.querySelector(".tr-flow");
  var contactEl = document.getElementById("tr-contact");
  if (!flow && !contactEl) return;
  var steps = flow ? Array.prototype.slice.call(flow.querySelectorAll(".tr-step")) : [];
  var done = document.getElementById("tr-done");
  var contact = document.getElementById("tr-contact");
  var msgBox = document.getElementById("tr-msg");
  var topic = document.body.getAttribute("data-topic") || document.title;
  var area = document.body.getAttribute("data-area") || "";
  var tried = [];   // 確認して解決しなかったこと
  var KEY = "trouble-sender";

  document.documentElement.classList.add("tr-js");

  function show(el) { if (el) { el.hidden = false; el.classList.add("tr-show"); } }
  function scrollTo(el) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
  function title(step) {
    var h = step.querySelector("h2");
    if (!h) return "";
    var c = h.cloneNode(true), n = c.querySelector(".num");
    if (n) n.remove();
    return c.textContent.trim();
  }
  function lock(step, label) {
    step.classList.add("tr-answered");
    var ans = step.querySelector(".tr-ans");
    if (ans) ans.innerHTML = '<span class="tr-result">' + label + '</span>';
  }

  function sender() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function buildMsg() {
    if (!msgBox) return;
    var s = sender();
    var office = (document.getElementById("tr-office") || {}).value || s.office || "";
    var name = (document.getElementById("tr-name") || {}).value || s.name || "";
    var lines = [
      "【" + area + "のトラブル】" + topic,
      "事業所：" + (office || "（事業所名）"),
      "名前：" + (name || "（名前）"),
      "確認したこと（解決しなかった）："
    ];
    if (tried.length) tried.forEach(function (t, i) { lines.push("　" + (i + 1) + ". " + t); });
    else lines.push("　（確認の前に連絡）");
    lines.push("画面の写真：（あれば、この文のあとに送ります）");
    msgBox.value = lines.join("\n");
  }

  function openContact() {
    show(contact);
    buildMsg();
    scrollTo(contact);
  }

  // 最初は1つめの確認だけを出す
  steps.forEach(function (s, i) { if (i > 0) s.hidden = true; });
  if (done) done.hidden = true;
  if (contact && !document.body.hasAttribute("data-urgent")) contact.hidden = true;

  if (flow) flow.addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-ans], button[data-go], a[data-go]");
    if (!b) return;
    var step = b.closest(".tr-step");
    if (b.getAttribute("data-go") === "contact") {
      ev.preventDefault();
      if (step) { tried.push(title(step) + "（" + b.textContent.replace(/^📣\s*/, "").replace(/\s*→\s*総務部へ$/, "").trim() + "）"); lock(step, "➡ 総務部へ連絡"); }
      steps.forEach(function (s) { if (s.hidden) s.classList.add("tr-skipped"); });
      openContact();
      return;
    }
    var i = steps.indexOf(step);
    if (b.getAttribute("data-ans") === "ok") {
      lock(step, "✅ 解決した");
      steps.slice(i + 1).forEach(function (s) { s.hidden = true; });
      show(done);
      scrollTo(done);
    } else {
      tried.push(title(step));
      lock(step, "✖ 解決しない");
      var next = steps[i + 1];
      if (next) { show(next); scrollTo(next); }
      else openContact();
    }
  });

  // 「最初からやり直す」
  document.querySelectorAll("[data-restart]").forEach(function (b) {
    b.addEventListener("click", function () { location.reload(); });
  });

  // 送る文：事業所・名前を覚えておく／コピー
  var s = sender();
  ["office", "name"].forEach(function (k) {
    var el = document.getElementById("tr-" + k);
    if (!el) return;
    if (s[k]) el.value = s[k];
    el.addEventListener("input", function () {
      var cur = sender(); cur[k] = el.value;
      try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) { /* 保存できなくても続ける */ }
      buildMsg();
    });
  });
  var copyBtn = document.getElementById("tr-copy");
  if (copyBtn && msgBox) {
    copyBtn.addEventListener("click", function () {
      buildMsg();
      var ok = function () { copyBtn.textContent = "✅ コピーしました。LINE に貼り付けて送ってください"; };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(msgBox.value).then(ok, function () { msgBox.select(); document.execCommand("copy"); ok(); });
      } else { msgBox.select(); document.execCommand("copy"); ok(); }
    });
  }
  if (document.body.hasAttribute("data-urgent")) buildMsg();
})();
