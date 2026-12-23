/* アプリの引っ越し（前の住所 → 稲里アプリ）。前の住所では「引っ越しボタン」、新しい住所では記録の受け取りとホーム画面の案内をする。
   ON が false の間は、?hikkoshi=1 を付けて開いたとき、または「稲里教室」の看板を5回続けてタップした端末だけに出る（お試し）。全員に出すときは true にする。 */
(() => {
  const ON = false;
  const APP = 'josai-yaku-sugaku', NAME = '城西薬アプリ', KEYS = ['josaiMathWrong1', 'josaiEngWrong1'], LAB = ['数学', '英語'], C = '#c94f7f';
  const OLD = 'myouga3bon.github.io', NEW = 'https://inasato-apps.pages.dev';
  const q = new URLSearchParams(location.search), api = window.__HIKKOSHI_API || NEW, isOld = location.hostname === OLD || window.__HIKKOSHI_OLD;
  let ins = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ins = e; const b = root && root.getElementById('add'); if (b) b.hidden = false; });
  const L = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v); return true } catch (e) { return false } }, del: k => { try { localStorage.removeItem(k) } catch (e) {} } };
  const S = { get: k => { try { return sessionStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch (e) {} } };
  const obj = k => { try { const v = JSON.parse(L.get(k) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {} } catch (e) { return {} } };
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  const alone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const each = ns => ns.map((n, i) => n ? LAB[i] + n + '問' : '').filter(Boolean).join('・');      // 「数学2問・英語1問」
  let root = null;
  const show = (html, cover) => {
    if (!root) { const h = document.createElement('div'); h.id = 'hikkoshi'; document.body.append(h); root = h.attachShadow({ mode: 'open' }); }
    root.innerHTML = `<style>*{box-sizing:border-box;margin:0}[hidden]{display:none!important}.bg{position:fixed;inset:0;z-index:2147483000;background:${cover ? '#fff4f8' : '#4a1a2b99'};display:grid;place-items:center;padding:16px;overflow:auto}
.box{background:#fff;color:#3a2a2f;border-radius:20px;padding:22px 18px;width:min(400px,100%);display:grid;gap:14px;text-align:center;font:500 16px/1.7 "Hiragino Maru Gothic ProN","BIZ UDPGothic","Noto Sans JP",sans-serif}
h2{font-size:21px;line-height:1.4}b{color:${C}}input{font:700 30px/1.2 sans-serif;letter-spacing:.25em;text-align:center;width:100%;padding:12px;border:2px solid #b9ddf3;border-radius:14px;background:#eaf5fd;color:inherit}
button,.a{font:700 17px/1.4 inherit;font-family:inherit;font-weight:700;font-size:17px;border:0;border-radius:14px;padding:14px;width:100%;background:${C};color:#fff;cursor:pointer;text-decoration:none;display:block}button.s,.a.s{background:none;color:${C};font-size:15px;padding:8px}button:disabled{opacity:.6}
:focus-visible{outline:3px solid #f28c28;outline-offset:2px}.e{color:#a3231a;font-weight:700}.fab{position:fixed;z-index:2147482000;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));width:auto;border-radius:99px;padding:13px 20px;box-shadow:0 4px 14px #4a1a2b55}
ol{text-align:left;padding:0;list-style:none;display:grid;gap:10px}li{background:#fff4f8;border-radius:12px;padding:10px 12px}svg{width:24px;height:24px;vertical-align:-5px}</style>${html}`;
    return id => root.getElementById(id);
  };
  const hide = () => { if (root) root.innerHTML = '' };

  /* ---------- 前の住所 ---------- */
  const go = `${NEW}/${APP}/?hikkoshi=1`;
  function moved() {
    const safari = ios && alone ? go.replace('https://', 'x-safari-https://') : go;
    const $ = show(`<div class="bg"><div class="box" role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">引っ越しました</h2><p>これからは、新しい${NAME}を<br>使ってください。</p><a class="a" id="o" href="${safari}">新しいアプリをひらく</a>${safari !== go ? `<a class="a s" href="${go}">ひらかないときはこちら</a>` : ''}${alone ? '<p>前のアイコンは、長押しして<b>消してね</b>。</p>' : ''}<button class="s" id="back">前のアプリにもどる</button></div></div>`, true);
    $('back').onclick = () => { L.del('hikkoshi_done'); fab() };
  }
  function ask() {
    const n = each(KEYS.map(k => Object.keys(obj(k)).length)), $ = show(`<div class="bg"><form class="box" role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">アプリの引っ越し</h2>${n ? `<p>まちがえた問題<br><b>${n}</b>も<br>いっしょに引っ越します。</p>` : ''}<label for="c">生徒コード</label><input id="c" inputmode="numeric" maxlength="5" autocomplete="off" required><p class="e" id="e" role="alert" hidden></p><button id="g">引っ越す</button><button type="button" class="s" id="x">あとで</button></form></div>`);
    $('c').focus(); $('x').onclick = fab;
    root.querySelector('form').onsubmit = async ev => {
      ev.preventDefault(); const er = m => { $('e').textContent = m; $('e').hidden = false; $('g').disabled = false; $('g').textContent = '引っ越す' };
      const code = $('c').value.normalize('NFKC').replace(/\s/g, ''); if (!/^\d{5}$/.test(code)) return er('5けたの数字を入れてね');
      $('g').disabled = true; $('g').textContent = '引っ越し中…'; const data = {}; for (const k of KEYS) data[k] = obj(k);
      try {
        const r = await fetch(api + '/_mv', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ code, app: APP, data }) }), j = await r.json();
        if (!j.ok) return er(j.e || 'もう一度ためしてね');
        L.set('hikkoshi_done', '1'); moved();
      } catch (e) { er('通信できませんでした。もう一度ためしてね') }
    };
  }
  function fab() { const $ = show('<button class="fab" id="f">📦 アプリの引っ越し</button>'); $('f').onclick = ask }

  /* ---------- 新しい住所 ---------- */
  async function receive() {
    if (!L.get('hikkoshi_in') && !S.get('hikkoshi_no')) {
      try {
        const r = await fetch('/_mv?a=' + APP, { cache: 'no-store' }), j = r.ok ? await r.json() : {};
        if (r.status === 401) { if ((q.get('hikkoshi') === '1' || alone) && !L.get('hikkoshi_ask')) who(); return }      // 先生の暗証で入っていて、だれの記録か分からない
        if (j.data) {
          const ns = KEYS.map(k => Object.keys(j.data[k] || {}).length), n = each(ns); let ok = true; for (const k of KEYS) if (j.data[k]) { ok = L.set(k, JSON.stringify({ ...j.data[k], ...obj(k) })) && ok }
          if (ok) { L.set('hikkoshi_in', String(j.t)); if (n) { S.set('hikkoshi_n', n); location.reload(); return } }
        } else S.set('hikkoshi_no', '1');
      } catch (e) {}
    }
    if ((q.get('hikkoshi') === '1' && !alone) || (alone && S.get('hikkoshi_n'))) home();
  }
  function who() {
    const $ = show(`<div class="bg"><form class="box" method="post" action="/_in" role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">記録を受け取る</h2><p>引っ越しのときに入れた<br>生徒コードを入れてください。</p><label for="c">生徒コード</label><input id="c" name="code" inputmode="numeric" pattern="[0-9０-９]{5}" maxlength="5" autocomplete="off" required><input type="hidden" name="next" value="/${APP}/?hikkoshi=1"><button>受け取る</button><button type="button" class="s" id="x">受け取らない</button></form></div>`);
    $('x').onclick = () => { L.set('hikkoshi_ask', '1'); hide() };
  }
  function home() {
    const n = S.get('hikkoshi_n') || '', share = '<svg viewBox="0 0 24 24" fill="none" stroke="#1f78d1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="共有"><path d="M12 15V3M8 6.5 12 2.5l4 4M7 10H5v11h14V10h-2"/></svg>';
    S.set('hikkoshi_n', ''); const step = alone ? '' : ios ? `<ol><li>1. 画面の ${share} を押す</li><li>2. 下にスクロールして<b>「ホーム画面に追加」</b></li><li>3. 右上の<b>「追加」</b></li></ol>` : android ? '<ol><li>1. 右上の <b>︙</b> を押す</li><li>2. <b>「ホーム画面に追加」</b></li></ol>' : '';
    const $ = show(`<div class="bg"><div class="box" role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">引っ越し完了！</h2>${n ? `<p>まちがえた問題<br><b>${n}</b>が<br>とどきました。</p>` : ''}<button id="add" ${ins && !alone ? '' : 'hidden'}>ホーム画面に追加</button>${step ? `<div id="st">${step}</div>` : ''}<button class="s" id="x">とじる</button></div></div>`);
    $('add').onclick = async () => { if (!ins) return; ins.prompt(); await ins.userChoice; ins = null; done() };
    const done = () => { hide(); history.replaceState(null, '', location.pathname + location.hash) }; $('x').onclick = done;
  }

  if (isOld) {
    if (q.get('hikkoshi') === '1') {            // お試し：ホーム画面に入れても、お試しのまま開くようにする
      S.set('hikkoshi_try', '1'); const m = document.querySelector('link[rel=manifest]'); if (m && !ON) m.href = 'hikkoshi-test.webmanifest';
    }
    const start = () => L.get('hikkoshi_done') ? moved() : fab();
    if (ON || S.get('hikkoshi_try') || L.get('hikkoshi_try')) start();
    else {
      let n = 0, t = 0; const sign = document.querySelector('.logo-sign');
      if (sign) { sign.style.touchAction = 'manipulation'; sign.addEventListener('click', () => { const w = Date.now(); n = w - t < 900 ? n + 1 : 1; t = w; if (n >= 5) { n = 0; L.set('hikkoshi_try', '1'); start() } }); }
    }
  } else if (location.origin === NEW || window.__HIKKOSHI_API) receive();
})();
