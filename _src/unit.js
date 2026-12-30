/* ================= 知识点与例题合并页：左边知识点，右边例题 ================= */
// 一页 = 一道例题（或几道用同一组知识点的例题）+ 它用到的知识点；没有例题用到的知识点单独成页
const UNITS = [], UNIT_OF = {}, KHOME = {};
function buildUnits() {
  TASKS.forEach(t => {
    const ks = kpsIn(t.id).map(k => k.id), ix = id => ks.indexOf(id);
    const us = [];
    probsIn(t.id, 'e').forEach(p => {
      const own = (p.kp || []).filter(id => KP[id] && KP[id].task === t.id).sort((a, b) => ix(a) - ix(b));
      const ext = (p.kp || []).filter(id => KP[id] && KP[id].task !== t.id);
      const sig = own.join() + '|' + ext.join(), last = pNum(p) === 0;
      const u = !last && us.find(x => x.sig === sig && !x.last);
      if (u) u.exs.push(p);
      else us.push({ task: t.id, sig, last, own, kps: own.concat(ext), exs: [p], at: last ? 1e9 : own.length ? ix(own[own.length - 1]) : ks.length });
    });
    const used = new Set(us.flatMap(u => u.own));
    ks.forEach((id, i) => { if (!used.has(id)) us.push({ task: t.id, own: [id], kps: [id], exs: [], at: i }); });
    us.sort((a, b) => a.at - b.at || a.exs.length - b.exs.length || (a.exs[0] ? pNum(a.exs[0]) : 0) - (b.exs[0] ? pNum(b.exs[0]) : 0));
    // 相邻的纯知识点页合成一页
    const out = [];
    us.forEach(u => { const pr = out[out.length - 1]; if (pr && !pr.exs.length && !u.exs.length) { pr.own.push(...u.own); pr.kps.push(...u.kps); } else out.push(u); });
    out.forEach(u => {
      u.key = u.exs.length ? u.exs[0].id : 'kp-' + u.kps[0];
      u.exs.forEach(p => { UNIT_OF[p.id] = u; });
      u.own.forEach(id => { if (!KHOME[id]) KHOME[id] = u; });
      UNITS.push(u);
    });
  });
}
buildUnits();
const unitsIn = t => UNITS.filter(u => u.task === t);
const unitNo = u => !u.exs.length ? '知' : u.exs.length > 1 ? (pNum(u.exs[u.exs.length - 1]) - pNum(u.exs[0]) === u.exs.length - 1 ? u.exs[0].nav + '–' + u.exs[u.exs.length - 1].nav.replace('例', '') : u.exs.map((p, i) => i ? p.nav.replace('例', '') : p.nav).join('、')) : u.exs[0].nav;
const unitName = u => u.exs.length ? TX(u.exs[0].short) + (u.exs.length > 1 ? ` 等 ${u.exs.length} 例` : '') : u.kps.map(id => TX(KP[id].title)).join('、');
const unitKps = u => u.kps.map(id => TX(KP[id].title)).join('、');
// 目录里用的一行：题号、例题、知识点
const rowU = u => `<tr><td><a href="#${u.key}">${unitNo(u)}</a></td><td>${u.exs.length ? u.exs.map(p => TX(p.short)).join('；') : '—'}</td><td>${unitKps(u)}</td></tr>`;
const tblU = us => `<table class="sum"><tr><th>例题</th><th>内容</th><th>知识点</th></tr>${us.map(rowU).join('')}</table>`;
// 地址 → 目录里高亮的那一项
function navKey(id) { const p = PROBS.find(x => x.id === id); if (p && UNIT_OF[id]) return UNIT_OF[id].key; const m = /^kp-(.+)$/.exec(id); if (m && KHOME[m[1]]) return KHOME[m[1]].key; return id; }

let ECOL = false, KW = 40;
try { ECOL = localStorage.getItem('em-ecol') === '1'; KW = +localStorage.getItem('em-kw') || 40; } catch (e) {}
let UCUR = null;

function unitHTML(u) {
  const t = TASKS.find(x => x.id === u.task), i = UNITS.indexOf(u), prev = UNITS[i - 1], next = UNITS[i + 1];
  const card = id => { const k = KP[id], o = TASKS.find(x => x.id === k.task); return `<div class="kpc" id="kc-${id}"><h3>${TX(k.title)}${k.task !== u.task ? `<small>${o.no} ${o.name}</small>` : ''}${EXAM.some(e => e[1] === id) ? '<small class="tg">提纲</small>' : ''}</h3>${kpBody(k, true)}</div>`; };
  const solo = !u.exs.length;
  const pn = (q, sm, r) => `<a href="#${q.key}"${r ? ' style="text-align:right"' : ''}><small>${sm}</small>${unitNo(q)} ${unitName(q)}</a>`;
  return `<article class="unit">
    <div class="tag"><a href="#${t.id}">${MODS[t.mod]} · ${t.no} ${t.name}</a></div>
    <div class="duo${solo ? ' solo' : ''}${ECOL ? ' col' : ''}" style="--kw:${KW}%">
      <section class="kpane">
        <div class="phd"><b>知识点</b><button class="btn" id="eCol">${ECOL ? '展开题目' : '收起题目'}</button></div>
        ${u.kps.map(card).join('')}
      </section>
      <div class="split" id="split"></div><section class="epane"><div class="etabs" id="etabs"></div><div id="ex"></div></section>
    </div>
    <nav class="pn">${prev ? pn(prev, '上一页') : '<a href="#intro"><small>回到</small>首页</a>'}${next ? pn(next, '下一页', 1) : '<a href="#sum" style="text-align:right"><small>最后</small>答案汇总</a>'}</nav>
  </article>`;
}

// 显示合并页；p 为右边要放的例题，kid 为要定位的知识点。返回 true 表示已处理滚动
function showUnit(u, p, kid) {
  const same = UCUR === u && $('#main .unit');
  if (!same) {
    $('#main').innerHTML = unitHTML(u); UCUR = u; UNIT_X = null;
    u.kps.forEach(id => { const k = KP[id], el = $(`#kc-${CSS.escape(id)} .kw`); if (k.w && el) k.w(el); });
    markSy($('#main .kpane'));
    bindDuo();
  }
  if (same && !p && UNIT_P) { if (!ECOL) S.p = UNIT_P; }   // 同一页里跳到知识点：右边的例题保持原样
  else if (!same || p !== UNIT_P || !$('#ex .prob')) { UNIT_P = p || u.exs[0] || null; showEx(); }
  else if (!ECOL) S.p = UNIT_P;
  if (kid) {
    const c = $(`#kc-${CSS.escape(kid)}`);
    if (c) {
      document.querySelectorAll('.kpc.hit').forEach(x => x.classList.remove('hit'));
      void c.offsetWidth; c.classList.add('hit');
      const pane = $('.kpane');
      if (c === pane.querySelector('.kpc')) { pane.scrollTop = 0; window.scrollTo(0, 0); }
      else if (window.innerWidth > 960 && pane.scrollHeight > pane.clientHeight + 2) { window.scrollTo(0, 0); pane.scrollTop = c.offsetTop - pane.offsetTop - 6; }
      else window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - (window.innerWidth <= 960 ? 56 : 12));
      return true;
    }
  }
  if (same && p) {
    const e = $('.epane');
    if (e && e.getBoundingClientRect().top < 0) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - (window.innerWidth <= 960 ? 50 : 10));
    return true;
  }
  return false;
}
let UNIT_P = null, UNIT_X = null;   // UNIT_X：从知识点里点开的、不属于本页的题
const tabName = p => !isEx(p) ? '作业 ' + p.nav : UCUR && UCUR.exs.includes(p) ? p.nav : p.no || p.nav;
function renderTabs() {
  const el = $('#etabs'); if (!el || !UCUR) return;
  const list = UCUR.exs.concat(UNIT_X ? [UNIT_X] : []);
  el.innerHTML = list.length > 1 ? list.map(p => `<button data-e="${p.id}" class="${p === UNIT_P ? 'on' : ''}">${tabName(p)}</button>`).join('') : '';
}
// 在右栏放一道题（本页例题、别的例题或作业），不离开当前页
function pickEx(p) {
  const u = UCUR, duo = $('.duo'); if (!u || !p || !duo) return;
  stop(); stopAnim(); stopTween(); hidePop();
  if (!u.exs.includes(p)) UNIT_X = p;
  UNIT_P = p;
  duo.classList.remove('solo');
  if (ECOL) { ECOL = false; duo.classList.remove('col'); $('#eCol').textContent = '收起题目'; try { localStorage.setItem('em-ecol', '0'); } catch (e) {} }
  showEx();
  if (u.exs.includes(p)) history.replaceState(null, '', '#' + p.id);
  markNav(); track('打开题目', p.id);
  const e = $('.epane'), mob = window.innerWidth <= 960, top = e.getBoundingClientRect().top;
  if (mob || top < 0) window.scrollTo({ top: top + window.scrollY - (mob ? 50 : 10), behavior: 'smooth' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('.kpane a.ulink, #etabs button'); if (!a || !UCUR || !$('#main .unit')) return;
  const id = a.dataset.e || (a.getAttribute('href') || '').slice(1), p = PROBS.find(x => x.id === id);
  if (!p) return;
  e.preventDefault(); pickEx(p);
});
function showEx() {
  const p = UNIT_P, host = $('#ex');
  renderTabs();
  if (!p || !host || ECOL) { S.p = null; if (host) host.innerHTML = ''; return; }
  S.p = p; S.vi = 0; S.cur = 0;
  renderProb(p, host, true);
  fitEx();
}
// 右栏窄时题图和步骤改成上下排
function fitEx() { const e = $('.epane'); if (e) e.classList.toggle('narrow', e.clientWidth < 820); }
let duoRO = null;
function bindDuo() {
  const duo = $('.duo'), sp = $('#split'), b = $('#eCol');
  if (b) b.onclick = () => {
    stop(); stopAnim(); stopTween();
    ECOL = !ECOL; try { localStorage.setItem('em-ecol', ECOL ? '1' : '0'); } catch (e) {}
    duo.classList.toggle('col', ECOL); b.textContent = ECOL ? '展开题目' : '收起题目';
    showEx(); track(ECOL ? '收起题目' : '展开题目', UCUR && UCUR.key);
  };
  if (duoRO) duoRO.disconnect();
  if (window.ResizeObserver && $('.epane')) { duoRO = new ResizeObserver(fitEx); duoRO.observe($('.epane')); }
  if (!sp) return;
  sp.onpointerdown = e => {
    e.preventDefault(); sp.setPointerCapture(e.pointerId); sp.classList.add('drag'); document.body.classList.add('dragging');
    const r = duo.getBoundingClientRect();
    const mv = ev => { const lo = Math.max(20, 260 / r.width * 100), hi = Math.min(75, 100 - 360 / r.width * 100); KW = Math.round(Math.min(hi, Math.max(lo, (ev.clientX - r.left) / r.width * 100)) * 10) / 10; duo.style.setProperty('--kw', KW + '%'); };
    const up = () => { sp.removeEventListener('pointermove', mv); sp.classList.remove('drag'); document.body.classList.remove('dragging'); try { localStorage.setItem('em-kw', KW); } catch (e) {} };
    sp.addEventListener('pointermove', mv); sp.addEventListener('pointerup', up, { once: true }); sp.addEventListener('pointercancel', up, { once: true });
  };
  sp.ondblclick = () => { KW = 40; duo.style.setProperty('--kw', '40%'); try { localStorage.setItem('em-kw', 40); } catch (e) {} };
}
