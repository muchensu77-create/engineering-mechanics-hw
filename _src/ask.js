/* ================= 问答：选中文字或某一块内容后提问 =================
   在 claude.ai 里打开时用打开者自己的 Claude；其他地方用 SiliconFlow，key 只存在本机浏览器 */
const AI = { url: 'https://api.siliconflow.cn/v1/chat/completions', model: 'deepseek-ai/DeepSeek-V4.1-Flash', keyName: 'sf-key' };
const chat = { msgs: [], ctx: null, busy: null, seen: '' };
const SYS = `你是“工程力学”期末复习助教，学生零基础、理科较弱，目标是通过考试。教材是《工程力学（理论力学与材料力学）》，内容有静力学、运动学、动力学、材料力学。
老师划的计算题重点：平面任意力系的平衡、点的合成运动（只考速度）、轴向拉伸与压缩。计算题按过程给分。
回答要求：先给结论，再分步说明，每一步写清用了哪个公式、数从哪来、正负号和方向怎么定；用短句和平常说法，术语第一次出现时用几个字解释；通常不超过 250 字，计算题可以长一些。公式写在 $...$ 里，用 LaTeX。不写客套话，不用比喻，不用表情，不确定就说不确定。
按课本约定：力矩、力偶矩逆时针为正；轴力拉为正；扭矩按右手螺旋法则，矢量与截面外法线一致为正；剪力使所取梁段顺时针转为正；弯矩使梁下边受拉为正；力用 N、长度用 mm 时应力得 MPa。页面给出的题目、步骤和答案以页面为准。`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function md(t) {
  const keep = [], K = (s, d) => { let h; try { h = katex.renderToString(s, { displayMode: d, throwOnError: false, strict: 'ignore', output: 'html' }); } catch (e) { h = esc(s); } keep.push(h); return `\u0001${keep.length - 1}\u0002`; };
  t = t.replace(/\$\$([\s\S]+?)\$\$/g, (m, s) => K(s, true)).replace(/\\\[([\s\S]+?)\\\]/g, (m, s) => K(s, true)).replace(/\\\(([\s\S]+?)\\\)/g, (m, s) => K(s, false)).replace(/\$([^$\n]+)\$/g, (m, s) => K(s, false));
  const L = esc(t).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/`([^`\n]+)`/g, '<code>$1</code>').split('\n'), o = []; let li = null, tb = null;
  const end = () => {
    if (li) { o.push(`<${li.g}${li.s > 1 ? ` start="${li.s}"` : ''}>${li.x.map(x => `<li>${x}</li>`).join('')}</${li.g}>`); li = null; }
    if (tb) { o.push('<div class="ai-tb"><table>' + tb.map((r, i) => '<tr>' + r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>'); tb = null; }
  };
  L.forEach(l => {
    let m;
    if ((m = /^\s*[-*•]\s+(.*)/.exec(l))) { if (!li || li.g !== 'ul') { end(); li = { g: 'ul', x: [] }; } li.x.push(m[1]); }
    else if ((m = /^\s*(\d+)[.、)]\s*(?!\d)(.*)/.exec(l))) { if (!li || li.g !== 'ol') { end(); li = { g: 'ol', x: [], s: +m[1] }; } li.x.push(m[2]); }
    else if (/^\s*\|.*\|\s*$/.test(l)) { if (/^[\s|:-]+$/.test(l)) return; if (!tb) { end(); tb = []; } tb.push(l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); }
    else if (l.trim()) { end(); o.push(`<p>${l.replace(/^#+\s*/, '')}</p>`); }
  });
  end();
  return o.join('').replace(/\u0001(\d+)\u0002/g, (m, i) => keep[+i]);
}

/* ---------- 引用的内容 ---------- */
const cutTo = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
function probCtx() {
  const p = S.p; if (!p) return '';
  const lk = lockInfo(p.id), v = V();
  return `工程力学${p.no || '作业第 ' + p.nav + ' 题'}「${plain(p.title)}」${p.variants.length > 1 ? `（图 ${v.label}）` : ''}\n原题：${plain(p.orig)}${p.given ? '\n已知：' + plain(p.given) : ''}\n要求：${plain(p.ask)}` +
    (lk ? '' : `\n页面上的步骤：${cutTo(allSteps(v).map((s, i) => `${i}. ${plain(s[0])}：${plain(s[1])}`).join('\n'), 2200)}\n正确答案：${plain(pick('ans'))}`);
}
function stepCtx(i) {
  const st = allSteps(V())[i];
  return { label: `${S.p.no || S.p.nav} 第 ${i} 步：${plain(st[0])}`, text: probCtx() + `\n\n他问的是第 ${i} 步「${plain(st[0])}」：${plain(st[1])}` };
}
const kpCtx = id => { const k = KP[id]; return k ? `知识点「${plain(k.title)}」：${plain(k.sum)} ${plain(k.how)} ${plain(k.body)}` : ''; };
const pageName = () => document.title.replace(/ · 工程力学讲解$/, '');
function pageCtx() {
  if (S.p) return { label: pageName(), text: probCtx() + `\n他现在看到第 ${S.cur} 步。` };
  if (UCUR) return { label: pageName(), text: UCUR.kps.map(kpCtx).join('\n') };
  return null;
}
const flat = n => {
  const d = document.createElement('div'); d.append(n);
  d.querySelectorAll('svg, button, input, summary i').forEach(x => x.remove());
  d.querySelectorAll('.fr').forEach(x => { if (x.children.length > 1) x.children[0].append('/'); });
  d.querySelectorAll('sub').forEach(x => x.replaceWith('_' + x.textContent)); d.querySelectorAll('sup').forEach(x => x.replaceWith('^' + x.textContent));
  d.querySelectorAll('p, li, tr, td, th, div').forEach(x => x.append(' '));
  return d.textContent.replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').trim();
};
const ASKABLE = '#steps li, .wl, .wg, #fig, .exq, .kpc, #kd .kdb, .orig, .given, .ans, #pit li, table.sum tr, .lead';
function ctxOf(node, sel) {
  const el = node.nodeType === 1 ? node : node.parentElement, b = el.closest(ASKABLE) || el;
  let label = '', text = '';
  const li = b.closest('#steps li'), kc = b.closest('.kpc'), kd = b.closest('#kd'), wg = b.closest('.wg');
  const kid = kc ? kc.id.slice(3) : kd ? kd.dataset.kp : '';
  if (li && S.p) {
    const i = +li.dataset.i, c = stepCtx(i), q = V().qz && V().qz[i]; label = c.label; text = c.text;
    if (q && el.closest('.qz')) text += `\n这一步的小题：${plain(q[0])} 选项：${q[1].map(plain).join('；')}。正确选项：${plain(q[1][q[2]])}`;
  } else if (kid) {
    label = (wg ? '演示：' : '知识点：') + plain(KP[kid].title); text = kpCtx(kid);
    if (wg) { const r = wg.querySelector('.readout'); text += '\n页面上有这个知识点的演示图' + (r ? '，当前读数：' + flat(r.cloneNode(true)) : ''); }
  } else if (b.closest('.exq')) {
    const e = b.closest('.exq'), x = EXAM[+e.dataset.x]; label = x[0]; text = `老师复习提纲里的概念题「${x[0]}」，参考答案：${plain(x[2])}`;
  } else if (S.p && b.closest('.prob')) {
    text = probCtx(); label = (S.p.no || S.p.nav) + (b.closest('#fig') ? ' 的图' : '：' + cutTo(flat(b.cloneNode(true)), 40));
    if (b.closest('#fig')) { const r = $('#readout'); text += `\n他问的是题图，现在显示第 ${S.cur} 步的画面。` + (r ? '当前读数：' + flat(r.cloneNode(true)) : ''); }
    else text += '\n他问的是这一处：' + cutTo(flat(b.cloneNode(true)), 400);
  } else { text = cutTo(flat(b.cloneNode(true)), 1200); label = cutTo(text, 60); }
  return { label: sel ? cutTo(sel, 80) : label, text: `学生正在看“${pageName()}”。${sel ? `他选中的文字：“${cutTo(sel, 600)}”。` : ''}\n所在内容：\n${text}` };
}

/* ---------- 面板 ---------- */
function chatBox() {
  let box = $('#aibox'); if (box) return box;
  box = document.createElement('aside'); box.id = 'aibox'; box.className = 'aibox'; box.hidden = true; box.setAttribute('aria-label', '问答');
  box.innerHTML = '<div class="ai-h"><b>问答</b><button class="btn" data-ai="key">key</button><button class="btn" data-ai="new">清空</button><button class="btn" data-ai="close">关闭</button></div>' +
    '<form class="ai-keyrow" hidden><input type="password" class="ai-keyin" placeholder="SiliconFlow key" autocomplete="off" spellcheck="false"><button class="btn pri">保存</button></form>' +
    '<div class="ai-log" aria-live="polite"></div><div class="ai-ctx" hidden><span></span><button type="button" data-ai="dropctx" aria-label="去掉引用">×</button></div>' +
    '<div class="ai-q" hidden><button class="btn">没看懂，换个简单的说法</button><button class="btn">这一步的数从哪来？</button><button class="btn">出一道类似的题</button></div>' +
    '<form class="ai-form"><textarea class="ai-in" rows="2" placeholder="输入问题" aria-label="问题" spellcheck="false"></textarea><button class="btn pri ai-send">发送</button></form>';
  document.body.appendChild(box);
  box.addEventListener('click', e => {
    const a = e.target.dataset && e.target.dataset.ai;
    if (a === 'close') chatClose();
    if (a === 'new') { if (chat.busy) chat.busy.abort(); chat.msgs = []; chat.seen = ''; $('.ai-log').innerHTML = ''; setCtx(null); }
    if (a === 'key') { const r = $('.ai-keyrow'); r.hidden = !r.hidden; if (!r.hidden) $('.ai-keyin').focus(); }
    if (a === 'dropctx') setCtx(null);
    if (e.target.closest('.ai-q button')) chatSend(e.target.textContent);
  });
  $('.ai-keyrow').addEventListener('submit', e => { e.preventDefault(); const v = $('.ai-keyin').value.trim(); try { localStorage.setItem(AI.keyName, v); } catch (x) {} $('.ai-keyin').value = ''; $('.ai-keyrow').hidden = true; $('.ai-in').focus(); });
  $('.ai-form').addEventListener('submit', e => { e.preventDefault(); if (chat.busy) chat.busy.abort(); else chatSend(); });
  $('.ai-in').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && innerWidth >= 700) { e.preventDefault(); chatSend(); } });
  if (inClaude()) $('[data-ai=key]').hidden = true;
  return box;
}
function chatOpen(ctx) {
  const box = chatBox(); box.hidden = false; document.documentElement.classList.add('qa'); hideSel();
  if (ctx) setCtx(ctx);
  if (!matchMedia('(pointer:coarse)').matches) $('.ai-in').focus({ preventScroll: true });
}
function chatClose() { const box = $('#aibox'); if (box) box.hidden = true; document.documentElement.classList.remove('qa'); fitKb(); }
function setCtx(c) { chat.ctx = c; const el = $('#aibox .ai-ctx'); if (!el) return; el.hidden = !c; $('#aibox .ai-q').hidden = !c; if (c) el.querySelector('span').textContent = c.label; }
const VV = window.visualViewport;
function fitKb() { const box = $('#aibox'); if (!VV || !box) return; const k = !box.hidden && innerWidth < 1000 && VV.scale < 1.05 && innerHeight - VV.height > 140; box.classList.toggle('kbd', k); box.style.top = k ? Math.round(VV.offsetTop) + 'px' : ''; box.style.height = k ? Math.round(VV.height) + 'px' : ''; }
if (VV) { VV.addEventListener('resize', fitKb); VV.addEventListener('scroll', fitKb); }
function say(c, h) { const log = $('#aibox .ai-log'), d = document.createElement('div'); d.className = 'ai-m ' + c; d.innerHTML = h; log.append(d); log.scrollTop = log.scrollHeight; return d; }

/* ---------- 发送 ---------- */
let claudeP = null; const inClaude = () => !!(window.claude && window.claude.use);
const getClaude = () => claudeP || (claudeP = inClaude() ? window.claude.use('sample').catch(() => null) : Promise.resolve(null));
if (inClaude()) getClaude();
async function viaSF(msgs, onText, signal) {
  let key = ''; try { key = localStorage.getItem(AI.keyName) || ''; } catch (e) {}
  if (!key) { $('.ai-keyrow').hidden = false; $('.ai-keyin').focus(); throw { say: '填入 SiliconFlow 的 key 后可以提问。' }; }
  const r = await fetch(AI.url, { method: 'POST', signal, headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: AI.model, stream: true, temperature: 0.3, max_tokens: 1800, messages: [{ role: 'system', content: SYS }].concat(msgs) }) });
  if (!r.ok) throw { say: r.status === 401 || r.status === 403 ? 'key 不对或已失效，点上面的 key 重新填。' : r.status === 429 ? '请求太频繁，等几秒再问。' : '出错了（' + r.status + '）。' };
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', t = '';
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    buf += dec.decode(value, { stream: true }); const p = buf.split('\n'); buf = p.pop();
    for (const l of p) { const m = l.match(/^data:\s*(.*)$/); if (!m || m[1] === '[DONE]') continue; try { const d = JSON.parse(m[1]); t += (d.choices && d.choices[0].delta && d.choices[0].delta.content) || ''; } catch (e) {} }
    onText(t);
  }
  return t;
}
async function askModel(h, onText, signal) {
  const Q = await getClaude();
  if (Q) { const m = h.map(x => ({ ...x })); m[0].content = SYS + '\n\n' + m[0].content; const r = await Q(m, { onText: x => onText(x.text), signal, cache: false, modelTier: 'default' }); return r.text; }
  if (inClaude()) throw { say: '这个窗口里用不了问答，请在 claude.ai 登录后打开。' };
  return viaSF(h, onText, signal);
}
const why = e => e.say || (e.code === 'rate_limited' ? '请求太频繁，等一会儿再试。' : e.code === 'not_granted' ? '没有允许页面使用 Claude。' : '连不上，检查网络后再试一次。');
async function chatSend(q) {
  const inp = $('.ai-in'); q = (q || inp.value).trim(); if (!q || chat.busy) return; inp.value = '';
  const c = chat.ctx, pc = c ? null : pageCtx(), fresh = pc && chat.seen !== pc.label;
  say('me', (c ? `<q>${esc(c.label)}</q>` : '') + esc(q).replace(/\n/g, '<br>')); setCtx(null);
  if (pc) chat.seen = pc.label;
  chat.msgs.push({ role: 'user', content: (c ? c.text + '\n\n' : fresh ? '学生正在看：\n' + pc.text + '\n\n' : '') + '学生的问题：' + q });
  track('提问', S.p ? S.p.id : location.hash);
  const out = say('ai', '<p class="ai-wait">正在回答</p>'), log = $('.ai-log'), ctl = new AbortController(); chat.busy = ctl; $('.ai-send').textContent = '停止'; let t = '';
  const put = x => { t = x; const low = log.scrollHeight - log.scrollTop - log.clientHeight < 60; out.innerHTML = md(t) || '<p class="ai-wait">正在回答</p>'; if (low) log.scrollTop = log.scrollHeight; };
  try {
    const h = chat.msgs.slice(-9); while (h.length && h[0].role !== 'user') h.shift();
    put(await askModel(h, put, ctl.signal)); chat.msgs.push({ role: 'assistant', content: t });
  } catch (e) {
    const ab = ctl.signal.aborted; if (t && ab) chat.msgs.push({ role: 'assistant', content: t }); else { chat.msgs.pop(); chat.seen = ''; }
    out.innerHTML = (t ? md(t) : '') + `<p class="ai-err">${esc(ab ? '已停止' : why(e))}</p>`; if (!t && !ab) { inp.value = q; if (c) setCtx(c); }
  } finally { chat.busy = null; $('.ai-send').textContent = '发送'; }
}

/* ---------- 选中后提问：电脑右键，手机长按 ---------- */
const amenu = document.createElement('div'); amenu.id = 'amenu'; amenu.hidden = true; amenu.setAttribute('role', 'menu');
amenu.innerHTML = '<button type="button" data-a="sel">问选中的内容</button><button type="button" data-a="blk"></button><button type="button" data-a="copy">复制</button>';
const selbar = document.createElement('div'); selbar.id = 'selbar'; selbar.hidden = true;
selbar.innerHTML = '<button type="button" data-a="sel">问选中的字</button><button type="button" data-a="blk">问这一块</button><button type="button" data-a="x">取消</button>';
document.body.append(amenu, selbar);
let touchIn = false, mctx = null, held = null;
const inPage = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest('#main, #kd')); };
const picked = () => { const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return null; const n = s.getRangeAt(0).commonAncestorContainer; if (!inPage(n)) return null; const t = flat(s.getRangeAt(0).cloneContents()) || s.toString().trim(); return t ? { n: inPage(s.anchorNode) ? s.anchorNode : n, t } : null; };
const blockAt = t => t.closest && inPage(t) && t.closest(ASKABLE);
addEventListener('pointerdown', e => { touchIn = e.pointerType === 'touch'; if (!e.target.closest('#amenu')) amenu.hidden = true; }, true);
document.addEventListener('contextmenu', e => {
  if (touchIn || e.shiftKey || !inPage(e.target) || e.target.closest('a, input, textarea, button')) return;
  const p = picked(), b = blockAt(e.target); if (!p && !b) return; e.preventDefault();
  mctx = { sel: p && ctxOf(p.n, p.t), txt: p && p.t, blk: b && ctxOf(b) };
  const q = a => amenu.querySelector(`[data-a=${a}]`); q('sel').hidden = !p; q('copy').hidden = !p; q('blk').hidden = !b;
  q('blk').textContent = !b ? '' : b.matches('.wg, #fig') ? '问这张图' : b.matches('#steps li') ? '问这一步' : b.matches('.kpc, .kdb') ? '问这个知识点' : b.matches('.orig, .given') ? '问这道题' : '问整段';
  amenu.hidden = false; amenu.style.left = Math.min(e.clientX, innerWidth - amenu.offsetWidth - 8) + 'px'; amenu.style.top = Math.min(e.clientY, innerHeight - amenu.offsetHeight - 8) + 'px';
  amenu.querySelector('button:not([hidden])').focus({ preventScroll: true });
});
amenu.onclick = e => { const a = e.target.dataset.a; if (!a) return; amenu.hidden = true; if (a === 'copy') { if (navigator.clipboard) navigator.clipboard.writeText(mctx.txt).catch(() => {}); } else chatOpen(mctx[a]); };
addEventListener('scroll', () => { amenu.hidden = true; }, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape') amenu.hidden = true; });
function hideSel() { selbar.hidden = true; if (held) { held.classList.remove('held'); held = null; } }
let selT = 0;
document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(() => {
  if (!touchIn) return; const p = picked();
  if (p) { selbar.hidden = false; selbar.querySelector('[data-a=sel]').hidden = false; selbar._sel = ctxOf(p.n, p.t); const b = blockAt(p.n.nodeType === 1 ? p.n : p.n.parentElement); selbar._blk = b ? ctxOf(b) : null; selbar.querySelector('[data-a=blk]').hidden = !b; }
  else if (!held) selbar.hidden = true;
}, 180); });
// 长按图：图里没有可选的文字，直接给出提问条
let lp = 0;
document.addEventListener('touchstart', e => { const g = e.target.closest && e.target.closest('.wg svg, #fig svg'); clearTimeout(lp); if (!g || !inPage(g) || e.touches.length > 1) return; lp = setTimeout(() => { const b = g.closest('.wg, #fig'); hideSel(); held = b; b.classList.add('held'); selbar._blk = ctxOf(b); selbar.querySelector('[data-a=sel]').hidden = true; selbar.querySelector('[data-a=blk]').hidden = false; selbar.hidden = false; }, 550); }, { passive: true });
['touchend', 'touchmove', 'touchcancel'].forEach(n => document.addEventListener(n, () => clearTimeout(lp), { passive: true }));
selbar.onclick = e => { const a = e.target.dataset.a; if (!a) return; const c = a === 'sel' ? selbar._sel : a === 'blk' ? selbar._blk : null; const s = getSelection(); if (s) s.removeAllRanges(); hideSel(); if (c) chatOpen(c); };
