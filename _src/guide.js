/* ================= 分区、点读、知识点抽屉、问答框 ================= */
const zoneOf = p => isEx(p) ? 'e' : 'h';
const pNum = p => +p.id.split('-')[1];
const taskIdx = t => TASKS.findIndex(x => x.id === t);
function zoneSeq(p) { const z = zoneOf(p); return PROBS.filter(q => zoneOf(q) === z).sort((a, b) => taskIdx(taskOf(a.id)) - taskIdx(taskOf(b.id)) || pNum(a) - pNum(b)); }
const probsIn = (t, z) => PROBS.filter(p => taskOf(p.id) === t && zoneOf(p) === z).sort((a, b) => pNum(a) - pNum(b));
const kpsIn = t => KPS.filter(k => k.task === t);
// 知识点被哪些题用到
function kpUse(id) { return PROBS.filter(p => (p.kp || []).includes(id)); }
const plain = h => plainLine(String(h || '').replace(/_\{([^}]*)\}/g, '‿$1').replace(/_([A-Za-z0-9])/g, '‿$1')).replace(/‿/g, '_').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- 点读：符号释义、作业本逐行解释 ---------- */
const SYM = {
  'Σ': '求和：同一方向上的各项加起来，正负号照算。',
  'F_R': '合力：各力的矢量和。',
  'F_{Rx}': '合力在 x 轴上的投影，等于各力 x 投影的代数和。',
  'F_{Ry}': '合力在 y 轴上的投影，等于各力 y 投影的代数和。',
  'F_x': '力在 x 轴上的投影，带正负号。',
  'F_y': '力在 y 轴上的投影，带正负号。',
  'W': '重物的重量（重力）。',
  'G': '重物的重量（重力）。'
};
const symOf = k => (S.p && S.p.sym && (S.p.sym[k] || S.p.sym[k.replace(/_\{(.)\}$/, '_$1')])) || SYM[k];
function markSy(root) { root.querySelectorAll('.sy').forEach(e => e.classList.toggle('k', !!symOf(e.dataset.k))); }
const RD = { on: false };
function setRd(on) {
  RD.on = on; document.body.classList.toggle('rdm', on);
  const b = $('#rdBtn'); if (b) { b.classList.toggle('on', on); b.textContent = on ? '点读：开' : '点读'; }
  if (!on) { hidePop(); document.querySelectorAll('.rdx').forEach(x => x.remove()); }
  try { localStorage.setItem('em-rd', on ? '1' : ''); } catch (e) {}
}
function hidePop() { const p = $('#pop'); if (p) p.hidden = true; }
function showPop(el, html) {
  let p = $('#pop');
  if (!p) { p = document.createElement('div'); p.id = 'pop'; p.className = 'pop'; document.body.appendChild(p); }
  p.innerHTML = html; p.hidden = false; markSy(p);
  const r = el.getBoundingClientRect(), w = Math.min(300, innerWidth - 24);
  p.style.width = w + 'px';
  p.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
  const h = p.offsetHeight, below = r.bottom + 8 + h < innerHeight;
  p.style.top = (below ? r.bottom + 8 : r.top - h - 8) + scrollY + 'px';
}
document.addEventListener('click', e => {
  if (!RD.on) return;
  const sy = e.target.closest('.sy.k');
  if (sy && !e.target.closest('.pop')) {
    e.preventDefault(); e.stopPropagation();
    showPop(sy, `<b>${sy.innerHTML}</b>　${T(symOf(sy.dataset.k))}`);
    return;
  }
  const wl = e.target.closest('.wl.hasr');
  if (wl) {
    e.stopPropagation(); hidePop();
    const nx = wl.nextElementSibling;
    if (nx && nx.classList.contains('rdx')) { nx.remove(); wl.classList.remove('open'); return; }
    const i = +wl.dataset.w, rd = pick('rd') || [];
    const d = document.createElement('div'); d.className = 'rdx';
    d.innerHTML = `<div>${T(rd[i])}</div><button class="btn rdask">问这一行</button>`;
    d.querySelector('.rdask').onclick = ev => { ev.stopPropagation(); const w = (pick('write') || [])[i]; chatOpen({ label: '作业本第 ' + (i + 1) + ' 行', text: probCtx() + '\n学生问的是作业本写法的这一行：' + plain(typeof w === 'string' ? w : w[0]) }); };
    wl.after(d); wl.classList.add('open'); markSy(d);
    return;
  }
  if (!e.target.closest('.pop')) hidePop();
}, true);

/* ---------- 步骤里嵌入的知识点 ---------- */
function krefs(v, i) {
  return ((v.kst && v.kst[i]) || []).filter(id => KP[id]).map(id => { const k = KP[id]; return `<div class="kref"><button class="kchip" data-kp="${id}">知识点：${TX(k.title)}</button><p>${T(k.sum)}</p>${k.how ? `<p>${T(k.how)}</p>` : ''}</div>`; }).join('');
}

/* ---------- 知识点抽屉 ---------- */
// 知识点下的例题、作业列表：展开与否记在本机
let KUO = {};
try { KUO = JSON.parse(localStorage.getItem('em-kuo') || '{}'); } catch (e) {}
document.addEventListener('toggle', e => {
  const d = e.target; if (!d.matches || !d.matches('details.ku')) return;
  KUO[d.dataset.ku] = d.open; try { localStorage.setItem('em-kuo', JSON.stringify(KUO)); } catch (x) {}
}, true);
function kpBody(k, full) {
  const use = kpUse(k.id), ex = use.filter(isEx), hw = use.filter(p => !isEx(p));
  const li = arr => arr.map(p => `<a href="#${p.id}" class="ulink"><span>${p.no || p.nav}</span>${TX(p.short)}</a>`).join('');
  const blk = (z, t, arr) => arr.length ? `<details class="ku" data-ku="${z}"${KUO[z] ? ' open' : ''}><summary>${t}<i>${arr.length}</i></summary><div>${li(arr)}</div></details>` : '';
  const uses = use.length ? `<div class="kuse">${blk('e', '例题', ex)}${blk('h', '作业', hw)}</div>` : '';
  return `<p class="ksum">${T(k.sum)}</p>${k.how ? `<p class="khow">${T(k.how)}</p>` : ''}${uses}${k.body ? `<div class="kbody">${T(k.body)}</div>` : ''}${k.w ? '<div class="kw"></div>' : ''}
    ${full ? '' : `<a class="kfull" href="#kp-${k.id}">打开知识点页</a>`}`;
}
function openKD(id) {
  const k = KP[id]; if (!k) return;
  let d = $('#kd');
  if (!d) {
    d = document.createElement('aside'); d.id = 'kd'; d.className = 'kd';
    d.innerHTML = '<div class="kdh"><b></b><button class="btn" data-x>关闭</button></div><div class="kdb"></div>';
    document.body.appendChild(d);
    d.querySelector('[data-x]').onclick = () => { d.hidden = true; };
    d.addEventListener('click', e => { if (e.target.closest('a')) d.hidden = true; });
  }
  d.dataset.kp = id; d.querySelector('.kdh b').textContent = k.title;
  const b = d.querySelector('.kdb'); b.innerHTML = kpBody(k); b.scrollTop = 0;
  if (k.w) k.w(b.querySelector('.kw'));
  markSy(b); d.hidden = false;
  track('打开知识点', id);
}
document.addEventListener('click', e => { const c = e.target.closest('.kchip'); if (c) { e.stopPropagation(); openKD(c.dataset.kp); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const d = $('#kd'); if (d) d.hidden = true; hidePop(); } });
