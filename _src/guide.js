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
  d.querySelector('.kdh b').textContent = k.title;
  const b = d.querySelector('.kdb'); b.innerHTML = kpBody(k); b.scrollTop = 0;
  if (k.w) k.w(b.querySelector('.kw'));
  markSy(b); d.hidden = false;
  track('打开知识点', id);
}
document.addEventListener('click', e => { const c = e.target.closest('.kchip'); if (c) { e.stopPropagation(); openKD(c.dataset.kp); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const d = $('#kd'); if (d) d.hidden = true; hidePop(); } });

/* ---------- 问答框：调用 SiliconFlow，key 只存在本机浏览器 ---------- */
const AI = { url: 'https://api.siliconflow.cn/v1/chat/completions', model: 'deepseek-ai/DeepSeek-V3.2', keyName: 'sf-key' };
const chat = { msgs: [], ctx: null, busy: null };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function aiKey() { try { return localStorage.getItem(AI.keyName) || ''; } catch (e) { return ''; } }
function mdLite(t) {
  const lines = esc(t).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').split('\n'), out = [];
  let list = null;
  lines.forEach(l => {
    const m = l.match(/^\s*(?:[-*]|\d+[.、)])\s+(.*)$/);
    if (m) { (list = list || []).push('<li>' + m[1] + '</li>'); return; }
    if (list) { out.push('<ul>' + list.join('') + '</ul>'); list = null; }
    if (l.trim()) out.push('<p>' + l + '</p>');
  });
  if (list) out.push('<ul>' + list.join('') + '</ul>');
  return out.join('');
}
function probCtx() {
  const p = S.p; if (!p) return '';
  return `学生在看工程力学${p.no ? p.no : '作业第 ' + p.nav + ' 题'}「${p.title}」。原题：${plain(p.orig)}${p.given ? ' 已知：' + plain(p.given) : ''} 要求：${plain(p.ask)} 正确答案：${plain(pick('ans'))}`;
}
function stepCtx(i) {
  const st = allSteps(V())[i];
  return { label: `${S.p.no || S.p.nav} 第 ${i} 步`, text: probCtx() + `\n学生在第 ${i} 步「${plain(st[0])}」没看懂。这一步的讲解：${plain(st[1])}` };
}
function pageCtx() {
  if (S.p) return stepCtx(S.cur);
  const m = /^kp-(.+)$/.exec(location.hash.slice(1));
  if (m && KP[m[1]]) { const k = KP[m[1]]; return { label: '知识点 ' + k.title, text: `学生在看知识点「${k.title}」：${plain(k.sum)} ${plain(k.body)}` }; }
  return null;
}
function chatOpen(ctx) {
  let box = $('#aibox');
  if (!box) {
    box = document.createElement('section'); box.id = 'aibox'; box.className = 'aibox';
    box.innerHTML = '<div class="ai-h"><b>问答</b><button class="btn" data-ai="key">key</button><button class="btn" data-ai="new">新对话</button><button class="btn" data-ai="close">关闭</button></div>' +
      '<div class="ai-keyrow" hidden><input type="password" class="ai-keyin" placeholder="SiliconFlow API key" autocomplete="off" spellcheck="false"><button class="btn pri" data-ai="savekey">保存</button></div>' +
      '<div class="ai-log" aria-live="polite"></div><div class="ai-ctx" hidden></div>' +
      '<form class="ai-form"><textarea class="ai-in" rows="2" placeholder="问点什么" spellcheck="false"></textarea><button class="btn pri ai-send" type="submit">发送</button></form>';
    document.body.appendChild(box);
    box.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.ai; if (!a) return;
      if (a === 'close') box.hidden = true;
      if (a === 'new') { chat.msgs = []; $('.ai-log').innerHTML = ''; setCtx(pageCtx()); }
      if (a === 'key') { const r = $('.ai-keyrow'); r.hidden = !r.hidden; if (!r.hidden) $('.ai-keyin').focus(); }
      if (a === 'savekey') { const v = $('.ai-keyin').value.trim(); try { localStorage.setItem(AI.keyName, v); } catch (err) {} $('.ai-keyrow').hidden = !!v; $('.ai-keyin').value = ''; $('.ai-in').focus(); }
      if (a === 'dropctx') setCtx(null);
      if (a === 'stop' && chat.busy) chat.busy.abort();
    });
    $('.ai-form').addEventListener('submit', e => { e.preventDefault(); chatSend(); });
    $('.ai-in').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); chatSend(); } });
  }
  box.hidden = false;
  if (!aiKey()) $('.ai-keyrow').hidden = false;
  setCtx(ctx || pageCtx());
  $(aiKey() ? '.ai-in' : '.ai-keyin').focus();
}
function setCtx(c) {
  chat.ctx = c; const el = $('#aibox .ai-ctx'); if (!el) return;
  el.hidden = !c; el.innerHTML = c ? `<span>${esc(c.label)}</span><button class="btn" data-ai="dropctx">×</button>` : '';
}
function chatAdd(role, html) { const log = $('#aibox .ai-log'), d = document.createElement('div'); d.className = 'ai-m ' + role; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
async function chatSend() {
  const inp = $('.ai-in'), q = inp.value.trim();
  if (!q || chat.busy) return;
  const key = aiKey();
  if (!key) { $('.ai-keyrow').hidden = false; $('.ai-keyin').focus(); return; }
  inp.value = '';
  chatAdd('me', esc(q).replace(/\n/g, '<br>'));
  chat.msgs.push({ role: 'user', content: (chat.ctx ? chat.ctx.text + '\n\n' : '') + q });
  setCtx(null);
  track('提问', S.p ? S.p.id : location.hash);
  const sys = '你是工程力学课的助教，学生是零基础的职业本科学生，教材是《工程力学（理论力学与材料力学）》。回答先给结论，用短句，只写有用的；公式写成纯文本，如 F_Ax、ΣF_x = 0、sin30°；要计算就一步一步算出数；说清楚正负号和方向是怎么定的；页面给的题目、步骤和答案是对的，以它为准；不确定就说不确定。不写客套话，不用比喻，不用表情。';
  const out = chatAdd('ai', '<p class="ai-wait">…</p>');
  const send = $('.ai-send'); send.textContent = '停止'; send.type = 'button'; send.dataset.ai = 'stop';
  const ctl = new AbortController(); chat.busy = ctl;
  let txt = '';
  try {
    const r = await fetch(AI.url, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: AI.model, stream: true, temperature: 0.3, max_tokens: 1500, messages: [{ role: 'system', content: sys }].concat(chat.msgs.slice(-12)) })
    });
    if (!r.ok) {
      out.innerHTML = '<p class="ai-err">' + (r.status === 401 || r.status === 403 ? 'key 不对或已失效，点上面的 key 重新填。' : r.status === 429 ? '请求太频繁，等几秒再问。' : '出错了（' + r.status + '）。') + '</p>';
      chat.msgs.pop(); return;
    }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split('\n'); buf = parts.pop();
      for (const line of parts) {
        const m = line.match(/^data:\s*(.*)$/); if (!m || m[1] === '[DONE]') continue;
        try { const d = JSON.parse(m[1]); txt += (d.choices && d.choices[0].delta && d.choices[0].delta.content) || ''; } catch (err) {}
      }
      out.innerHTML = mdLite(txt) || '<p class="ai-wait">…</p>';
      const log = $('.ai-log'); log.scrollTop = log.scrollHeight;
    }
    chat.msgs.push({ role: 'assistant', content: txt });
  } catch (err) {
    if (err.name === 'AbortError') { out.innerHTML = mdLite(txt) + '<p class="ai-err">已停止</p>'; if (txt) chat.msgs.push({ role: 'assistant', content: txt }); else chat.msgs.pop(); }
    else { out.innerHTML = '<p class="ai-err">连不上，检查网络后再发一次。</p>'; chat.msgs.pop(); }
  } finally {
    chat.busy = null; send.textContent = '发送'; send.type = 'submit'; delete send.dataset.ai;
  }
}
