/* ================= 页面：首页、任务页、知识点页、目录、答案汇总 ================= */
// 旧链接（按章）跳到对应任务
const ALIAS = { ch1: 't12', ch2: 't13', ch3: 't14', ch4: 't21' };
const zoneCount = z => z === 'k' ? KPS.length : PROBS.filter(p => zoneOf(p) === z).length;
const rowP = p => `<tr><td><a href="#${p.id}">${p.no || p.nav}</a></td><td>${TX(p.short)}</td><td>${T(p.sum[0])}</td></tr>`;
const kcard = k => { const u = kpUse(k.id), e = u.filter(isEx).length, h = u.length - e; return `<a class="kcard" href="#kp-${k.id}"><b>${TX(k.title)}</b><span>${T(k.sum)}</span>${u.length ? `<em>${[e ? '例题 ' + e : '', h ? '作业 ' + h : ''].filter(Boolean).join(' · ')}</em>` : ''}</a>`; };

function introHTML() {
  const first = z => z === 'k' ? `kp-${KPS[0].id}` : zoneSeq(PROBS.find(p => zoneOf(p) === z))[0].id;
  const ent = (z, sub) => `<a class="ent" href="#list-${z}"><b>${ZONES[z]}</b><span>${zoneCount(z)} ${z === 'k' ? '个' : '道'}</span><small>${sub}</small></a>`;
  const rows = TASKS.map(t => { const e = probsIn(t.id, 'e'), h = probsIn(t.id, 'h'), k = kpsIn(t.id); return `<tr><td><a href="#${t.id}">${t.no}</a></td><td>${t.name}<br><small style="color:var(--muted)">${MODS[t.mod]} · ${t.page}</small></td><td>${k.length || '—'}</td><td>${e.length || '—'}</td><td>${h.length || '—'}</td></tr>`; }).join('');
  return `<article>
    <div class="tag">首页</div>
    <div class="ph"><h2>工程力学：知识点、例题、作业</h2></div>
    <div class="ents">${ent('k', '每条带图，能拖能动')}${ent('e', '教材例题和任务实施')}${ent('h', '思考与练习')}</div>
    <p class="lead">按教材《工程力学（理论力学与材料力学）》的任务编排。图里<b style="color:var(--known)">红色</b>是已知的力，<b style="color:var(--unk)">蓝色</b>是要求的力，<b style="color:var(--res)">绿色</b>是算出来的结果。</p>
    <section class="blk"><h3>任务目录</h3>
      <table class="sum"><tr><th>任务</th><th>内容</th><th>知识点</th><th>例题</th><th>作业</th></tr>${rows}</table>
    </section>
    <nav class="pn"><span></span><a href="#${first('k')}" style="text-align:right"><small>开始</small>第一个知识点</a></nav>
  </article>`;
}
function taskHTML(t) {
  const T0 = TASKS.find(x => x.id === t), i = taskIdx(t), prev = TASKS[i - 1], next = TASKS[i + 1];
  const ks = kpsIn(t), es = probsIn(t, 'e'), hs = probsIn(t, 'h');
  const tbl = arr => `<table class="sum"><tr><th>题号</th><th>内容</th><th>要求</th></tr>${arr.map(rowP).join('')}</table>`;
  return `<article>
    <div class="tag">${MODS[T0.mod]} · ${T0.no} · 教材 ${T0.page}</div>
    <div class="ph"><h2>${T0.name}</h2></div>
    ${T0.desc ? `<p class="lead">${T(T0.desc)}</p>` : ''}
    ${ks.length ? `<section class="blk"><h3>知识点</h3><div class="kcards">${ks.map(kcard).join('')}</div></section>` : ''}
    ${es.length ? `<section class="blk"><h3>例题</h3>${tbl(es)}</section>` : ''}
    ${hs.length ? `<section class="blk"><h3>作业（思考与练习）</h3>${tbl(hs)}</section>` : ''}
    <nav class="pn">${prev ? `<a href="#${prev.id}"><small>上一个任务</small>${prev.no} ${prev.name}</a>` : '<a href="#intro"><small>回到</small>首页</a>'}${next ? `<a href="#${next.id}" style="text-align:right"><small>下一个任务</small>${MODS[next.mod].slice(0, 3)} ${next.no} ${next.name}</a>` : '<span></span>'}</nav>
  </article>`;
}
function kpHTML(id) {
  const k = KP[id], i = KPS.indexOf(k), prev = KPS[i - 1], next = KPS[i + 1], t = TASKS.find(x => x.id === k.task);
  return `<article class="kpage">
    <div class="tag"><a href="#${t.id}">${MODS[t.mod]} · ${t.no} ${t.name}</a> · 知识点</div>
    <div class="ph"><h2>${TX(k.title)}</h2></div>
    ${kpBody(k, true)}
    <nav class="pn">${prev ? `<a href="#kp-${prev.id}"><small>上一个知识点</small>${TX(prev.title)}</a>` : '<a href="#intro"><small>回到</small>首页</a>'}${next ? `<a href="#kp-${next.id}" style="text-align:right"><small>下一个知识点</small>${TX(next.title)}</a>` : '<span></span>'}</nav>
  </article>`;
}
function listHTML(z) {
  const blocks = TASKS.map(t => {
    if (z === 'k') { const ks = kpsIn(t.id); return ks.length ? `<section class="blk"><h3><a href="#${t.id}">${MODS[t.mod].slice(0, 3)} ${t.no} ${t.name}</a></h3><div class="kcards">${ks.map(kcard).join('')}</div></section>` : ''; }
    const ps = probsIn(t.id, z);
    return ps.length ? `<section class="blk"><h3><a href="#${t.id}">${MODS[t.mod].slice(0, 3)} ${t.no} ${t.name}</a></h3><table class="sum"><tr><th>题号</th><th>内容</th><th>要求</th></tr>${ps.map(rowP).join('')}</table></section>` : '';
  }).join('');
  return `<article><div class="tag">目录</div><div class="ph"><h2>${ZONES[z]}</h2></div>${blocks}</article>`;
}
function sumHTML() {
  const rows = TASKS.map(t => {
    const ps = probsIn(t.id, 'e').concat(probsIn(t.id, 'h'));
    if (!ps.length) return '';
    return `<tr><th colspan="3" style="background:var(--bg);color:var(--ink);font-size:14px">${MODS[t.mod].slice(0, 3)} ${t.no} ${t.name}<span style="color:var(--muted);font-weight:400">　${t.page}</span></th></tr>` +
      ps.map(p => `<tr><td><a href="#${p.id}">${p.no || p.nav}</a></td><td>${T(p.sum[0])}</td><td>${lockInfo(p.id) ? `<span class="locked">${lockInfo(p.id)}</span>` : T(p.sum[1])}</td></tr>`).join('');
  }).join('');
  return `<article>
    <div class="tag">最后</div>
    <div class="ph"><h2>答案汇总</h2></div>
    <p class="lead">${T('点题号回到讲解页。任务二第 11 题按老师要求取 $F_1$ = 100 kN。')}</p>
    <table class="sum"><tr><th>题号</th><th>求什么</th><th>答案</th></tr>${rows}</table>
  </article>`;
}

/* ---------- 左侧目录：知识点 / 例题 / 作业 三个区 ---------- */
let ZONE = 'h';
try { ZONE = localStorage.getItem('em-zone') || 'h'; } catch (e) {}
let NAVC = new Set();
try { NAVC = new Set(JSON.parse(localStorage.getItem('em-navc') || '[]')); } catch (e) {}
function buildNav() {
  const item = (href, no, t, id) => `<a href="#${href}" data-id="${id || href}"><span class="no">${no}</span><span class="t">${t}</span></a>`;
  let h = `<div class="zsw">${Object.keys(ZONES).map(z => `<button data-z="${z}" class="${z === ZONE ? 'on' : ''}">${ZONES[z]}</button>`).join('')}</div>`;
  h += item('intro', '◇', '首页');
  let mod = 0;
  TASKS.forEach(t => {
    const its = ZONE === 'k' ? kpsIn(t.id).map((k, i) => item('kp-' + k.id, i + 1, TX(k.title))) : probsIn(t.id, ZONE).map(p => item(p.id, p.nav, TX(p.short)));
    if (!its.length) return;
    if (t.mod !== mod) { if (mod) h += '</div>'; mod = t.mod; h += `<div class="nmod${NAVC.has('m' + mod) ? ' shut' : ''}" data-c="m${mod}"><h3 class="nh">${MODS[mod]}</h3>`; }
    h += `<div class="ntask${NAVC.has(t.id) ? ' shut' : ''}" data-c="${t.id}"><h4 class="nh">${t.no} ${t.name}<i>${its.length}</i></h4><div class="nits">${item(t.id, '▸', '本任务总览').replace('<a ', '<a class="chl" ')}${its.join('')}</div></div>`;
  });
  if (mod) h += '</div>';
  h += `<h4>最后</h4>` + item('sum', '✓', '答案汇总');
  $('#nav').innerHTML = h;
  $('#nav .zsw').onclick = e => { const b = e.target.closest('button'); if (!b) return; setZone(b.dataset.z); };
  $('#nav').querySelectorAll('.nh').forEach(n => n.onclick = () => {
    const box = n.parentNode, c = box.dataset.c, shut = box.classList.toggle('shut');
    if (shut) NAVC.add(c); else NAVC.delete(c);
    try { localStorage.setItem('em-navc', JSON.stringify([...NAVC])); } catch (e) {}
  });
  markNav();
}
function setZone(z) { if (z === ZONE) return; ZONE = z; try { localStorage.setItem('em-zone', z); } catch (e) {} buildNav(); }
function markNav() {
  const id = (location.hash || '#intro').slice(1);
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.id === id));
  const on = document.querySelector('#nav a.on');
  if (on) { let e = on.parentNode; while (e && e.id !== 'nav') { if (e.classList.contains('shut')) e.classList.remove('shut'); e = e.parentNode; } }
  if (on && window.innerWidth <= 960) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function route(h) {
  stop(); stopAnim(); stopTween(); hidePop();
  const kd = $('#kd'); if (kd) kd.hidden = true;
  let id = (typeof h === 'string' ? h : location.hash || '#intro').replace(/^#/, '');
  if (ALIAS[id]) { location.replace('#' + ALIAS[id]); return; }
  const p = PROBS.find(x => x.id === id), km = /^kp-(.+)$/.exec(id), lm = /^list-([keh])$/.exec(id);
  const z = p ? zoneOf(p) : km ? 'k' : lm ? lm[1] : null;
  if (z && z !== ZONE) setZone(z);
  markNav();
  S.p = null;
  trackPage();
  const site = '工程力学讲解';
  if (p) { S.p = p; S.vi = 0; S.cur = 0; track('打开题目', p.id); renderProb(p); document.title = `${p.no || p.nav} ${plain(p.short)} · ${site}`; }
  else if (km && KP[km[1]]) { const k = KP[km[1]]; $('#main').innerHTML = kpHTML(k.id); if (k.w) k.w($('#main .kw')); markSy($('#main')); track('打开知识点', k.id); document.title = `${plain(k.title)} · ${site}`; }
  else if (lm) { $('#main').innerHTML = listHTML(lm[1]); document.title = `${ZONES[lm[1]]} · ${site}`; }
  else if (id === 'sum') { $('#main').innerHTML = sumHTML(); document.title = `答案汇总 · ${site}`; }
  else if (TASKS.some(t => t.id === id)) { const t = TASKS.find(x => x.id === id); $('#main').innerHTML = taskHTML(id); document.title = `${t.no} ${t.name} · ${site}`; }
  else { $('#main').innerHTML = T(introHTML()); document.title = site; }
  window.scrollTo(0, 0);
  if ($('#aibox') && !chat.msgs.length) setCtx(pageCtx());
}
function initTheme() {
  const b = $('#theme'), modes = ['auto', 'dark', 'light'], names = { auto: '跟随系统', dark: '深色', light: '浅色' };
  let m = 'auto';
  try { m = localStorage.getItem('em-theme') || 'auto'; } catch (e) {}
  const apply = () => { if (m === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', m); b.textContent = '主题：' + names[m]; };
  b.onclick = () => { m = modes[(modes.indexOf(m) + 1) % 3]; try { localStorage.setItem('em-theme', m); } catch (e) {} apply(); };
  apply();
}
buildNav();
initTheme();
try { setRd(localStorage.getItem('em-rd') === '1'); } catch (e) {}
$('#rdBtn').onclick = () => setRd(!RD.on);
$('#aifab').onclick = () => { const b = $('#aibox'); if (b && !b.hidden) b.hidden = true; else chatOpen(); };
window.addEventListener('hashchange', route);
route();
