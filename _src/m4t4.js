/* ================= 模块四 任务四 弯曲：知识点、例题、作业 ================= */
(() => {
taskDesc('t44', '梁受垂直于轴线的横向力或纵向对称面内的力偶作用，轴线弯成曲线。横截面上有剪力和弯矩；正应力 $σ=#frac{My}{I_z}$ 控制强度，挠度和转角控制刚度。');

/* ---------- 数值格式 ---------- */
const n2 = v => String(+(+v).toFixed(2));
const fr = v => { v = Math.abs(v); for (let d = 1; d <= 144; d++) { const n = Math.round(v * d); if (n && Math.abs(n / d - v) < 1e-6 * Math.max(1, v)) return [n, d]; } return null; };
// 符号单位：sy('qa²')(1.5) → '3qa²/2'
const sy = u => v => { const r = fr(v); if (!r) return n2(Math.abs(v)) + u; const [n, d] = r; return (n === 1 && u ? '' : n) + u + (d > 1 ? '/' + d : ''); };
const nu = u => v => n2(Math.abs(v)) + ' ' + u;
const KN = [nu('kN'), nu('kN·m')];
const QA = [sy('qa'), sy('qa²')];

/* ---------- 梁的约束力和内力 ----------
   B = { L, sup: [['pin'|'roller'|'fixL'|'fixR', x]], P: [[x, F, 标签]], C: [[x, M, 标签]], Q: [[x1, x2, q, 标签]] }
   F、q 向上为正，M 逆时针为正。 */
function reac(B) {
  if (B.R) return B;
  const P = B.P || [], C = B.C || [], Q = B.Q || [];
  const Fy = P.reduce((s, p) => s + p[1], 0) + Q.reduce((s, d) => s + d[2] * (d[1] - d[0]), 0);
  const mo = o => P.reduce((s, p) => s + (p[0] - o) * p[1], 0) + C.reduce((s, c) => s + c[1], 0) + Q.reduce((s, d) => s + d[2] * (d[1] - d[0]) * ((d[0] + d[1]) / 2 - o), 0);
  if (B.sup.length === 2) { const xa = B.sup[0][1], xb = B.sup[1][1], Rb = -mo(xa) / (xb - xa); B.R = [[xa, -Fy - Rb], [xb, Rb]]; B.RC = []; }
  else { const x0 = B.sup[0][1]; B.R = [[x0, -Fy]]; B.RC = [[x0, -mo(x0)]]; }
  return B;
}
// 截面 x 处的 [F_Q, M]，r 为真取右邻截面
function qm(B, x, r) {
  reac(B);
  const xx = x + (r ? 1e-9 : -1e-9);
  let q = 0, m = 0;
  (B.P || []).concat(B.R).forEach(([xi, F]) => { if (xi < xx) { q += F; m += F * (xx - xi); } });
  (B.C || []).concat(B.RC).forEach(([xi, M]) => { if (xi < xx) m -= M; });
  (B.Q || []).forEach(([x1, x2, w]) => { if (xx > x1) { const e = Math.min(xx, x2); q += w * (e - x1); m += w * (e - x1) * (xx - (x1 + e) / 2); } });
  return [q, m];
}
const bps = B => [...new Set([0, B.L, ...(B.P || []).map(p => p[0]), ...(B.C || []).map(c => c[0]), ...(B.Q || []).flatMap(d => [d[0], d[1]]), ...B.sup.map(s => s[1]), ...(B.br || [])])].sort((a, b) => a - b);
function mk(B) { reac(B); B.x0 = B.x0 != null ? B.x0 : 70; B.s = B.s || 420 / B.L; B.y = B.y || 70; B.f = B.f || QA; return B; }
const BX = (B, x) => B.x0 + x * B.s;

/* ---------- 图元 ---------- */
// 向上的均布载荷（画在梁上方，箭头朝上）
function qUp(x1, x2, y, o = {}) {
  const h = o.h || 32, n = Math.max(3, Math.round((x2 - x1) / 24));
  let s = `<line x1="${f(x1)}" y1="${f(y - h)}" x2="${f(x2)}" y2="${f(y - h)}"/>`;
  for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n; s += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x)}" y2="${f(y - h + 8)}"/><path d="M${f(x)},${f(y - h + 1)} L${f(x - 3.5)},${f(y - h + 9)} L${f(x + 3.5)},${f(y - h + 9)} Z"/>`; }
  s += `<text x="${f((x1 + x2) / 2)}" y="${f(y - h - 8)}" class="lb" text-anchor="middle">${lab(o.l || 'q')}</text>`;
  return D.g(s, o, 'ql');
}
// 教材式集中力偶：竖线加上下两个反向水平箭头，cw 为顺时针
function cplS(x, y, cw, l, o = {}) {
  const c = { k: 'known', u: 'unk', r: 'res' }[o.c || 'k'], h = o.hh || 26, w = 24, d = cw ? 1 : -1;
  let s = `<line x1="${f(x)}" y1="${f(y - h)}" x2="${f(x)}" y2="${f(y + h)}" style="stroke:var(--${c});stroke-width:2"/>`;
  s += D.arrow(x, y - h, x + d * w, y - h, { c: o.c || 'k', h: 9, w: 4 }) + D.arrow(x, y + h, x - d * w, y + h, { c: o.c || 'k', h: 9, w: 4 });
  if (l) s += `<text x="${f(o.lp ? o.lp[0] : x + d * 6)}" y="${f(o.lp ? o.lp[1] : y - h - 7)}" class="lb" style="fill:var(--${c})" text-anchor="${o.la || (cw ? 'start' : 'end')}">${lab(l)}</text>`;
  return D.g(s, o);
}
// 梁的简图：支座、载荷、尺寸、点名；o.rs 起显示约束力（同时支座变淡）
function beamFig(B, o = {}) {
  mk(B);
  const y = B.y, X = x => BX(B, x), L = B.L, ql = (B.Q || []).length, inQ = x => (B.Q || []).some(d => x >= d[0] - 1e-9 && x <= d[1] + 1e-9);
  const rs = o.rs != null ? o.rs : 1, sk = rs > 0 ? { dk: rs } : {};
  let s = '';
  B.sup.forEach(([t, x]) => {
    if (t === 'pin') s += D.fixed(X(x), y, 0, sk);
    else if (t === 'roller') s += D.roller(X(x), y, 0, sk);
    else s += D.wall(X(x), y - 40, y + 40, t === 'fixL' ? 1 : -1, sk);
  });
  s += D.rod([[X(0), y], [X(L), y]]);
  B.sup.forEach(([t, x]) => { if (t === 'pin' || t === 'roller') s += D.pin(X(x), y); });
  (B.Q || []).forEach(([x1, x2, w, l]) => { s += w < 0 ? D.q(X(x1), X(x2), y - 5, { h: 30, l: l || 'q' }) : qUp(X(x1), X(x2), y - 5, { h: 30, l: l || 'q' }); });
  (B.P || []).forEach(([x, F, l, lp]) => {
    const len = inQ(x) ? 56 : 44, px = X(x);
    if (F < 0) s += D.ai(px, y - 5, len, 270, { g: 0, l, lp: lp || [px + 6, y - len + 2], la: 'start' });
    else s += D.ai(px, y + 5, len, 90, { g: 0, l, lp: lp || [px + 6, y + len + 2], la: 'start' });
  });
  (B.C || []).forEach(([x, M, l, lp, la]) => { s += cplS(X(x), y, M < 0, l, { lp, la }); });
  (B.dims || []).forEach(([x1, x2, l]) => { s += D.dim(X(x1), y + 84, X(x2), y + 84, l, { off: 13 }); });
  (B.pts || []).forEach(([n, x, dx, dy]) => { s += D.txt(X(x) + (dx || 0), y + (dy != null ? dy : -14), n); });
  (o.cut || []).forEach(([x, n, dx]) => { const px = X(x) + (dx || 0); s += D.ln(px, y - 24, px, y + 24, 'cut', o.cs != null ? { s: o.cs } : {}) + D.note(px, y + 38, n, { c: 'r' }); });
  if (rs >= 0 && !o.noR) {
    const rl = B.rl || [], fm = B.f[0], fmM = B.f[1];
    B.R.forEach(([x, F], i) => {
      if (Math.abs(F) < 1e-9) return;
      const px = X(x), ar = F > 0 ? D.ai(px, y + 5, 38, 90, { c: 'r', g: 0 }) : D.af(px, y + 5, 38, 270, { c: 'r', g: 0 });
      const dx = (B.rdx || [])[i] || 8, an = dx < 0 ? 'end' : 'start';
      s += D.g(ar + D.txt(px + dx, y + 42, rl[i] || 'F', 'lb', { a: an }) + D.note(px + dx, y + 68, fm(F), { c: 'r', a: an }), { s: rs });
    });
    B.RC.forEach(([x, M]) => {
      if (Math.abs(M) < 1e-9) return;
      const px = X(x) + (x < L / 2 ? 30 : -30);
      s += D.g(D.couple(px, y, 18, M < 0, '', { c: 'r' }) + D.txt(px, y - 28, B.ml || 'M_A', 'lb') + D.note(px + (x < L / 2 ? 24 : -24), y + 36, fmM(M), { c: 'r', a: x < L / 2 ? 'start' : 'end' }), { s: rs });
    });
  }
  return s;
}
// 取样：含跳变两侧的值
function samp(B, K) {
  const xs = bps(B), out = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1], n = Math.max(2, Math.ceil((b - a) * B.s / 5));
    for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; out.push([x, qm(B, x, k < n)[K]]); }
  }
  return out;
}
// 剪力图（kind='Q'）或弯矩图（'M'），基线 yb，正值在上方
function dia(B, kind, yb, o = {}) {
  mk(B);
  const K = kind === 'Q' ? 0 : 1, pts = samp(B, K), X = x => BX(B, x);
  const mx = o.mx || Math.max(1e-9, ...pts.map(p => Math.abs(p[1]))), k = (o.h || 44) / mx, Y = v => yb - v * k, tol = mx * 1e-5;
  const fm = o.f || B.f[K];
  let s = D.ln(X(0), yb, X(B.L) + 16, yb, 'ln') + D.txt(X(B.L) + 24, yb + 5, 'x', 'pt') + D.txt(X(0) - 22, yb - 14, kind === 'Q' ? 'F_Q' : 'M', 'pt');
  const d = 'M' + f(X(0)) + ',' + f(yb) + pts.map(p => 'L' + f(X(p[0])) + ',' + f(Y(p[1]))).join('') + 'L' + f(X(B.L)) + ',' + f(yb) + 'Z';
  let h = '';
  for (let px = X(0) + 5; px < X(B.L) - 1; px += 9) { const v = qm(B, (px - B.x0) / B.s, true)[K]; if (Math.abs(v * k) > 2.5) h += `<line x1="${f(px)}" y1="${f(yb)}" x2="${f(px)}" y2="${f(Y(v) + (v > 0 ? 1 : -1))}"/>`; }
  s += `<g style="stroke:var(--geo);stroke-width:.8">${h}</g><path d="${d}" style="fill:color-mix(in srgb,var(--${K ? 'res' : 'unk'}) 7%,transparent);stroke:var(--ink);stroke-width:1.8;stroke-linejoin:round"/>`;
  // 数值标注
  const xs = bps(B), L = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1], v0 = qm(B, a, true)[K], v1 = qm(B, b, false)[K], vm = qm(B, (a + b) / 2, true)[K];
    if (Math.abs(v0 - vm) < tol && Math.abs(v1 - vm) < tol) L.push({ x: (a + b) / 2, v: v0, a: 'middle' });
    else { L.push({ x: a, v: v0, a: 'start' }); L.push({ x: b, v: v1, a: 'end' }); }
    if (K === 1 && !o.noE) { const q0 = qm(B, a, true)[0], q1 = qm(B, b, false)[0]; if (q0 * q1 < 0 && Math.abs(q0) > tol && Math.abs(q1) > tol && (B.Q || []).some(dd => dd[0] <= a + 1e-9 && dd[1] >= b - 1e-9)) { const xe = a + q0 / (q0 - q1) * (b - a); L.push({ x: xe, v: qm(B, xe, true)[1], a: 'middle', e: 1 }); } }
  }
  L.forEach(p => { if (p.a !== 'end') return; const q = L.find(z => z.a === 'start' && Math.abs(z.x - p.x) < 1e-9); if (q && Math.abs(p.v - q.v) < tol) { p.a = 'middle'; q.del = 1; } });
  const box = [], hit = b => box.some(c => b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3]);
  const wd = t => [...String(t)].length * 7.9;
  L.filter(p => !p.del).sort((p, q) => Math.abs(q.v) - Math.abs(p.v)).forEach(p => {
    if (Math.abs(p.v) < tol || (o.skip && o.skip(p.x, p.v))) return;
    const t = fm(p.v), w = wd(t), px = X(p.x) + (p.a === 'start' ? 4 : p.a === 'end' ? -4 : 0), x0 = p.a === 'start' ? px : p.a === 'end' ? px - w : px - w / 2;
    let py = Y(p.v) + (p.v > 0 ? -6 : 16) + ((o.dy && o.dy(p.x, p.v)) || 0), b;
    let qx = px;
    for (const [ddx, ddy] of [[0, 0], [0, 1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, 2]]) { const yy = py + (p.v > 0 ? -14 : 14) * ddy, xx = ddx * (w / 2 + 6); b = [x0 + xx - 1, yy - 12, x0 + xx + w + 1, yy + 3]; if (!hit(b)) { py = yy; qx = px + xx; break; } }
    box.push(b); s += D.note(qx, py, t, { c: 'r', a: p.a });
  });
  // 正负号
  const reg = [];
  pts.forEach(([x, v]) => { const sg = Math.abs(v) < tol ? 0 : Math.sign(v); const r = reg[reg.length - 1]; if (sg && r && r.sg === sg && x - r.x1 < 1e-6 + B.L / 50) { r.x1 = x; r.a += Math.abs(v); r.ax += x * Math.abs(v); } else if (sg) reg.push({ sg, x0: x, x1: x, a: Math.abs(v), ax: x * Math.abs(v) }); });
  reg.filter(r => (r.x1 - r.x0) * B.s > 26).forEach(r => {
    if ((o.nosg || []).some(x => x >= r.x0 && x <= r.x1)) return;
    const xc = r.ax / r.a;
    for (const dx of [0, -0.12, 0.12, -0.25, 0.25, -0.38, 0.38]) {
      const x = xc + dx * (r.x1 - r.x0); if (x <= r.x0 || x >= r.x1) continue;
      const v = qm(B, x, true)[K], hv = Math.abs(v * k), px = X(x), yy = hv >= 20 ? yb - r.sg * hv / 2 + 5 : yb - r.sg * (hv + 12) + 5, b = [px - 9, yy - 13, px + 9, yy + 4];
      if (!hit(b)) { box.push(b); s += D.note(px, yy, r.sg > 0 ? '⊕' : '⊖', { a: 'middle' }); break; }
    }
  });
  return D.g(s, o.g || {});
}
// 梁 + 剪力图 + 弯矩图；o.sq、o.sm 为两图出现的步号，o.sd 为分段虚线
function full(B, o = {}) {
  mk(B);
  const ext = K => { const p = samp(B, K), mx = o['mx' + K] || Math.max(1e-9, ...p.map(z => Math.abs(z[1]))), k = (o.h || 44) / mx; return [Math.max(0, ...p.map(z => z[1])) * k, Math.max(0, ...p.map(z => -z[1])) * k]; };
  const [qp, qn] = ext(0), [mp, mn] = ext(1), top = B.y + ((B.dims || []).length ? 116 : 86) + (o.gap || 0);
  const yQ = top + qp + 20, yM = o.noQ ? top + mp + 20 : yQ + qn + 44 + mp + 20;
  B.yQ = yQ; B.yM = yM; B.bot = yM + mn;
  let s = beamFig(B, o);
  if (o.sd != null) s += D.g(bps(B).map(x => D.ln(BX(B, x), B.y + 30, BX(B, x), yM + mn + 8, 'dsh')).join(''), { s: o.sd });
  if (!o.noQ) s += dia(B, 'Q', yQ, Object.assign({ g: o.sq != null ? { s: o.sq } : {} }, o.oq || {}, o.mx0 ? { mx: o.mx0 } : {}));
  if (!o.noM) s += dia(B, 'M', yM, Object.assign({ g: o.sm != null ? { s: o.sm } : {} }, o.om || {}, o.mx1 ? { mx: o.mx1 } : {}));
  return s;
}
// 曲线
const curve = (fn, x0, x1, n, cls = 'ln', o = {}) => { let d = ''; for (let i = 0; i <= n; i++) { const t = x0 + (x1 - x0) * i / n, p = fn(t); d += (i ? 'L' : 'M') + f(p[0]) + ',' + f(p[1]); } return `<path d="${d}" class="${cls}"${at(o)}/>`; };
const polyF = (pts, style, o = {}) => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" style="${style}"${at(o)}/>`;
const FILL = c => `fill:color-mix(in srgb,var(--${c}) 14%,transparent);stroke:var(--${c});stroke-width:1.6`;
// 线性正应力分布：截面边缘 yt、yb（屏幕），σ 上、下边缘值（拉正），画在 x 处，k 为每 MPa 的像素
function sigLin(x, yt, yb, st, sb, k, o = {}) {
  const y0 = yt + (yb - yt) * st / (st - sb || 1e-9);
  let s = D.ln(x, yt - 6, x, yb + 6, 'ln') + polyF([[x, yt], [x + st * k, yt], [x + sb * k, yb], [x, yb]], FILL(o.c || 'unk'));
  for (let yy = yt + 4; yy < yb; yy += 8) { const sv = st + (sb - st) * (yy - yt) / (yb - yt); s += `<line x1="${f(x)}" y1="${f(yy)}" x2="${f(x + sv * k)}" y2="${f(yy)}" style="stroke:var(--${o.c || 'unk'});stroke-width:.8"/>`; }
  if (o.lt) s += D.note(x + st * k + (st >= 0 ? 4 : -4), yt + 4, o.lt, { c: 'r', a: st >= 0 ? 'start' : 'end' });
  if (o.lb) s += D.note(x + sb * k + (sb >= 0 ? 4 : -4), yb + 4, o.lb, { c: 'r', a: sb >= 0 ? 'start' : 'end' });
  return D.g(s, o.g || {});
}
// T 形截面（翼缘宽 bf、厚 tf，腹板宽 bw、高 hw），顶边中心 (cx, yt)，k 像素/单位；倒置 inv
function tSec(cx, yt, bf, tf, bw, hw, k, inv) {
  const H = (tf + hw) * k;
  const p = inv ? [[cx - bw * k / 2, yt], [cx + bw * k / 2, yt], [cx + bw * k / 2, yt + hw * k], [cx + bf * k / 2, yt + hw * k], [cx + bf * k / 2, yt + H], [cx - bf * k / 2, yt + H], [cx - bf * k / 2, yt + hw * k], [cx - bw * k / 2, yt + hw * k]]
    : [[cx - bf * k / 2, yt], [cx + bf * k / 2, yt], [cx + bf * k / 2, yt + tf * k], [cx + bw * k / 2, yt + tf * k], [cx + bw * k / 2, yt + H], [cx - bw * k / 2, yt + H], [cx - bw * k / 2, yt + tf * k], [cx - bf * k / 2, yt + tf * k]];
  return `<polygon points="${p.map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" class="body"/>`;
}
// 槽形截面（开口向下）
function uSec(cx, yt, B0, H0, t, tw, k) {
  const b = B0 * k / 2, h = H0 * k, T0 = t * k, w = tw * k;
  const p = [[cx - b, yt], [cx + b, yt], [cx + b, yt + h], [cx + b - w, yt + h], [cx + b - w, yt + T0], [cx - b + w, yt + T0], [cx - b + w, yt + h], [cx - b, yt + h]];
  return `<polygon points="${p.map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" class="body"/>`;
}
const zAxis = (x1, x2, y, l = 'z') => D.arrow(x1, y, x2, y, { c: 'ax', h: 8, w: 3.5, l, lp: [x2 + 10, y + 5] });
const yAxis = (x, y1, y2, l = 'y') => D.arrow(x, y1, x, y2, { c: 'ax', h: 8, w: 3.5, l, lp: [x + 12, y2 + (y2 > y1 ? 4 : 8)] });

/* ================= 知识点 ================= */
kp({
  id: 't44-1', task: 't44', title: '平面弯曲',
  sum: '外力（包括力偶）都作用在梁的纵向对称面内，变形后梁的轴线是纵向对称面内的一条平面曲线，这种弯曲称为平面弯曲。',
  how: '纵向对称面由截面对称轴和梁轴线确定。判断时看载荷作用线是否沿截面的对称轴。',
  w(el) {
    sliderW(el, '0 0 460 250', [{ k: 'b', label: '载荷与对称轴 y 的夹角 β', min: 0, max: 60, step: 1, val: 0, fmt: v => v + '°' }], P => {
      const c = [330, 125], bw = 70, hh = 150;
      let s = `<rect x="${c[0] - bw / 2}" y="${c[1] - hh / 2}" width="${bw}" height="${hh}" class="body"/>` + yAxis(c[0], c[1] + 100, c[1] - 100) + zAxis(c[0] - 90, c[0] + 90, c[1], 'z');
      s += D.ai(...c, 70, 270 - P.b, { g: 0, l: 'F', lp: pol(...c, 82, 90 - P.b) });
      if (P.b) s += D.arc(...c, 46, 90, 90 - P.b, 'β', { lo: 12 });
      // 侧视：悬臂梁变形
      const ok = P.b === 0, A = [40, 70], L = 180, dfl = 36;
      s += D.wall(A[0], A[1] - 30, A[1] + 30, 1) + curve(t => [A[0] + L * t, A[1] + dfl * t * t * (3 - t) / 2], 0, 1, 30, 'dsh') + D.rod([A, [A[0] + L, A[1]]], { style: 'opacity:.35' });
      s += curve(t => [A[0] + L * t, A[1] + dfl * t * t * (3 - t) / 2], 0, 1, 30, 'ln') + D.note(130, 150, ok ? '挠曲线在纵向对称面内' : '挠曲线偏出纵向对称面', { c: ok ? 'r' : '' });
      return [s, ok ? 'F 沿截面对称轴 y，作用在纵向对称面内：<b>平面弯曲</b>。' : `F 与对称轴成 ${P.b}°，不在纵向对称面内：矩形截面梁<b>不是平面弯曲</b>（斜弯曲）。`];
    });
  }
});
kp({
  id: 't44-2', task: 't44', title: '梁的计算简图和分类',
  sum: '用轴线代替梁；载荷简化为集中力、集中力偶、均布载荷 q；支座简化为滚动铰链支座、固定铰链支座、固定端。',
  how: '静定梁有三种：简支梁、外伸梁、悬臂梁。约束力数目多于平衡方程数目的是超静定梁。',
  w(el) {
    stepW(el, '0 0 460 200', ['简支梁', '外伸梁', '悬臂梁', '超静定梁'], k => {
      const B = [
        { L: 6, sup: [['pin', 0], ['roller', 6]], P: [[3, -1, 'F']], pts: [['A', 0, -14, -12], ['B', 6, 14, -12]] },
        { L: 6, sup: [['pin', 0], ['roller', 4.5]], P: [[6, -1, 'F']], Q: [[0, 4.5, -1]], pts: [['A', 0, -14, -12], ['B', 4.5, 14, -12]] },
        { L: 6, sup: [['fixL', 0]], P: [[6, -1, 'F']], pts: [['A', 0, 12, -12], ['B', 6, 12, -12]] },
        { L: 6, sup: [['fixL', 0], ['roller', 6]], P: [[3, -1, 'F']], pts: [['A', 0, 12, -12], ['B', 6, 14, -12]] }
      ][k];
      Object.assign(B, { x0: 70, s: 54, y: 90 });
      if (k === 3) B.R = [[0, 0], [6, 0]], B.RC = [];
      const s = beamFig(B, { rs: -1 });
      return [s, ['一端固定铰链支座、一端滚动铰链支座。约束力 3 个，3 个平衡方程可解：<b>静定</b>。', '简支梁的一端或两端伸出支座之外。约束力 3 个：<b>静定</b>。', '一端固定端、一端自由。固定端约束力 $F_{Ax}$、$F_{Ay}$、$M_A$ 共 3 个：<b>静定</b>。', '固定端加滚动支座，约束力 4 个，多于 3 个平衡方程：<b>超静定梁</b>，要补充变形条件。'][k]];
    });
  }
});
kp({
  id: 't44-3', task: 't44', title: '剪力和弯矩：截面法与符号规定',
  sum: '用截面法求梁任一截面的内力：剪力 $F_Q$ 与横截面相切，弯矩 M 是与横截面垂直的分布内力的合力偶矩。',
  how: '符号按变形规定：使梁段有顺时针转动趋势的剪力为正；使梁段凸面向下弯曲的弯矩为正。截面上的 $F_Q$、M 先按正向假设，结果为负说明实际与假设相反。',
  w(el) {
    sliderW(el, '0 0 460 260', [{ k: 'x', label: '截面位置 x', min: 1, max: 5.8, step: 0.1, val: 2, fmt: v => n1(v) + ' m' }], P => {
      const L = 6, a = 4, F = 12, FA = F * (L - a) / L, FB = F - FA, x = P.x, s0 = 64, X = t => 40 + t * s0, y = 70;
      const Q = x < a ? FA : FA - F, M = x < a ? FA * x : FA * x - F * (x - a);
      let s = D.fixed(X(0), y, 0, { style: 'opacity:.3' }) + D.roller(X(L), y, 0, { style: 'opacity:.3' }) + D.rod([[X(0), y], [X(L), y]], { style: 'opacity:.25' }) + D.ai(X(a), y - 5, 44, 270, { g: 0, l: 'F', lp: [X(a) + 6, y - 40], la: 'start', style: 'opacity:.3' });
      s += D.ln(X(x), y - 30, X(x), y + 30, 'cut') + D.txt(X(x), y - 36, 'm');
      // 左段受力图
      const y2 = 190;
      s += D.rod([[X(0), y2], [X(x), y2]]) + D.ai(X(0), y2 + 5, 36, 90, { c: 'k', g: 0, l: 'F_A', lp: [X(0) + 8, y2 + 36], la: 'start' });
      if (x > a) s += D.ai(X(a), y2 - 5, 40, 270, { g: 0, l: 'F', lp: [X(a) + 6, y2 - 36], la: 'start' });
      s += D.af(X(x) + 4, y2, 34, 270, { c: 'u', g: 0, l: 'F_Q', lp: [X(x) + 10, y2 + 34], la: 'start' }) + D.couple(X(x), y2, 20, false, '', { c: 'u', a1: 300, a2: 60 }) + D.txt(X(x) + 26, y2 - 18, 'M', 'lb', { a: 'start' });
      s += D.note(X(0), y2 - 34, '左段', { a: 'start' });
      return [s, `F = 12 kN，$F_A$ = 4 kN。左段平衡：<br>$ΣF_y=0：F_A${x > a ? '-F' : ''}-F_Q=0$ ⇒ $F_Q$ = <b>${n1(Q)} kN</b>${Q < 0 ? '（负剪力）' : ''}<br>$ΣM_O=0：M-F_Ax${x > a ? '+F(x-4)' : ''}=0$ ⇒ M = <b>${n1(M)} kN·m</b>`];
    });
  }
});
kp({
  id: 't44-4', task: 't44', title: '剪力和弯矩的简便计算法',
  sum: '$F_Q(x)$ = 截面左（或右）段梁上外力的代数和，左上右下为正；$M(x)$ = 截面左（或右）段梁上外力对截面形心之矩的代数和，左顺右逆为正。',
  how: '不必画受力图，直接取外力较少的一段计算。集中力偶对弯矩的贡献按“左顺右逆为正”计入，对剪力没有贡献。',
  w(el) {
    sliderW(el, '0 0 460 200', [{ k: 'x', label: '截面位置 x', min: 0.2, max: 5.8, step: 0.1, val: 3.5, fmt: v => n1(v) + ' m' }], P => {
      const B = mk({ L: 6, sup: [['pin', 0], ['roller', 6]], P: [[2, -12, '12 kN']], C: [[4, 6, '6 kN·m']], x0: 40, s: 64, y: 90, f: KN, pts: [['A', 0, -14, -10], ['B', 6, 14, -10]] });
      const x = P.x, [Q, M] = qm(B, x, true), FA = B.R[0][1], FB = B.R[1][1];
      let s = beamFig(B, { rs: 0 }) + D.ln(BX(B, x), 40, BX(B, x), 140, 'cut');
      s += `<rect x="${BX(B, 0) - 6}" y="36" width="${f(BX(B, x) - BX(B, 0) + 6)}" height="108" class="focus"/>`;
      const lq = [`${n1(FA)}`], lm = [`${n1(FA)}×${n1(x)}`];
      if (x > 2) { lq.push('− 12'); lm.push(`− 12×${n1(x - 2)}`); }
      if (x > 4) lm.push('− 6');
      return [s, `$F_A$ = ${n1(FA)} kN，$F_B$ = ${n1(FB)} kN。按左段：<br>$F_Q$ = ${lq.join(' ')} = <b>${n1(Q)} kN</b><br>M = ${lm.join(' ')} = <b>${n1(M)} kN·m</b>${x > 4 ? '（力偶逆时针，左段取负）' : ''}<br>按右段计算，结果相同。`];
    });
  }
});
kp({
  id: 't44-5', task: 't44', title: '剪力方程、弯矩方程和内力图',
  sum: '以 x 表示截面位置，$F_Q=F_Q(x)$、$M=M(x)$ 称为剪力方程和弯矩方程，按方程画出的图线就是剪力图和弯矩图。',
  how: '在集中力、集中力偶作用处和分布载荷的起止处分段，分段列方程。正值画在 x 轴上方。',
  w(el) {
    sliderW(el, '0 0 460 330', [{ k: 'a', label: '集中力 F 的位置 a', min: 0.5, max: 5.5, step: 0.1, val: 2, fmt: v => n1(v) + ' m' }], P => {
      const B = { L: 6, sup: [['pin', 0], ['roller', 6]], P: [[P.a, -12, 'F']], x0: 50, s: 60, y: 60, f: KN, pts: [['A', 0, -14, -10], ['B', 6, 14, -10]] };
      const s = full(B, { rs: 0, mx0: 12, mx1: 18, h: 40 }), b = 6 - P.a;
      return [s, `F = 12 kN，l = 6 m。$F_A=#frac{Fb}{l}$ = ${n1(12 * b / 6)} kN，$F_B=#frac{Fa}{l}$ = ${n1(12 * P.a / 6)} kN<br>剪力图在 F 处突变 12 kN；$M_{max}=#frac{Fab}{l}$ = <b>${n1(12 * P.a * b / 6)} kN·m</b>，F 在跨中时最大。`];
    });
  }
});
kp({
  id: 't44-6', task: 't44', title: 'q、F_Q、M 的微分关系与画图规律',
  sum: '$#frac{dF_Q(x)}{dx}=q(x)$，$#frac{dM(x)}{dx}=F_Q(x)$，$#frac{d^2M(x)}{dx^2}=q(x)$，q 向上为正。',
  how: 'q = 0 段：$F_Q$ 图水平线，M 图斜直线。q 为常数段：$F_Q$ 图斜直线，M 图抛物线，q 向下时上凸；$F_Q=0$ 处 M 有极值。集中力处 $F_Q$ 图突变、M 图转折；集中力偶处 M 图突变，$F_Q$ 图不变。',
  w(el) {
    sliderW(el, '0 0 460 360', [{ k: 'q', label: '均布载荷 q（向上为正）', min: -6, max: 6, step: 1, val: -4, fmt: v => v + ' kN/m' }], P => {
      const B = { L: 6, sup: [['pin', 0], ['roller', 6]], P: [[2, -10, '10 kN']], C: [[4, 20, '20 kN·m', [298, 132], 'start']], Q: P.q ? [[0, 6, P.q, 'q']] : [], x0: 50, s: 60, y: 70, f: KN };
      const s = full(B, { rs: 0, mx0: 30, mx1: 40, h: 40, om: { noE: 1 } });
      const t = P.q === 0 ? '$F_Q$ 图为水平线，M 图为斜直线。' : P.q < 0 ? '$F_Q$ 图为下斜直线，M 图为上凸抛物线。' : '$F_Q$ 图为上斜直线，M 图为下凸抛物线。';
      return [s, `q = ${P.q} kN/m：${t}<br>x = 2 m 处集中力：$F_Q$ 图向下突变 10 kN，M 图转折。<br>x = 4 m 处逆时针力偶：M 图向下突变 20 kN·m，$F_Q$ 图不变。`];
    });
  }
});
kp({
  id: 't44-7', task: 't44', title: '静定刚架的内力图',
  sum: '各杆在连接处夹角不变的结构称为刚架，连接处为刚节点。刚架横截面上一般有轴力、剪力和弯矩。',
  how: '把每根杆看作一根梁，从刚架内侧观察分段列内力方程。弯矩画在杆件受压的一侧。刚节点无集中力偶时，两侧弯矩相等。',
  w: null
});
kp({
  id: 't44-8', task: 't44', title: '纯弯曲梁横截面上的正应力',
  sum: '横截面上只有弯矩、没有剪力的弯曲称为纯弯曲。正应力 $σ=#frac{My}{I_z}$，沿截面高度线性分布，中性轴上为零，上下边缘最大：$σ_{max}=#frac{M}{W_z}$。',
  how: 'M、y 用绝对值代入，拉压由变形判断：中性轴以凸边一侧受拉。M 为正时中性轴以下受拉。矩形 $W_z=#frac{bh^2}{6}$，圆形 $W_z=#frac{πd^3}{32}$。',
  w(el) {
    sliderW(el, '0 0 460 300', [
      { k: 'M', label: '弯矩 M', min: -20, max: 20, step: 1, val: 20, fmt: v => v + ' kN·m' },
      { k: 'y', label: '点到中性轴的距离 y（向下为正）', min: -150, max: 150, step: 5, val: 75, fmt: v => v + ' mm' }
    ], P => {
      const c = [110, 150], k = 0.75, b = 150, h = 300, I = b * h ** 3 / 12, sg = y => P.M * 1e6 * y / I;
      let s = `<rect x="${c[0] - b * k / 2 * 0.6}" y="${c[1] - h * k / 2 * 0.6}" width="${b * k * 0.6}" height="${h * k * 0.6}" class="body"/>` + zAxis(c[0] - 80, c[0] + 80, c[1]) + yAxis(c[0], c[1] - 110, c[1] + 120);
      const py = c[1] + P.y * k * 0.6;
      s += `<circle cx="${c[0]}" cy="${f(py)}" r="5" class="kdot"/>`;
      const x0 = 320, yt = c[1] - h * k * 0.3, yb = c[1] + h * k * 0.3, kk = 5;
      s += sigLin(x0, yt, yb, sg(-150), sg(150), kk, { lt: n2(Math.abs(sg(-150))) + ' MPa', lb: n2(Math.abs(sg(150))) + ' MPa' }) + D.ln(x0 - 60, c[1], x0 + 70, c[1], 'dsh') + D.note(x0 - 64, c[1] + 4, '中性轴', { a: 'end' });
      s += `<circle cx="${f(x0 + sg(P.y) * kk)}" cy="${f(py)}" r="5" class="kdot"/>`;
      const v = sg(P.y);
      return [s, `b × h = 150 mm × 300 mm，$I_z=#frac{bh^3}{12}$ = 3.375×10⁸ mm⁴。<br>$σ=#frac{My}{I_z}$ = ${P.M}×10⁶ × ${P.y} / 3.375×10⁸ = <b>${n2(v)} MPa</b>${Math.abs(v) < 0.01 ? '（中性轴上）' : v > 0 ? '（拉）' : '（压）'}`];
    });
  }
});
kp({
  id: 't44-9', task: 't44', title: '惯性矩与平行移轴公式',
  sum: '$I_z=∫_Ay^2dA$，恒为正，量纲为长度的四次方。矩形 $I_z=#frac{bh^3}{12}$，圆 $I_z=#frac{πD^4}{64}$，圆环 $I_z=#frac{πD^4}{64}(1-α^4)$。',
  how: '平行移轴公式 $I_z=I_{zC}+a^2A$，a 为形心轴到 z 轴的距离。组合截面先求形心，再把各部分对形心轴的惯性矩相加，挖去部分取负。',
  w(el) {
    sliderW(el, '0 0 460 270', [
      { k: 'a', label: '形心到 z 轴的距离 a', min: 0, max: 8, step: 0.5, val: 3, fmt: v => n1(v) + ' cm' }
    ], P => {
      const k = 12, b = 10, h = 2, z = 200, cx = 200;
      const yc = z - P.a * k;
      let s = `<rect x="${cx - b * k / 2}" y="${f(yc - h * k / 2)}" width="${b * k}" height="${h * k}" class="body"/>` + zAxis(cx - 120, cx + 120, z) + D.ln(cx - 100, yc, cx + 100, yc, 'dd') + D.txt(cx + 118, yc + 5, 'z_C', 'pt');
      if (P.a > 0.4) s += D.dim(cx + 80, z, cx + 80, yc, 'a', { off: -12 });
      s += D.note(cx - b * k / 2, yc - h * k / 2 - 8, '10 cm × 2 cm', { a: 'start' });
      const Ic = b * h ** 3 / 12, A = b * h;
      return [s, `$I_{zC}=#frac{bh^3}{12}$ = ${n2(Ic)} cm⁴，A = 20 cm²<br>$I_z=I_{zC}+a^2A$ = ${n2(Ic)} + ${n2(P.a * P.a)}×20 = <b>${n2(Ic + P.a * P.a * A)} cm⁴</b><br>a = 0 时最小：对形心轴的惯性矩最小。`];
    });
  }
});
kp({
  id: 't44-10', task: 't44', title: '弯曲切应力',
  sum: '矩形截面 $τ=#frac{F_QS_z^*}{I_zb}$，沿高度按二次曲线分布，上下边缘为零，中性轴上最大：$τ_{max}=#frac{3F_Q}{2A}$。',
  how: '工字形 $τ_{max}≈#frac{F_Q}{A_腹}$（腹板面积），圆形 $τ_{max}=#frac{4F_Q}{3A}$，圆环 $τ_{max}=#frac{2F_Q}{A}$。跨度远大于截面高度时切应力可以忽略。',
  w(el) {
    sliderW(el, '0 0 460 280', [{ k: 'y', label: '点到中性轴的距离 y', min: -60, max: 60, step: 2, val: 30, fmt: v => v + ' mm' }], P => {
      const c = [110, 140], b = 60, h = 120, FQ = 36e3, I = b * h ** 3 / 12, k = 1.6;
      let s = `<rect x="${c[0] - b * k / 2}" y="${c[1] - h * k / 2}" width="${b * k}" height="${h * k}" class="body"/>` + zAxis(c[0] - 80, c[0] + 80, c[1]) + yAxis(c[0], c[1] - 110, c[1] + 120);
      const py = c[1] + P.y * k;
      s += `<rect x="${c[0] - b * k / 2}" y="${f(Math.min(py, c[1] + h * k / 2))}" width="${b * k}" height="${f(c[1] + h * k / 2 - py)}" style="fill:color-mix(in srgb,var(--hl) 25%,transparent)"/>` + D.ln(c[0] - b * k / 2 - 10, py, c[0] + b * k / 2 + 10, py, 'dsh h');
      const tau = y => FQ * (b / 2) * (h * h / 4 - y * y) / (I * b), x0 = 320, kk = 12, yt = c[1] - h * k / 2, yb = c[1] + h * k / 2;
      s += D.ln(x0, yt - 6, x0, yb + 6, 'ln') + curve(t => { const y = -h / 2 + h * t; return [x0 + tau(y) * kk, c[1] + y * k]; }, 0, 1, 40, 'ln') + polyF([[x0, yt], ...Array.from({ length: 41 }, (_, i) => { const y = -h / 2 + h * i / 40; return [x0 + tau(y) * kk, c[1] + y * k]; }), [x0, yb]], FILL('unk'));
      s += D.note(x0 + tau(0) * kk + 6, c[1] + 4, 'τ_max', { c: 'r', a: 'start' }) + `<circle cx="${f(x0 + tau(P.y) * kk)}" cy="${f(py)}" r="5" class="kdot"/>`;
      const Ss = b * (h / 2 - Math.abs(P.y)) * (h / 2 + Math.abs(P.y)) / 2;
      return [s, `$F_Q$ = 36 kN，b × h = 60 mm × 120 mm。<br>$S_z^*$ = ${n2(Ss / 1e3)}×10³ mm³，$τ=#frac{F_QS_z^*}{I_zb}$ = <b>${n2(tau(P.y))} MPa</b><br>$τ_{max}=#frac{3F_Q}{2A}$ = ${n2(1.5 * FQ / (b * h))} MPa`];
    });
  }
});
kp({
  id: 't44-11', task: 't44', title: '梁的强度条件与强度计算',
  sum: '正应力强度条件 $σ_{max}=#frac{M_{max}}{W_z}≤[σ]$；切应力强度条件 $τ_{max}≤[τ]$。',
  how: '拉压强度不同的脆性材料用中性轴不对称的截面，要分别校核最大正弯矩和最大负弯矩截面上的最大拉应力和最大压应力：$σ_{+max}=#frac{My_拉}{I_z}≤[σ_+]$，$σ_{-max}=#frac{My_压}{I_z}≤[σ_-]$。',
  w(el) {
    sliderW(el, '0 0 460 260', [{ k: 'M', label: '截面弯矩 M', min: -1, max: 1, step: 0.05, val: -0.8, fmt: v => n2(v) + ' kN·m' }], P => {
      const I = 86.8e4, y1 = 38, y2 = 22, k = 2.4, cx = 110, yz = 130, M = P.M * 1e6;
      let s = tSec(cx, yz - y2 * k, 60, 14, 16, 46, k) + zAxis(cx - 90, cx + 90, yz) + D.dim(cx + 82, yz - y2 * k, cx + 82, yz, 'y_2', { off: -14 }) + D.dim(cx + 82, yz, cx + 82, yz + y1 * k, 'y_1', { off: -14 });
      const st = -M * y2 / I, sb = M * y1 / I;
      s += sigLin(300, yz - y2 * k, yz + y1 * k, st, sb, 2.0, { lt: n2(Math.abs(st)) + ' MPa', lb: n2(Math.abs(sb)) + ' MPa' });
      const tens = Math.max(st, sb), comp = -Math.min(st, sb);
      return [s, `$I_z$ = 86.8 cm⁴，$y_1$ = 38 mm，$y_2$ = 22 mm，$[σ_+]$ = 30 MPa，$[σ_-]$ = 60 MPa。<br>${M >= 0 ? '正弯矩：下边缘受拉' : '负弯矩：上边缘受拉'}，$σ_{+max}$ = <b>${n2(tens)} MPa</b>${tens > 30 ? '（超过 30）' : ''}，$σ_{-max}$ = <b>${n2(comp)} MPa</b>${comp > 60 ? '（超过 60）' : ''}`];
    });
  }
});
kp({
  id: 't44-12', task: 't44', title: '挠度、转角与积分法',
  sum: '横截面形心在垂直于轴线方向的位移称为挠度 y，横截面转过的角度称为转角 θ，$θ≈y′$。挠曲线近似微分方程 $EIy″=M(x)$。',
  how: '积分一次得转角方程，再积分得挠曲线方程，积分常数由边界条件定：固定端 y = 0、θ = 0；铰支座 y = 0。分段处挠度、转角连续。挠度向上为正，转角逆时针为正。',
  w(el) {
    sliderW(el, '0 0 460 230', [{ k: 'x', label: '截面位置 x', min: 0, max: 2, step: 0.05, val: 1.5, fmt: v => n2(v) + ' m' }], P => {
      const l = 2, F = 10, EI = 2000, A = [50, 80], s0 = 180, amp = 1800;
      const y = x => -F * x * x * (3 * l - x) / (6 * EI), th = x => -F * x * (2 * l - x) / (2 * EI);
      let s = D.wall(A[0], A[1] - 40, A[1] + 40, 1) + D.ln(A[0], A[1], A[0] + l * s0 + 20, A[1], 'dsh') + curve(t => [A[0] + t * s0, A[1] - y(t) * amp], 0, l, 40, 'ln') + D.rod([[A[0], A[1]], [A[0] + l * s0, A[1]]], { style: 'opacity:.18' });
      const px = A[0] + P.x * s0, py = A[1] - y(P.x) * amp;
      s += D.ai(A[0] + l * s0, A[1] - y(l) * amp - 4, 40, 270, { g: 0, l: 'F', lp: [A[0] + l * s0 + 8, A[1] - y(l) * amp - 34], la: 'start' });
      s += D.ln(px, A[1], px, py, 'dsh h') + `<circle cx="${f(px)}" cy="${f(py)}" r="5" class="kdot"/>`;
      const ang = Math.atan(-th(P.x) * amp / s0) / RAD;
      s += D.ln(...pol(px, py, 50, -ang), ...pol(px, py, 50, 180 - ang), 'dsh r') + D.txt(A[0] - 14, A[1] + 4, 'A') + D.note(270, 190, '挠度放大显示', {});
      return [s, `悬臂梁 l = 2 m，自由端受向下的 F = 10 kN，EI = 2000 kN·m²。<br>$y=-#frac{Fx^2}{6EI}(3l-x)$ = <b>${n2(y(P.x) * 1000)} mm</b>，$θ=-#frac{Fx}{2EI}(2l-x)$ = <b>${n2(th(P.x) * 1000)}×10⁻³ rad</b><br>自由端：$y_B=-#frac{Fl^3}{3EI}$，$θ_B=-#frac{Fl^2}{2EI}$，都是最大值。`];
    });
  }
});
kp({
  id: 't44-13', task: 't44', title: '叠加法与刚度条件',
  sum: '小变形、线弹性时，几个载荷共同作用下梁的变形等于各载荷单独作用时变形的代数和。刚度条件 $|y|_{max}≤[y]$，$|θ|_{max}≤[θ]$。',
  how: '把载荷拆成表 4-4-5 里能查到的简单载荷，注意方向和尺寸与表中的差异，调整正负号后相加。',
  w(el) {
    sliderW(el, '0 0 460 250', [
      { k: 'q', label: '均布载荷 q（向下）', min: 0, max: 10, step: 1, val: 6, fmt: v => v + ' kN/m' },
      { k: 'F', label: '跨中集中力 F（向上）', min: 0, max: 40, step: 2, val: 20, fmt: v => v + ' kN' }
    ], P => {
      const l = 4, EI = 2e4, X = x => 60 + x * 85, y0 = 110, amp = 3000;
      const yq = x => -P.q * x * (l ** 3 - 2 * l * x * x + x ** 3) / (24 * EI), yF = x => { const t = Math.min(x, l - x); return P.F * t * (3 * l * l - 4 * t * t) / (48 * EI); };
      let s = D.fixed(X(0), y0, 0) + D.roller(X(l), y0, 0) + D.ln(X(0), y0, X(l), y0, 'dsh');
      s += curve(x => [X(x), y0 - yq(x) * amp], 0, l, 40, 'trace') + curve(x => [X(x), y0 - yF(x) * amp], 0, l, 40, 'dsh h') + curve(x => [X(x), y0 - (yq(x) + yF(x)) * amp], 0, l, 40, 'ln');
      if (P.q) s += D.q(X(0), X(l), 40, { h: 22 });
      if (P.F) s += D.ai(X(2), 214, 36, 90, { g: 0, l: 'F', lp: [X(2) + 8, 226], la: 'start' });
      s += D.note(X(l) + 8, 160, 'q 单独', { a: 'start', c: 'r' });
      const yc = yq(2) + yF(2);
      return [s, `l = 4 m，EI = 2×10⁴ kN·m²。<br>$y_{Cq}=-#frac{5ql^4}{384EI}$ = ${n2(yq(2) * 1000)} mm，$y_{CF}=#frac{Fl^3}{48EI}$ = ${n2(yF(2) * 1000)} mm<br>$y_C$ = <b>${n2(yc * 1000)} mm</b>；[y] = l/500 = 8 mm，${Math.abs(yc) * 1000 <= 8 ? '满足刚度条件' : '<b>不满足刚度条件</b>'}`];
    });
  }
});
kp({
  id: 't44-14', task: 't44', title: '变形比较法解简单超静定梁',
  sum: '去掉多余约束，代之以多余约束力，得到静定基（相当系统）；按原约束处的变形条件列补充方程，求出多余约束力。',
  how: '例如中间支座 B 处挠度为零：$y_B=y_{BF}+y_{BF_B}=0$。求出多余约束力后，其余约束力由平衡方程求。',
  w(el) {
    sliderW(el, '0 0 460 240', [{ k: 'r', label: '多余约束力 F_B（以 F 为单位）', min: 0, max: 1, step: 0.0625, val: 0.25, fmt: v => n2(v) + 'F' }], P => {
      const l = 1, X = x => 50 + x * 180, y0 = 90, amp = 900;
      // 跨度 2l 简支梁，F 作用于 1.5l，向上的 FB 作用于 l
      const yF = x => { const L = 2, a = 1.5, b = 0.5; return x <= a ? -b * x * (L * L - b * b - x * x) / (6 * L) : -a * (L - x) * (L * L - a * a - (L - x) ** 2) / (6 * L); };
      const yR = x => { const L = 2, t = Math.min(x, L - x); return P.r * t * (3 * L * L - 4 * t * t) / 48; };
      let s = D.fixed(X(0), y0, 0) + D.roller(X(2), y0, 0) + D.ln(X(0), y0, X(2), y0, 'dsh') + curve(x => [X(x), y0 - (yF(x) + yR(x)) * amp], 0, 2, 50, 'ln');
      s += D.ai(X(1.5), y0 - (yF(1.5) + yR(1.5)) * amp - 5, 40, 270, { g: 0, l: 'F', lp: [X(1.5) + 8, y0 - 36], la: 'start' });
      if (P.r > 0.01) s += D.ai(X(1), 220, 14 + 40 * P.r, 90, { c: 'u', g: 0, l: 'F_B', lp: [X(1) + 8, 228], la: 'start' });
      s += D.txt(X(0) - 14, y0 - 8, 'A') + D.txt(X(1), y0 - 14, 'B') + D.txt(X(2) + 14, y0 - 8, 'C') + `<circle cx="${X(1)}" cy="${f(y0 - (yF(1) + yR(1)) * amp)}" r="5" class="kdot"/>`;
      const yb = yF(1) + yR(1);
      return [s, `去掉支座 B，跨度 2l 的简支梁受 F 和 $F_B$。<br>$y_{BF}=-#frac{11Fl^3}{96EI}$，$y_{BF_B}=#frac{F_Bl^3}{6EI}$，合计 $y_B$ = <b>${n2(yb * 96)}/96</b> × $#frac{Fl^3}{EI}$<br>${Math.abs(yb) < 1e-6 ? '<b>$y_B$ = 0：$F_B=#frac{11}{16}F$，满足变形协调条件。</b>' : '$y_B$ ≠ 0，与支座 B 不符。'}`];
    });
  }
});
kp({
  id: 't44-15', task: 't44', title: '提高梁强度和刚度的措施',
  sum: '强度：降低 $M_{max}$（合理布置支座和载荷），提高 $W_z$（合理截面形状，$W_z/A$ 大），采用等强度梁。刚度：减小弯矩和跨度，增大 $I_z$，增加支承。',
  how: '跨度缩短一半，挠度减为原来的 1/8。各种钢材的 E 大致相同，用高强度钢不能提高刚度。',
  w(el) {
    sliderW(el, '0 0 460 320', [{ k: 'a', label: '支座内移距离 a（以 l 为单位）', min: 0, max: 0.3, step: 0.01, val: 0.2, fmt: v => n2(v) + 'l' }], P => {
      const B = { L: 1, sup: [['pin', P.a], ['roller', 1 - P.a]], Q: [[0, 1, -1]], x0: 50, s: 380, y: 60, f: [sy('ql'), v => n2(Math.abs(v) * 1000 / 1000) + 'ql²'] };
      const s = full(B, { rs: -1, mx0: 0.5, mx1: 0.125, h: 44, noQ: 1, om: { f: v => (Math.round(Math.abs(v) * 10000) / 10000) + 'ql²' } });
      const m1 = P.a * P.a / 2, m2 = 1 / 8 - P.a / 2;
      return [s, `支座处 $|M|=#frac{qa^2}{2}$ = ${n2(m1 * 1000) / 1000}ql²，跨中 M = $#frac{ql^2}{8}-#frac{qla}{2}$ = ${n2(m2 * 1000) / 1000}ql²<br>$|M|_{max}$ = <b>${n2(Math.max(m1, Math.abs(m2)) * 1000) / 1000}ql²</b>（a = 0 时 0.125ql²，a ≈ 0.207l 时最小 0.0214ql²）`];
    });
  }
});

/* ================= 例题 ================= */
const PD = ['读题', '求约束力', '分段定形', '定值作图', '检查'];
const PS = ['读题', '求内力', '截面几何量', '强度计算', '结论'];
const PV = ['读题', '列弯矩方程', '积分或查表', '定常数、代入', '结论'];
const sx = v => v === true ? {} : { s: v };

/* ---------- 任务实施：T 形截面外伸梁强度校核 ---------- */
const BT0 = () => ({ L: 3, sup: [['pin', 0], ['roller', 2]], P: [[1, -2, '2 kN'], [3, -0.8, '0.8 kN']], f: KN, rl: ['F_A', 'F_B'], dims: [[0, 1, '1 m'], [1, 2, '1 m'], [2, 3, '1 m']], pts: [['A', 0, -14, -12], ['C', 1, -12, 20], ['B', 2, 14, -12], ['D', 3, 12, 20]], s: 130 });
reg({
  id: 'e44-0', nav: '实施', short: 'T 形截面梁校核', no: '任务实施',
  tag: '任务四 · 任务描述与实施 · 图 4-4-1、图 4-4-51', title: 'T 形截面铸铁外伸梁，校核正应力强度',
  orig: 'T 形截面外伸梁尺寸及受载如图 4-4-1a 所示，截面对形心轴 z 的惯性矩 $I_z$ = 86.8 cm⁴，$y_1$ = 3.8 cm，材料的许用拉应力 $[σ_+]$ = 30 MPa，许用压应力 $[σ_-]$ = 60 MPa。试校核该梁的强度。',
  given: '2 kN 作用于 C，0.8 kN 作用于外伸端 D，AC = CB = BD = 1 m；截面高 60 mm，$y_1$ = 38 mm，$I_z$ = 86.8 cm⁴；$[σ_+]$ = 30 MPa，$[σ_-]$ = 60 MPa', ask: '校核强度',
  kp: ['t44-5', 't44-8', 't44-11'],
  sum: ['T 形截面梁强度', '$σ_{+max}$ = 26.3 MPa（C 截面下边缘），$σ_{-max}$ = 35.0 MPa（B 截面下边缘），安全'],
  variants: [{
    phn: ['读题', '求约束力', '作弯矩图', '找危险点', '强度校核'], ph: [0, 1, 2, 3, 4, 4, 4],
    kst: { 2: ['t44-5'], 3: ['t44-8'], 4: ['t44-11'] },
    qz: { 3: ['截面 B 的弯矩为负，哪一侧边缘受拉？', ['上边缘', '下边缘'], 0, '负弯矩使梁段凸面向上，中性轴以上受拉。'] },
    svg() {
      const B = BT0(); let s = full(B, { rs: 1, noQ: 1, sm: 2, h: 40 });
      const y0 = B.bot + 96, k = 1.6, cx = 120, I = 86.8e4;
      s += D.g(tSec(cx, y0 - 22 * k, 60, 14, 16, 46, k) + zAxis(cx - 70, cx + 50, y0) + D.dim(cx + 62, y0 - 22 * k, cx + 62, y0, 'y_2', { off: -14 }) + D.dim(cx + 62, y0, cx + 62, y0 + 38 * k, 'y_1', { off: -14 }), { s: 3 });
      const sb = M => [-M * 22 / I * 1e6, M * 38 / I * 1e6];
      const [t1, b1] = sb(-0.8), [t2, b2] = sb(0.6);
      s += D.g(sigLin(330, y0 - 22 * k, y0 + 38 * k, t1, b1, 1.4, { lt: '20.3', lb: '35.0' }) + D.note(330, y0 - 22 * k - 16, '截面 B', { a: 'middle' }), { s: 4 });
      s += D.g(sigLin(470, y0 - 22 * k, y0 + 38 * k, t2, b2, 1.4, { lt: '15.2', lb: '26.3' }) + D.note(470, y0 - 22 * k - 16, '截面 C', { a: 'middle' }), { s: 5 });
      return s;
    },
    steps: [
      ['读题', '外伸梁 A 为固定铰链支座，B 为滚动支座。截面高 60 mm，$y_1$ = 38 mm（下边缘到中性轴），$y_2$ = 60 − 38 = 22 mm（上边缘到中性轴）。'],
      ['求约束力', '$$ΣM_B=0：-F_A*2+2*1-0.8*1=0 ⇒ F_A=0.6 #t{kN}$$$$ΣF_y=0 ⇒ F_B=2+0.8-0.6=2.2 #t{kN}$$'],
      ['作弯矩图', '各段无均布载荷，M 图为斜直线。$$M_C=F_A*1=0.6 #t{kN·m}，M_B=-0.8*1=-0.8 #t{kN·m}$$最大正弯矩在 C，最大负弯矩在 B。'],
      ['找危险点', '截面上下不对称，$[σ_+]≠[σ_-]$，B、C 两截面都要校核。B 截面负弯矩，上拉下压；C 截面正弯矩，下拉上压。$|M_B|>|M_C|$ 且 $y_1>y_2$，最大压应力在 B 截面下边缘；最大拉应力要比较 B 上边缘和 C 下边缘。'],
      ['校核截面 B', '$$σ_{B+}=#frac{|M_B|y_2}{I_z}=#frac{0.8*10^6*22}{86.8*10^4}=20.3 #t{MPa}<[σ_+]$$$$σ_{B-}=#frac{|M_B|y_1}{I_z}=#frac{0.8*10^6*38}{86.8*10^4}=35.0 #t{MPa}<[σ_-]$$'],
      ['校核截面 C', '$$σ_{C+}=#frac{M_Cy_1}{I_z}=#frac{0.6*10^6*38}{86.8*10^4}=26.3 #t{MPa}<[σ_+]$$C 截面上边缘压应力 15.2 MPa，小于 B 截面的 35.0 MPa，不必再校核。'],
      ['结论', '最大拉应力 26.3 MPa 在 C 截面下边缘，最大压应力 35.0 MPa 在 B 截面下边缘，都小于许用应力，梁安全。']
    ]
  }],
  write: [['解：（1）求约束力：$F_A$ = 0.6 kN，$F_B$ = 2.2 kN。'], ['（2）作弯矩图：$M_C$ = 0.6 kN·m，$M_B$ = −0.8 kN·m。'], ['（3）校核。$y_2$ = 22 mm。'], '$σ_{B+}=#frac{|M_B|y_2}{I_z}=#frac{0.8*10^6*22}{86.8*10^4}=20.3 #t{MPa}<[σ_+]$', '$σ_{B-}=#frac{|M_B|y_1}{I_z}=#frac{0.8*10^6*38}{86.8*10^4}=35.0 #t{MPa}<[σ_-]$', '$σ_{C+}=#frac{M_Cy_1}{I_z}=#frac{0.6*10^6*38}{86.8*10^4}=26.3 #t{MPa}<[σ_+]$', ['答：梁的强度足够。']],
  rd: ['对 B 取矩，$F_B$ 不出现。', 'M 图两段斜直线，峰值在 C、B。', '上边缘到中性轴 60 − 38 = 22 mm。', 'B 截面负弯矩，上边缘受拉，用 $y_2$。', 'B 截面下边缘受压，用 $y_1$。', 'C 截面正弯矩，下边缘受拉，用 $y_1$。'],
  ans: '$σ_{+max}$ = 26.3 MPa < 30 MPa，$σ_{-max}$ = 35.0 MPa < 60 MPa，梁安全。',
  pit: ['只校核最大弯矩截面 B 会漏掉 C 截面下边缘的拉应力。', '单位：M 用 N·mm，$I_z$ 用 mm⁴，结果是 MPa。']
});

/* ---------- 例 4-4-1 指定截面的剪力和弯矩 ---------- */
const B41 = () => ({ L: 4, sup: [['pin', 2], ['roller', 4]], C: [[3, -2, 'M=2qa²']], Q: [[0, 4, 1, 'q']], rl: ['F_A', 'F_B'], rdx: [22, -14], dims: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a'], [3, 4, 'a']], pts: [['A', 2, -18, 26], ['B', 4, 16, 28]], s: 110 });
reg({
  id: 'e44-1', nav: '例1', short: '指定截面内力', no: '例 4-4-1',
  tag: '任务四 · 例 4-4-1 · 图 4-4-11', title: '外伸梁受向上均布载荷和集中力偶，求各指定截面的剪力和弯矩',
  orig: '外伸梁如图 4-4-11a 所示，已知 q、a。试求图中各指定截面上的剪力和弯矩。截面 2、3 分别为 $F_A$ 作用处的左、右邻截面，截面 4、5 为集中力偶 $M_{T0}$ 的左、右邻截面。',
  given: '向上均布载荷 q 布满全梁 4a；A 在 x = 2a，B 在右端；x = 3a 处顺时针力偶 $M_{T0}=2qa^2$', ask: '截面 1～6 的 $F_Q$、M',
  kp: ['t44-3', 't44-4'],
  sum: ['截面 1～6 的内力', '$F_{Q1}=qa，M_1=#frac{qa^2}{2}$；$F_{Q2}=2qa，M_2=2qa^2$；$F_{Q3}=-3qa，M_3=2qa^2$；$F_{Q4}=-2qa，M_4=-#frac{qa^2}{2}$；$F_{Q5}=-2qa，M_5=#frac{3}{2}qa^2$；$F_{Q6}=-qa，M_6=0$'],
  variants: [{
    phn: ['读题', '求约束力', '取左段', '取右段', '检查'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t44-3'], 2: ['t44-4'] },
    qz: { 3: ['截面 4 取右段计算，顺时针力偶 $M_{T0}$ 对弯矩的贡献取什么号？', ['负', '正'], 0, '右段上的外力矩“右逆为正”，顺时针取负。'] },
    svg() { const B = B41(); return full(B, { rs: 1, sq: 4, sm: 4, h: 40, cut: [[1, '1'], [2, '2', -7], [2, '3', 7], [3, '4', -7], [3, '5', 7], [4, '6', -7]] }); },
    steps: [
      ['读题', 'q 向上，布满全梁。A 为固定铰链支座，在 x = 2a；B 为滚动支座，在右端。x = 3a 处力偶顺时针，$M_{T0}=2qa^2$。'],
      ['求约束力', '设 $F_A$、$F_B$ 向上：$$ΣM_A=0：F_B·2a-2qa^2=0 ⇒ F_B=qa$$$$ΣF_y=0：F_A+F_B+4qa=0 ⇒ F_A=-5qa$$$F_A$ 为负，实际向下。'],
      ['截面 1、2、3：取左段', '左段外力少。左上为正，左顺为正：$$F_{Q1}=qa，M_1=qa·#frac{a}{2}=#frac{qa^2}{2}$$$$F_{Q2}=2qa，M_2=2qa·a=2qa^2$$$$F_{Q3}=2qa+F_A=-3qa，M_3=2qa^2$$'],
      ['截面 4、5、6：取右段', '右下为正，右逆为正：$$F_{Q4}=-qa-F_B=-2qa，M_4=F_Ba+#frac{qa^2}{2}-M_{T0}=-#frac{qa^2}{2}$$$$F_{Q5}=-2qa，M_5=qa^2+#frac{qa^2}{2}=#frac{3}{2}qa^2$$$$F_{Q6}=-F_B=-qa，M_6=0$$'],
      ['检查', '截面 2、3 的剪力差 5qa，等于集中力 $F_A$；截面 4、5 的弯矩差 $2qa^2$，等于集中力偶 $M_{T0}$。图中为全梁的剪力图和弯矩图。']
    ]
  }],
  write: [['解：（1）$ΣM_A=0$：$F_B·2a-2qa^2=0$，$F_B=qa$；$ΣF_y=0$：$F_A=-5qa$（向下）。'], ['（2）取左段：'], '$F_{Q1}=qa，M_1=#frac{qa^2}{2}；F_{Q2}=2qa，M_2=2qa^2$', '$F_{Q3}=2qa+F_A=-3qa，M_3=2qa^2$', ['（3）取右段：'], '$F_{Q4}=-2qa，M_4=qa^2+#frac{qa^2}{2}-2qa^2=-#frac{qa^2}{2}$', '$F_{Q5}=-2qa，M_5=#frac{3}{2}qa^2；F_{Q6}=-qa，M_6=0$'],
  rd: ['力偶顺时针，在 $ΣM_A$ 中取负。', '', '截面 1 左边只有长 a 的向上均布载荷，合力 qa，力臂 a/2。', '截面 3 比截面 2 多了向下的 $F_A$=5qa，力臂为零。', '', '力偶在截面 4 的右段上，顺时针取负。', '截面 5 的右段不含力偶。'],
  ans: '$F_{Q1}=qa$，$M_1=#frac{qa^2}{2}$；$F_{Q2}=2qa$，$M_2=2qa^2$；$F_{Q3}=-3qa$，$M_3=2qa^2$；$F_{Q4}=-2qa$，$M_4=-#frac{qa^2}{2}$；$F_{Q5}=-2qa$，$M_5=#frac{3}{2}qa^2$；$F_{Q6}=-qa$，$M_6=0$。',
  pit: ['集中力处剪力突变、弯矩不变；集中力偶处弯矩突变、剪力不变。', '取右段时，向上的外力产生负剪力、正弯矩。']
});

/* ---------- 例 4-4-2 起重机大梁（均布载荷简支梁） ---------- */
const QL = [sy('ql'), sy('ql²')];
reg({
  id: 'e44-2', nav: '例2', short: '均布载荷简支梁', no: '例 4-4-2',
  tag: '任务四 · 例 4-4-2 · 图 4-4-12', title: '起重机大梁自重为均布载荷，作剪力图和弯矩图',
  orig: '图 4-4-12a 所示起重机大梁的跨度为 l，自重力可看成均布载荷 q。若小车所吊起物体的重力暂不考虑，试作剪力图和弯矩图。',
  given: '简支梁跨度 l，均布载荷 q', ask: '剪力图和弯矩图', kp: ['t44-5', 't44-6'],
  sum: ['均布载荷简支梁', '$|F_Q|_{max}=#frac{ql}{2}$（两端），$M_{max}=#frac{ql^2}{8}$（跨中）'],
  variants: [{
    phn: ['读题', '求约束力', '列方程', '作图', '检查'], ph: [0, 1, 2, 3, 3],
    kst: { 2: ['t44-5'], 4: ['t44-6'] },
    svg() { return full({ L: 1, sup: [['pin', 0], ['roller', 1]], Q: [[0, 1, -1]], f: QL, rl: ['F_A', 'F_B'], dims: [[0, 1, 'l']], pts: [['A', 0, -16, -10], ['B', 1, 16, -10]] }, { rs: 1, sq: 3, sm: 4 }); },
    steps: [
      ['读题', '大梁简化为简支梁，跨度 l，自重为布满全梁的均布载荷 q。'],
      ['求约束力', '载荷对称：$$F_A=F_B=#frac{ql}{2}$$'],
      ['列剪力方程和弯矩方程', '以 A 为原点，取 x 截面左段：$$F_Q(x)=#frac{ql}{2}-qx（0<x<l）$$$$M(x)=#frac{ql}{2}x-#frac{q}{2}x^2（0≤x≤l）$$全梁只有一段。'],
      ['作剪力图', '$F_Q(x)$ 是直线：x = 0 处 $#frac{ql}{2}$，x = l 处 $-#frac{ql}{2}$，x = l/2 处为零。'],
      ['作弯矩图', 'M(x) 是上凸抛物线，两端为零。$F_Q=0$ 的跨中截面弯矩最大：$$M_{max}=#frac{ql^2}{8}$$画抛物线只需标出极值和开口方向。']
    ]
  }],
  write: [['解：$F_A=F_B=#frac{ql}{2}$。'], '$F_Q(x)=#frac{ql}{2}-qx（0<x<l）$', '$M(x)=#frac{ql}{2}x-#frac{q}{2}x^2（0≤x≤l）$', ['剪力图为斜直线，两端 $±#frac{ql}{2}$；弯矩图为抛物线，跨中 $M_{max}=#frac{ql^2}{8}$。']],
  rd: ['对称结构、对称载荷，约束力各一半。', '左段受 $F_A$ 向上、长 x 的均布载荷向下。', '均布载荷合力 qx，作用在 x/2 处。', '令 $F_Q=0$ 得 x = l/2，代入 M(x)。'],
  ans: '$|F_Q|_{max}=#frac{ql}{2}$，$M_{max}=#frac{ql^2}{8}$（跨中）。', pit: ['弯矩图抛物线的极值在剪力为零处。']
});

/* ---------- 例 4-4-3 集中力作用的简支梁 ---------- */
const mapF = m => v => m[n2(Math.abs(v))] || n2(Math.abs(v));
reg({
  id: 'e44-3', nav: '例3', short: '集中力简支梁', no: '例 4-4-3',
  tag: '任务四 · 例 4-4-3 · 图 4-4-13', title: '简支梁在 C 处受集中力 F，作剪力图和弯矩图',
  orig: '简支梁受载如图 4-4-13a 所示。若已知 F、a、b，试作梁的剪力图和弯矩图。',
  given: 'AC = a，CB = b，l = a + b；集中力 F 作用于 C', ask: '剪力图和弯矩图', kp: ['t44-5', 't44-6'],
  sum: ['集中力简支梁', '$F_A=#frac{Fb}{l}$，$F_B=#frac{Fa}{l}$；$M_{max}=#frac{Fab}{l}$（C 处）'],
  variants: [{
    phn: ['读题', '求约束力', '列方程', '作图', '检查'], ph: [0, 1, 2, 2, 3, 4],
    kst: { 2: ['t44-5'], 5: ['t44-6'] },
    svg() { return full({ L: 1, sup: [['pin', 0], ['roller', 1]], P: [[0.6, -1, 'F']], f: [mapF({ '0.4': 'Fb/l', '0.6': 'Fa/l' }), mapF({ '0.24': 'Fab/l' })], rl: ['F_A', 'F_B'], dims: [[0, 0.6, 'a'], [0.6, 1, 'b']], pts: [['A', 0, -16, -10], ['B', 1, 16, -10], ['C', 0.6, -12, 20]] }, { rs: 1, sq: 4, sm: 4 }); },
    steps: [
      ['读题', '简支梁 AB，集中力 F 作用于 C，AC = a，CB = b，l = a + b。'],
      ['求约束力', '$$ΣM_B=0 ⇒ F_A=#frac{Fb}{l}，ΣM_A=0 ⇒ F_B=#frac{Fa}{l}$$'],
      ['AC 段方程', '集中力 F 把梁分为两段。AC 段取左段：$$F_Q(x)=#frac{Fb}{l}（0<x<a），M(x)=#frac{Fb}{l}x（0≤x≤a）$$'],
      ['CB 段方程', '仍取左段：$$F_Q(x)=#frac{Fb}{l}-F=-#frac{Fa}{l}（a<x<l）$$$$M(x)=#frac{Fb}{l}x-F(x-a)=#frac{Fa}{l}(l-x)（a≤x≤l）$$'],
      ['作图', '两段剪力都是常数，弯矩都是斜直线。C 处剪力突变，突变量 $#frac{Fb}{l}+#frac{Fa}{l}=F$；弯矩图在 C 处转折，$M_{max}=#frac{Fab}{l}$。'],
      ['检查', '集中力作用处剪力图突变，突变值等于集中力；弯矩图斜率突变，出现尖角。']
    ]
  }],
  write: [['解：$F_A=#frac{Fb}{l}$，$F_B=#frac{Fa}{l}$。'], ['AC 段：$F_Q=#frac{Fb}{l}$，$M=#frac{Fb}{l}x$'], ['CB 段：$F_Q=-#frac{Fa}{l}$，$M=#frac{Fa}{l}(l-x)$'], ['$M_{max}=M_C=#frac{Fab}{l}$。']],
  rd: ['分别对 B、A 取矩。', '左段只有 $F_A$。', '左段有 $F_A$ 和 F。', '代入 x = a。'],
  ans: '$F_Q$：AC 段 $#frac{Fb}{l}$，CB 段 $-#frac{Fa}{l}$；$M_{max}=#frac{Fab}{l}$（C 截面）。', pit: ['集中力作用处必须分段。']
});

/* ---------- 例 4-4-4 集中力偶作用的简支梁 ---------- */
reg({
  id: 'e44-4', nav: '例4', short: '集中力偶简支梁', no: '例 4-4-4',
  tag: '任务四 · 例 4-4-4 · 图 4-4-14', title: '简支梁在 C 处受集中力偶 M，作剪力图和弯矩图',
  orig: '简支梁受集中力偶作用，如图 4-4-14a 所示。若已知 M、a、b，试作此梁的剪力图和弯矩图。',
  given: 'AC = a，CB = b，l = a + b；C 处顺时针集中力偶 M', ask: '剪力图和弯矩图', kp: ['t44-5', 't44-6'],
  sum: ['集中力偶简支梁', '$F_Q=-#frac{M}{l}$（全梁）；C 左 $-#frac{Ma}{l}$，C 右 $#frac{Mb}{l}$'],
  variants: [{
    phn: ['读题', '求约束力', '列方程', '作图', '检查'], ph: [0, 1, 2, 2, 3],
    kst: { 1: ['t44-4'], 4: ['t44-6'] },
    svg() { return full({ L: 1, sup: [['pin', 0], ['roller', 1]], C: [[0.6, -1, 'M']], f: [mapF({ '1': 'M/l' }), mapF({ '0.6': 'Ma/l', '0.4': 'Mb/l' })], rl: ['F_A', 'F_B'], dims: [[0, 0.6, 'a'], [0.6, 1, 'b']], pts: [['A', 0, -16, -10], ['B', 1, 16, -10], ['C', 0.6, -12, 24]] }, { rs: 1, sq: 4, sm: 4 }); },
    steps: [
      ['读题', '简支梁 AB，C 处作用顺时针集中力偶 M，AC = a，CB = b。'],
      ['求约束力', '力偶只能由力偶平衡，$F_A$、$F_B$ 组成逆时针力偶：$$F_B=#frac{M}{l}（向上），F_A=-#frac{M}{l}（向下）$$'],
      ['AC 段方程', '取左段：$$F_Q(x)=-#frac{M}{l}，M(x)=-#frac{M}{l}x（0≤x<a）$$'],
      ['CB 段方程', '左段含顺时针力偶，左顺为正：$$F_Q(x)=-#frac{M}{l}，M(x)=-#frac{M}{l}x+M（a<x≤l）$$'],
      ['作图', '剪力图为一条水平线。弯矩图两段斜直线，斜率相同；C 处突变，左侧 $-#frac{Ma}{l}$，右侧 $#frac{Mb}{l}$，突变量 $#frac{Ma}{l}+#frac{Mb}{l}=M$。']
    ]
  }],
  write: [['解：$F_A=-#frac{M}{l}$（向下），$F_B=#frac{M}{l}$（向上）。'], ['AC 段：$F_Q=-#frac{M}{l}$，$M(x)=-#frac{M}{l}x$'], ['CB 段：$F_Q=-#frac{M}{l}$，$M(x)=-#frac{M}{l}x+M$'], ['C 左 $M=-#frac{Ma}{l}$，C 右 $M=#frac{Mb}{l}$。']],
  rd: ['约束力组成力偶与 M 平衡。', '', '力偶对剪力没有贡献。', ''],
  ans: '$F_Q=-#frac{M}{l}$；弯矩在 C 处由 $-#frac{Ma}{l}$ 突变到 $#frac{Mb}{l}$。', pit: ['集中力偶处剪力图不变，弯矩图突变，突变值等于力偶矩。']
});

/* ---------- 例 4-4-5 微分法作内力图 ---------- */
reg({
  id: 'e44-5', nav: '例5', short: '微分法作内力图', no: '例 4-4-5',
  tag: '任务四 · 例 4-4-5 · 图 4-4-16', title: '外伸梁不列方程，用微分关系作剪力图和弯矩图',
  orig: '外伸梁受载如图 4-4-16a 所示，不列剪力方程和弯矩方程，试作梁的剪力图和弯矩图。',
  given: 'q = 1 kN/m 作用于 AD（8 m）；$F_1$ = 2 kN 作用于 C（距 A 4 m）；$M_0$ = 10 kN·m（逆时针）作用于 D；B 距 A 12 m；$F_2$ = 2 kN 作用于外伸端 E（BE = 3 m）', ask: '剪力图和弯矩图', kp: ['t44-6', 't44-5'],
  sum: ['微分法作内力图', '$F_A$ = 7 kN，$F_B$ = 5 kN；$F_{Qmax}$ = 7 kN，$M_{max}$ = 20.5 kN·m（距 C 1 m 处）'],
  variants: [{
    phn: PD, ph: [0, 1, 2, 3, 3, 4],
    kst: { 2: ['t44-6'] },
    qz: { 4: ['CD 段弯矩的极值在哪里？', ['剪力为零的截面', 'C 截面', 'D 截面'], 0, '$#frac{dM}{dx}=F_Q$，剪力为零处弯矩有极值。'] },
    svg() { return full({ L: 15, sup: [['pin', 0], ['roller', 12]], P: [[4, -2, 'F_1'], [15, -2, 'F_2']], C: [[8, 10, 'M_0']], Q: [[0, 8, -1, 'q']], f: KN, rl: ['F_A', 'F_B'], dims: [[0, 4, '4 m'], [4, 8, '4 m'], [8, 12, '4 m'], [12, 15, '3 m']], pts: [['A', 0, -14, -10], ['C', 4, -12, 20], ['D', 8, 12, 22], ['B', 12, 14, -12], ['E', 15, 12, 20]], s: 30 }, { rs: 1, sd: 2, sq: 3, sm: 4, h: 44 }); },
    steps: [
      ['读题', '外伸梁 AE：A 为固定铰链支座，B 为滚动支座。AD 段 q = 1 kN/m 向下；C 处 $F_1$ = 2 kN，D 处逆时针力偶 $M_0$ = 10 kN·m，E 处 $F_2$ = 2 kN。'],
      ['求约束力', '$$ΣM_A=0：12F_B-8*4-2*4+10-2*15=0 ⇒ F_B=5 #t{kN}$$$$ΣF_y=0 ⇒ F_A=8+2+2-5=7 #t{kN}$$'],
      ['分段定形', '分为 AC、CD、DB、BE 四段。AC、CD 段 q < 0：$F_Q$ 图下斜直线，M 图上凸抛物线。DB、BE 段 q = 0：$F_Q$ 图水平线，M 图斜直线。'],
      ['定值：剪力图', '$$F_{QA+}=7，F_{QC-}=7-4=3，F_{QC+}=1$$$$F_{QD}=1-4=-3，F_{QB-}=-3，F_{QB+}=-3+5=2 （#t{kN}）$$'],
      ['定值：弯矩图', '$M_A=0$，$M_C=7*4-4*2=20$，$M_{D-}=16$，$M_{D+}=16-10=6$，$M_B=-2*3=-6$（kN·m）。<br>CD 段剪力为零处 H：CH = x，x : (4 − x) = 1 : 3，x = 1 m：$$M_H=7*5-2*1-1*5*2.5=20.5 #t{kN·m}$$'],
      ['检查', 'C 处剪力突变 2 kN = $F_1$；D 处弯矩突变 10 kN·m = $M_0$；B 处剪力突变 5 kN = $F_B$。$|M|_{max}$ = 20.5 kN·m。']
    ]
  }],
  write: [['解：（1）$F_A$ = 7 kN，$F_B$ = 5 kN。'], ['（2）分段：AC、CD 段 q = −1 kN/m，DB、BE 段 q = 0。'], ['（3）剪力（kN）：$A_+$ 7，$C_-$ 3，$C_+$ 1，$D$ −3，$B_-$ −3，$B_+$ 2，$E_-$ 2。'], ['弯矩（kN·m）：A 0，C 20，$D_-$ 16，$D_+$ 6，B −6，E 0。'], '$CH=1 #t{m}，M_H=7*5-2*1-1*5*2.5=20.5 #t{kN·m}$'],
  rd: ['对 A 取矩，力偶逆时针取正。', '分段点：集中力、集中力偶、q 的起止点、支座。', '剪力突变量等于集中力。', '弯矩突变量等于集中力偶矩。', 'H 处剪力为零，左段：$F_A$、$F_1$ 和 5 m 长的均布载荷。'],
  ans: '$F_{Qmax}$ = 7 kN（A 右侧）；$M_{max}$ = 20.5 kN·m（距 C 1 m 处）。', pit: ['极值弯矩要与各受载点的弯矩比较，才能确定 $|M|_{max}$。']
});

/* ---------- 例 4-4-6 刚架内力图 ---------- */
function fr6(o) {
  const A = [80, 70], C = [320, 70], Bp = [320, 250], sv = v => v === true ? {} : Array.isArray(v) ? { s: v[0], u: v[1] } : { s: v };
  let s = D.rod([A, C, Bp]) + D.pin(...A) + D.txt(A[0] - 14, A[1] - 8, 'A') + D.txt(C[0] + 14, C[1] - 8, 'C') + D.txt(Bp[0] + 16, Bp[1] + 6, 'B');
  const mem = (p0, p1, fn, lbl) => { const n = 30, dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, v = fn(t); pts.push([p0[0] + dx * t + nx * v, p0[1] + dy * t + ny * v]); } return polyF([p0, ...pts, p1], FILL('res')) + lbl; };
  if (o.ld) s += D.g(D.fixed(...A) + D.q(A[0], C[0], A[1] - 5, { h: 28 }) + D.roller(Bp[0], Bp[1], 90) + D.pin(...Bp) + D.dim(A[0], 0, C[0], 0, 'l', { off: -10 }) + D.dim(380, C[1], 380, Bp[1], '3l/4', { off: -18 }), o.ld === true ? {} : { u: o.ld });
  if (o.N != null) s += D.g(mem(A, C, () => -40, D.note(200, 56, '⊕') + D.note(C[0] - 6, 22, '2ql/3', { c: 'r', a: 'end' })) + D.note(C[0] + 16, 170, 'BC 段 F_N = 0', { a: 'start' }), sv(o.N));
  if (o.Q != null) s += D.g(mem(A, C, t => -50 * (1 - t), D.note(130, 58, '⊕') + D.note(A[0] + 4, 14, 'ql', { c: 'r', a: 'start' })) + mem(C, Bp, () => 33, D.note(C[0] - 16, 165, '⊖') + D.note(C[0] - 38, 268, '2ql/3', { c: 'r', a: 'end' })), sv(o.Q));
  if (o.M != null) s += D.g(mem(A, C, t => -60 * (2 * t - t * t), D.note(250, 54, '⊕') + D.note(C[0] - 6, 4, 'ql²/2', { c: 'r', a: 'end' })) + mem(C, Bp, t => -60 * (1 - t), D.note(C[0] + 20, 130, '⊕') + D.note(C[0] + 66, 84, 'ql²/2', { c: 'r', a: 'start' })), sv(o.M));
  return s;
}
KP['t44-7'].w = el => stepW(el, '0 -24 460 320', ['计算简图', '轴力图', '剪力图', '弯矩图'], k => [fr6(k === 0 ? { ld: true } : k === 1 ? { N: true } : k === 2 ? { Q: true } : { M: true }), ['A 为固定铰链支座，B 为滚动支座，约束力水平。$F_{Ax}=F_B=#frac{2}{3}ql$，$F_{Ay}=ql$。', 'AC 段 $F_N=F_{Ax}=#frac{2}{3}ql$（拉），BC 段 $F_N=0$。', 'AC 段 $F_Q=ql-qx_1$，直线；BC 段 $F_Q=-#frac{2}{3}ql$，常数。', 'AC 段 $M=qlx_1-#frac{q}{2}x_1^2$，抛物线；BC 段 $M=#frac{2}{3}qlx_2$。刚节点 C 两侧弯矩都等于 $#frac{ql^2}{2}$，画在受压侧。'][k]]);
reg({
  id: 'e44-6', nav: '例6', short: '刚架内力图', no: '例 4-4-6',
  tag: '任务四 · 例 4-4-6 · 图 4-4-17', title: '绘制 L 形刚架的轴力图、剪力图和弯矩图',
  orig: '绘制图 4-4-17a 所示刚架的内力图。',
  given: '横杆 AC 长 l，受均布载荷 q；竖杆 CB 长 $#frac{3}{4}l$；A 为固定铰链支座，B 为滚动支座（约束力水平）', ask: '轴力图、剪力图、弯矩图', kp: ['t44-7'],
  sum: ['刚架内力图', '$F_{Nmax}=#frac{2}{3}ql$，$F_{Qmax}=ql$，$M_{max}=#frac{ql^2}{2}$（C 处）'],
  variants: [{
    phn: ['读题', '求约束力', '列内力方程', '作图', '检查'], ph: [0, 1, 2, 2, 3, 3, 3],
    kst: { 2: ['t44-7'] },
    svg() { return fr6({ ld: 4, N: [4, 5], Q: [5, 6], M: 6 }); },
    steps: [
      ['读题', '刚架由横杆 AC 和竖杆 CB 在 C 处刚性连接。AC 长 l，受向下均布载荷 q；CB 长 3l/4；A 为固定铰链支座，B 为滚动支座，约束力水平。'],
      ['求约束力', '$$ΣF_y=0 ⇒ F_{Ay}=ql$$$$ΣM_A=0：-ql·#frac{l}{2}+F_B·#frac{3}{4}l=0 ⇒ F_B=#frac{2}{3}ql$$$$ΣF_x=0 ⇒ F_{Ax}=F_B=#frac{2}{3}ql$$'],
      ['AC 段内力方程', '在 $x_1$ 处截开，取左侧：$$F_{N1}=#frac{2}{3}ql，F_Q(x_1)=ql-qx_1，M(x_1)=qlx_1-#frac{q}{2}x_1^2$$'],
      ['BC 段内力方程', '在 $x_2$ 处截开，取下部：$$F_{N2}=0，F_Q(x_2)=-#frac{2}{3}ql，M(x_2)=#frac{2}{3}qlx_2$$'],
      ['轴力图', 'AC 段受拉 $#frac{2}{3}ql$，BC 段轴力为零。'],
      ['剪力图', 'AC 段直线，A 端稍右 $F_{Qmax}=ql$；BC 段常数 $-#frac{2}{3}ql$。'],
      ['弯矩图', 'AC 段抛物线，BC 段直线，都画在杆件受压一侧。C 处两侧弯矩相等：$$M_{max}=M_C=#frac{ql^2}{2}$$']
    ]
  }],
  write: [['解：$F_{Ax}=F_B=#frac{2}{3}ql$，$F_{Ay}=ql$。'], ['AC 段：$F_N=#frac{2}{3}ql$，$F_Q=ql-qx_1$，$M=qlx_1-#frac{q}{2}x_1^2$'], ['BC 段：$F_N=0$，$F_Q=-#frac{2}{3}ql$，$M=#frac{2}{3}qlx_2$'], ['$F_{Nmax}=#frac{2}{3}ql$，$F_{Qmax}=ql$，$M_{max}=#frac{ql^2}{2}$。']],
  rd: ['$F_B$ 水平，对 A 的力臂为 3l/4。', '从刚架内侧看，AC 段左端为“左”。', 'BC 段只受 $F_B$ 一个外力。', '刚节点无集中力偶，C 两侧弯矩相等。'],
  ans: '$F_{Nmax}=#frac{2}{3}ql$（AC 段），$F_{Qmax}=ql$（A 端稍右），$M_{max}=#frac{ql^2}{2}$（C 处）。', pit: ['刚架的弯矩画在受压侧，即变形后的凹侧。']
});

/* ---------- 例 4-4-7 矩形截面梁各点正应力 ---------- */
reg({
  id: 'e44-7', nav: '例7', short: '矩形截面各点正应力', no: '例 4-4-7',
  tag: '任务四 · 例 4-4-7 · 图 4-4-22', title: '悬臂梁受集中力偶，求 A 端右侧截面上 a、b、c、d 四点的正应力',
  orig: '如图 4-4-22 所示，试求矩形截面梁 A 端右侧截面上 a、b、c、d 这四个点的弯曲正应力。',
  given: '悬臂梁 AB 长 2 m，B 端受逆时针力偶 20 kN·m；截面 b × h = 150 mm × 300 mm；a 在下边缘，b 在中性轴下方 75 mm，c 在中性轴上，d 在上边缘', ask: '$σ_a$、$σ_b$、$σ_c$、$σ_d$',
  kp: ['t44-8', 't44-9'],
  sum: ['四点正应力', '$σ_a$ = 8.89 MPa（拉），$σ_b$ = 4.44 MPa（拉），$σ_c$ = 0，$σ_d$ = −8.89 MPa（压）'],
  variants: [{
    phn: ['读题', '求弯矩', '算 I_z', '算应力', '判断拉压'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t44-4'], 2: ['t44-9'], 3: ['t44-8'] },
    qz: { 1: ['A 端右侧截面的弯矩是正还是负？', ['正，下侧受拉', '负，上侧受拉'], 0, '取右段，B 端力偶逆时针，“右逆为正”。'] },
    svg() {
      const y = 90;
      let s = D.wall(60, y - 40, y + 40, 1) + D.rod([[60, y], [300, y]]) + cplS(300, y, false, '20 kN·m', { lp: [294, y - 34] }) + D.txt(48, y - 44, 'A') + D.txt(316, y + 6, 'B') + D.dim(60, y + 60, 300, y + 60, '2 m', { off: 13 });
      const c = [450, 120], k = 0.5, w = 150 * k, h = 300 * k, top = c[1] - h / 2, bot = c[1] + h / 2;
      s += `<rect x="${c[0] - w / 2}" y="${top}" width="${w}" height="${h}" class="body"/>` + zAxis(c[0] - 60, c[0] + 70, c[1]) + yAxis(c[0], top - 16, bot + 26) + D.dim(c[0] + 66, c[1], c[0] + 66, c[1] + 37.5, '75', { off: -14 }) + D.dim(c[0] - 66, top, c[0] - 66, bot, '300', { off: 14 }) + D.dim(c[0] - w / 2, bot + 44, c[0] + w / 2, bot + 44, '150', { off: 13 });
      [[c[0] + w / 2, bot, 'a', 10, 4], [c[0], c[1] + 37.5, 'b', -12, 4], [c[0] + 18, c[1], 'c', 4, -8], [c[0] - w / 2, top, 'd', -12, -2]].forEach(([x, yy, n, dx, dy]) => { s += `<circle cx="${f(x)}" cy="${f(yy)}" r="4" class="kdot"/>` + D.txt(x + dx, yy + dy, n); });
      s += D.g(sigLin(600, top, bot, -8.89, 8.89, 4.5, { lt: '8.89', lb: '8.89 MPa' }) + D.note(600 + 4.44 * 4.5 + 4, c[1] + 37.5 + 4, '4.44', { c: 'r', a: 'start' }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '悬臂梁 A 端固定，B 端受逆时针力偶 20 kN·m。截面 150 mm × 300 mm：a 在下边缘，b 在中性轴下方 75 mm，c 在中性轴上，d 在上边缘。'],
      ['求弯矩', '梁只受力偶作用，各截面只有弯矩、没有剪力，是纯弯曲。取右段：$$M=20 #t{kN·m}$$正弯矩，中性轴以下受拉、以上受压。'],
      ['惯性矩', '$$I_z=#frac{bh^3}{12}=#frac{150*300^3}{12}=3.375*10^8 #t{mm}^4$$'],
      ['a、b 两点', '$$σ_a=#frac{My_a}{I_z}=#frac{20*10^6*150}{3.375*10^8}=8.89 #t{MPa}$$$$σ_b=#frac{My_b}{I_z}=#frac{20*10^6*75}{3.375*10^8}=4.44 #t{MPa}$$'],
      ['c、d 两点', 'c 在中性轴上：$σ_c=0$。d 与 a 关于中性轴对称，在受压一侧：$$σ_d=-σ_a=-8.89 #t{MPa}$$a、b 受拉，d 受压。']
    ]
  }],
  write: [['解：纯弯曲，M = 20 kN·m（正弯矩）。'], '$I_z=#frac{bh^3}{12}=#frac{150*300^3}{12}=3.375*10^8 #t{mm}^4$', '$σ_a=#frac{20*10^6*150}{3.375*10^8}=8.89 #t{MPa}（拉）$', '$σ_b=#frac{20*10^6*75}{3.375*10^8}=4.44 #t{MPa}（拉）$', '$σ_c=0，σ_d=-8.89 #t{MPa}（压）$'],
  rd: ['取右段，逆时针力偶产生正弯矩。', 'z 为中性轴，h = 300 mm 是沿 y 方向的边。', 'a 在下边缘，y = 150 mm。', 'b 距中性轴 75 mm，应力是 a 的一半。', 'd 在上边缘，正弯矩时受压。'],
  ans: '$σ_a$ = 8.89 MPa（拉），$σ_b$ = 4.44 MPa（拉），$σ_c$ = 0，$σ_d$ = −8.89 MPa（压）。', pit: ['正应力只与到中性轴的距离 y 有关，与点在宽度方向的位置无关。']
});

/* ---------- 例 4-4-8、4-4-9、4-4-10 惯性矩 ---------- */
reg({
  id: 'e44-8', nav: '例8', short: '矩形截面惯性矩', no: '例 4-4-8',
  tag: '任务四 · 例 4-4-8 · 图 4-4-24', title: '计算矩形截面对形心轴 z、y 的惯性矩',
  orig: '试计算如图 4-4-24 所示矩形截面对通过其形心的 z 轴和 y 轴的惯性矩。',
  given: '矩形宽 b、高 h，z、y 为形心轴', ask: '$I_z$、$I_y$', kp: ['t44-9'],
  sum: ['矩形截面惯性矩', '$I_z=#frac{bh^3}{12}$，$I_y=#frac{hb^3}{12}$'],
  variants: [{
    phn: ['读题', '取微面积', '积分', '结论'], ph: [0, 1, 2, 3],
    kst: { 1: ['t44-9'] },
    svg() {
      const c = [200, 150], w = 120, h = 200;
      let s = `<rect x="${c[0] - w / 2}" y="${c[1] - h / 2}" width="${w}" height="${h}" class="body"/>` + zAxis(c[0] - 90, c[0] + 100, c[1]) + yAxis(c[0], c[1] + 120, c[1] - 125);
      s += D.dim(c[0] - w / 2, c[1] + h / 2 + 20, c[0] + w / 2, c[1] + h / 2 + 20, 'b', { off: 13 }) + D.dim(c[0] - w / 2 - 22, c[1] - h / 2, c[0] - w / 2 - 22, c[1] + h / 2, 'h', { off: 14 });
      s += D.g(`<rect x="${c[0] - w / 2}" y="${c[1] - 62}" width="${w}" height="10" style="fill:color-mix(in srgb,var(--hl) 40%,transparent);stroke:var(--hl)"/>` + D.dim(c[0] + w / 2 + 40, c[1], c[0] + w / 2 + 40, c[1] - 57, 'y', { off: -12 }) + D.note(c[0] + w / 2 + 6, c[1] - 52, 'dy', { a: 'start' }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '矩形宽 b、高 h，z 轴、y 轴都通过形心。'],
      ['取微面积', '取平行于 z 轴的狭长条，到 z 轴的距离为 y，宽 b、高 dy：$$dA=bdy$$'],
      ['积分', '$$I_z=∫_Ay^2dA=∫_{-h/2}^{h/2}by^2dy=#frac{bh^3}{12}$$'],
      ['同理求 I_y', '取平行于 y 轴的狭长条，dA = hdz：$$I_y=#frac{hb^3}{12}$$']
    ]
  }],
  write: ['$dA=bdy$', '$I_z=∫_{-h/2}^{h/2}by^2dy=#frac{bh^3}{12}$', '$I_y=∫_{-b/2}^{b/2}hz^2dz=#frac{hb^3}{12}$'],
  rd: ['狭长条上各点到 z 轴的距离都是 y。', '', '与 z 轴平行的边 b 是一次方，垂直于 z 轴的边 h 是三次方。'],
  ans: '$I_z=#frac{bh^3}{12}$，$I_y=#frac{hb^3}{12}$。', pit: ['三次方的是垂直于该轴方向的尺寸。']
});
reg({
  id: 'e44-9', nav: '例9', short: '圆截面惯性矩', no: '例 4-4-9',
  tag: '任务四 · 例 4-4-9 · 图 4-4-25', title: '计算圆形截面对形心轴的惯性矩',
  orig: '试计算如图 4-4-25 所示圆形截面对其形心轴的惯性矩。',
  given: '圆的直径 D（半径 R）', ask: '$I_z$、$I_y$', kp: ['t44-9'],
  sum: ['圆截面惯性矩', '$I_z=I_y=#frac{πD^4}{64}$'],
  variants: [{
    phn: ['读题', '取微面积', '积分', '结论'], ph: [0, 1, 2, 3],
    kst: { 1: ['t44-9'] },
    svg() {
      const c = [200, 150], R = 100, yy = -50, hw = Math.sqrt(R * R - yy * yy);
      let s = `<circle cx="${c[0]}" cy="${c[1]}" r="${R}" class="body"/>` + zAxis(c[0] - 125, c[0] + 130, c[1]) + yAxis(c[0], c[1] + 125, c[1] - 130) + D.dim(c[0] - R, c[1] + R + 22, c[0] + R, c[1] + R + 22, 'D', { off: 13 });
      s += D.g(`<rect x="${f(c[0] - hw)}" y="${c[1] + yy - 5}" width="${f(2 * hw)}" height="10" style="fill:color-mix(in srgb,var(--hl) 40%,transparent);stroke:var(--hl)"/>` + D.dim(c[0] + R + 30, c[1], c[0] + R + 30, c[1] + yy, 'y', { off: -12 }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '圆截面直径 D，z、y 轴都与直径重合。'],
      ['取微面积', '取到 z 轴距离为 y、高为 dy 的狭长条，长 $2#sqrt{R^2-y^2}$：$$dA=2#sqrt{R^2-y^2}dy$$'],
      ['积分', '$$I_z=∫_Ay^2dA=∫_{-R}^{R}2y^2#sqrt{R^2-y^2}dy=#frac{πR^4}{4}=#frac{πD^4}{64}$$'],
      ['结论', '圆对任一直径都对称，$I_y=I_z=#frac{πD^4}{64}$。极惯性矩 $I_p=I_z+I_y=#frac{πD^4}{32}$。']
    ]
  }],
  write: ['$dA=2#sqrt{R^2-y^2}dy$', '$I_z=∫_{-R}^{R}2y^2#sqrt{R^2-y^2}dy=#frac{πD^4}{64}$', ['由对称性 $I_y=I_z=#frac{πD^4}{64}$。']],
  rd: ['狭长条宽度随 y 变化。', '', '$I_z+I_y=I_p$，可以验算。'],
  ans: '$I_z=I_y=#frac{πD^4}{64}$。', pit: ['不要与极惯性矩 $I_p=#frac{πD^4}{32}$ 混淆。']
});
reg({
  id: 'e44-10', nav: '例10', short: '圆环截面惯性矩', no: '例 4-4-10',
  tag: '任务四 · 例 4-4-10 · 图 4-4-26', title: '计算圆环形截面对形心轴的惯性矩',
  orig: '试计算如图 4-4-26 所示环形截面对其形心轴的惯性矩。',
  given: '外径 D，内径 d，$α=#frac{d}{D}$', ask: '$I_z$', kp: ['t44-9'],
  sum: ['圆环截面惯性矩', '$I_z=I_y=#frac{πD^4}{64}(1-α^4)$'],
  variants: [{
    phn: ['读题', '组合截面', '结论'], ph: [0, 1, 2],
    kst: { 1: ['t44-9'] },
    svg() {
      const c = [200, 150];
      let s = `<circle cx="${c[0]}" cy="${c[1]}" r="100" class="body"/><circle cx="${c[0]}" cy="${c[1]}" r="62" class="hole"/>` + zAxis(c[0] - 125, c[0] + 130, c[1]) + yAxis(c[0], c[1] + 125, c[1] - 130);
      s += D.dim(c[0] - 100, c[1] + 122, c[0] + 100, c[1] + 122, 'D', { off: 13 }) + D.dim(c[0] - 62, c[1] + 82, c[0] + 62, c[1] + 82, 'd', { off: -10 });
      return s;
    },
    steps: [
      ['读题', '圆环外径 D、内径 d，可看成大圆减去小圆。'],
      ['组合截面', '组合截面对某轴的惯性矩等于各部分对同一轴惯性矩的代数和，挖去部分取负：$$I_z=#frac{πD^4}{64}-#frac{πd^4}{64}=#frac{πD^4}{64}(1-α^4)$$'],
      ['结论', '圆环对任一中心轴对称，$I_y=I_z$。']
    ]
  }],
  write: ['$I_z=I_{z大}-I_{z小}=#frac{πD^4}{64}-#frac{πd^4}{64}=#frac{πD^4}{64}(1-α^4)，α=#frac{d}{D}$'],
  rd: ['两个圆的形心都在 O，不需要移轴。'],
  ans: '$I_z=I_y=#frac{πD^4}{64}(1-α^4)$。', pit: ['惯性矩可以相减，抗弯截面系数不能直接相减。']
});

/* ---------- 例 4-4-11 T 形截面惯性矩 ---------- */
reg({
  id: 'e44-11', nav: '例11', short: 'T 形截面惯性矩', no: '例 4-4-11',
  tag: '任务四 · 例 4-4-11 · 图 4-4-28', title: 'T 形截面求形心位置和对形心轴的惯性矩',
  orig: 'T 形截面尺寸如图 4-4-28 所示，求其对形心轴 $z_C$ 的惯性矩。',
  given: '翼缘 10 cm × 2 cm，腹板 2 cm × 10 cm；参考轴 z 过腹板形心', ask: '形心位置 $y_C$，$I_{zC}$', kp: ['t44-9'],
  sum: ['T 形截面', '$y_C$ = 3 cm（在 z 轴上方），$I_{zC}$ = 533.3 cm⁴'],
  variants: [{
    phn: ['读题', '求形心', '平行移轴', '求和'], ph: [0, 1, 2, 2, 3],
    kst: { 2: ['t44-9'] },
    qz: { 2: ['矩形 1 对 $z_C$ 轴的移轴距离 a 是多少？', ['3 cm', '6 cm', '5 cm'], 0, '矩形 1 的形心在 z 轴上方 6 cm，$z_C$ 在 z 轴上方 3 cm，相距 3 cm。'] },
    svg() {
      const k = 14, cx = 220, z = 240, t = z - 5 * k;
      let s = `<polygon points="${[[cx - 5 * k, t - 2 * k], [cx + 5 * k, t - 2 * k], [cx + 5 * k, t], [cx + k, t], [cx + k, z + 5 * k], [cx - k, z + 5 * k], [cx - k, t], [cx - 5 * k, t]].map(p => p.join(',')).join(' ')}" class="body"/>`;
      s += zAxis(cx - 100, cx + 110, z) + yAxis(cx, z + 100, t - 84) + D.txt(cx - 14, z + 20, 'O') + D.txt(cx + 40, t - k + 5, '1') + D.txt(cx + 2, z + 52, '2', 'pt', { a: 'start' });
      s += D.dim(cx - 5 * k, t - 2 * k - 20, cx + 5 * k, t - 2 * k - 20, '10 cm', { off: -10 }) + D.dim(cx - 5 * k - 24, t - 2 * k, cx - 5 * k - 24, t, '2', { off: 14 }) + D.dim(cx - 5 * k - 24, t, cx - 5 * k - 24, z + 5 * k, '10 cm', { off: 18 }) + D.dim(cx - k, z + 5 * k + 18, cx + k, z + 5 * k + 18, '2 cm', { off: 13 });
      s += D.g(D.ln(cx - 90, z - 3 * k, cx + 100, z - 3 * k, 'dd') + D.txt(cx + 112, z - 3 * k + 5, 'z_C', 'pt') + `<circle cx="${cx}" cy="${z - 3 * k}" r="4" class="kdot"/>` + D.txt(cx - 14, z - 3 * k - 6, 'C') + D.dim(cx + 80, z, cx + 80, z - 3 * k, 'y_C', { off: -16 }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', 'T 形截面由翼缘（矩形 1，10 cm × 2 cm）和腹板（矩形 2，2 cm × 10 cm）组成。参考轴 z 过腹板形心 O。'],
      ['求形心', '矩形 1 形心距 z 轴 $y_1$ = 5 + 1 = 6 cm，矩形 2 的 $y_2$ = 0：$$y_C=#frac{A_1y_1+A_2y_2}{A_1+A_2}=#frac{20*6+20*0}{20+20}=3 #t{cm}$$'],
      ['矩形 1 移轴', '矩形 1 形心距 $z_C$ 轴 6 − 3 = 3 cm：$$I_{zC1}=#frac{10*2^3}{12}+3^2*20=186.7 #t{cm}^4$$'],
      ['矩形 2 移轴', '矩形 2 形心距 $z_C$ 轴 3 cm：$$I_{zC2}=#frac{2*10^3}{12}+3^2*20=346.7 #t{cm}^4$$'],
      ['求和', '$$I_{zC}=I_{zC1}+I_{zC2}=186.7+346.7=533.3 #t{cm}^4$$']
    ]
  }],
  write: ['$y_C=#frac{20*6+20*0}{20+20}=3 #t{cm}$', '$I_{zC1}=#frac{10*2^3}{12}+3^2*20=186.7 #t{cm}^4$', '$I_{zC2}=#frac{2*10^3}{12}+3^2*20=346.7 #t{cm}^4$', '$I_{zC}=186.7+346.7=533.3 #t{cm}^4$'],
  rd: ['参考轴选在腹板形心，$y_2$ = 0，计算简单。', '翼缘对自身形心轴：宽 10 是一次方，厚 2 是三次方。', '腹板高 10 cm 沿 y 方向，三次方。', ''],
  ans: '$y_C$ = 3 cm，$I_{zC}$ = 533.3 cm⁴。', pit: ['移轴距离是各部分形心到组合截面形心轴的距离，不是到参考轴的距离。']
});

/* ---------- 例 4-4-12 吊车梁强度校核 ---------- */
reg({
  id: 'e44-12', nav: '例12', short: '工字钢吊车梁校核', no: '例 4-4-12',
  tag: '任务四 · 例 4-4-12 · 图 4-4-32', title: '32c 工字钢吊车梁，载荷移动，校核正应力强度',
  orig: '一吊车用 32c 工字钢制成，可将其简化为一简支梁（图 4-4-32a），梁长 l = 10 m，自重力不计。若最大起重载荷 F = 35 kN（包括葫芦和钢丝绳），许用应力为 [σ] = 130 MPa，试校核梁的强度。',
  given: 'l = 10 m，F = 35 kN，32c 工字钢，[σ] = 130 MPa', ask: '校核强度', kp: ['t44-11', 't44-5'],
  sum: ['32c 吊车梁', '$M_{max}$ = 87.5 kN·m，$σ_{max}$ = 115.1 MPa < [σ]，安全'],
  variants: [{
    phn: ['读题', '找危险位置', '查型钢表', '强度校核'], ph: [0, 1, 2, 3],
    kst: { 1: ['t44-5'], 3: ['t44-11'] },
    params: { x: { label: '小车位置 x', min: 1, max: 9, step: 0.1, val: 2.5, fmt: v => n1(v) + ' m' } },
    set: { 1: { x: 5 } }, anim: { k: 'x', speed: 2, mode: 'bounce' }, tools: [animTool()],
    readout: P => `载荷下方弯矩 $M=#frac{Fx(l-x)}{l}$ = <b>${n1(35 * P.x * (10 - P.x) / 10)} kN·m</b>`,
    svg(P) { return full({ L: 10, sup: [['pin', 0], ['roller', 10]], P: [[P.x, -35, 'F']], f: KN, rl: ['F_A', 'F_B'], dims: [[0, 10, 'l = 10 m']], pts: [['A', 0, -16, -10], ['B', 10, 16, -10]] }, { rs: 0, noQ: 1, mx1: 87.5 }); },
    steps: [
      ['读题', '吊车梁简化为跨度 l = 10 m 的简支梁，小车载荷 F = 35 kN 可在梁上移动。32c 工字钢截面对称于中性轴，用 $σ_{max}=#frac{M_{max}}{W_z}≤[σ]$。'],
      ['危险位置', '载荷在 x 处时，载荷下方的弯矩 $M=#frac{Fx(l-x)}{l}$，x = l/2 时最大：$$M_{max}=#frac{Fl}{4}=#frac{35*10}{4}=87.5 #t{kN·m}$$'],
      ['查型钢表', '附录工字钢表，32c：$$W_z=760 #t{cm}^3=760*10^3 #t{mm}^3$$'],
      ['校核', '$$σ_{max}=#frac{M_{max}}{W_z}=#frac{87.5*10^6}{760*10^3}=115.1 #t{MPa}<[σ]=130 #t{MPa}$$梁的强度足够。']
    ]
  }],
  write: ['$M_{max}=#frac{Fl}{4}=#frac{35*10}{4}=87.5 #t{kN·m}$', ['查表 32c：$W_z$ = 760 cm³。'], '$σ_{max}=#frac{M_{max}}{W_z}=#frac{87.5*10^6}{760*10^3}=115.1 #t{MPa}<[σ]$', ['答：满足强度要求。']],
  rd: ['移动载荷在跨中时弯矩最大。', '型钢表里 $W_x$ 就是这里的 $W_z$。', 'kN·m 化为 N·mm 乘 10⁶，cm³ 化为 mm³ 乘 10³。'],
  ans: '$σ_{max}$ = 115.1 MPa < [σ] = 130 MPa，强度足够。', pit: ['移动载荷要先找使弯矩最大的位置。']
});

/* ---------- 例 4-4-13 槽形铸铁梁许可载荷 ---------- */
reg({
  id: 'e44-13', nav: '例13', short: '槽形铸铁梁 [F]', no: '例 4-4-13',
  tag: '任务四 · 例 4-4-13 · 图 4-4-33', title: '槽形截面铸铁外伸梁，按拉、压强度求许可载荷',
  orig: '槽形截面铸铁梁如图 4-4-33a 所示，形心的位置尺寸 $y_1$ = 77 mm，$y_2$ = 120 mm，已知截面对形心轴 z 的惯性矩 $I_z$ = 5260×10⁴ mm⁴，材料的许用拉应力 $[σ_+]$ = 30 MPa，许用压应力 $[σ_-]$ = 90 MPa。试确定该梁的许可载荷 [F]。',
  given: 'AB = 4 m，BC = 2 m，F 作用于外伸端 C；$y_1$ = 77 mm（上边缘），$y_2$ = 120 mm（下边缘），$I_z$ = 5260×10⁴ mm⁴；$[σ_+]$ = 30 MPa，$[σ_-]$ = 90 MPa', ask: '[F]', kp: ['t44-11', 't44-8'],
  sum: ['槽形铸铁梁 [F]', '[F] = 10.25 kN'],
  variants: [{
    phn: ['读题', '求弯矩', '判断拉压', '强度计算', '结论'], ph: [0, 1, 2, 3, 3, 4],
    kst: { 2: ['t44-8'], 3: ['t44-11'] },
    qz: { 2: ['B 截面的最大拉应力在哪个边缘？', ['上边缘（$y_1$ = 77 mm）', '下边缘（$y_2$ = 120 mm）'], 0, 'B 截面弯矩为负，中性轴以上受拉。'] },
    svg() {
      const B = { L: 6, sup: [['pin', 0], ['roller', 4]], P: [[6, -1, 'F']], f: [sy('F'), v => sy('F')(v) + '·m'], rl: ['F_A', 'F_B'], dims: [[0, 4, '4 m'], [4, 6, '2 m']], pts: [['A', 0, -16, -10], ['B', 4, 14, -12], ['C', 6, 12, 20]], s: 60 };
      let s = full(B, { rs: 1, noQ: 1, sm: 1 });
      const cx = 180, k = 0.6, z = B.bot + 100;
      s += uSec(cx, z - 77 * k, 160, 197, 40, 30, k) + zAxis(cx - 80, cx + 70, z) + D.dim(cx + 84, z - 77 * k, cx + 84, z, 'y_1', { off: -14 }) + D.dim(cx + 84, z, cx + 84, z + 120 * k, 'y_2', { off: -14 }) + D.note(cx, z - 77 * k - 12, 'B 截面');
      s += D.g(sigLin(cx + 190, z - 77 * k, z + 120 * k, 30, -46.8, 0.9, { lt: '拉', lb: '压' }), { s: 2 });
      return s;
    },
    steps: [
      ['读题', '外伸梁 A 为固定铰链支座，B 为滚动支座，外伸端 C 受 F。槽形截面开口向下，上边缘距中性轴 $y_1$ = 77 mm，下边缘 $y_2$ = 120 mm。'],
      ['求最大弯矩', '取 B 右侧外伸段：$$M_B=-F*2 #t{m}$$全梁只有负弯矩，$|M|_{max}=2F$（kN·m，F 以 kN 计），在截面 B。'],
      ['判断拉压', 'B 截面负弯矩，上边缘受拉，下边缘受压。铸铁 $[σ_+]<[σ_-]$，拉、压强度分别计算。'],
      ['拉应力强度', '$$σ_{+max}=#frac{|M_B|y_1}{I_z}=#frac{2F*10^6*77}{5260*10^4}≤30$$$$F≤10.25 #t{kN}$$（F 以 kN 计，$M_B$ 化为 N·mm）'],
      ['压应力强度', '$$σ_{-max}=#frac{|M_B|y_2}{I_z}=#frac{2F*10^6*120}{5260*10^4}≤90$$$$F≤19.73 #t{kN}$$'],
      ['取较小值', '两个条件都要满足：$$[F]=10.25 #t{kN}$$']
    ]
  }],
  write: [['解：$|M|_{max}=|M_B|=2F$（kN·m），B 截面上拉下压。'], '$σ_{+max}=#frac{2F*10^6*77}{5260*10^4}≤30，F≤10.25 #t{kN}$', '$σ_{-max}=#frac{2F*10^6*120}{5260*10^4}≤90，F≤19.73 #t{kN}$', ['答：[F] = 10.25 kN。']],
  rd: ['外伸段只有 F，$M_B$ = −2F。', '受拉的上边缘距中性轴 77 mm。', '受压的下边缘距中性轴 120 mm。', '取两者较小值。'],
  ans: '[F] = 10.25 kN。', pit: ['拉、压许用应力不同时，两个条件都算，取小值。']
});

/* ---------- 例 4-4-14 选择工字钢型号 ---------- */
reg({
  id: 'e44-14', nav: '例14', short: '选工字钢并校核切应力', no: '例 4-4-14',
  tag: '任务四 · 例 4-4-14 · 图 4-4-34', title: '简支梁按正应力选工字钢型号，再校核切应力',
  orig: '如图 4-4-34a 所示简支梁，采用工字钢制造。材料的许用正应力 [σ] = 140 MPa，许用切应力 [τ] = 80 MPa。试选择合适的工字钢型号。',
  given: '跨度 2 m，60 kN 作用于距 A 0.2 m 处；[σ] = 140 MPa，[τ] = 80 MPa', ask: '工字钢型号', kp: ['t44-11', 't44-10', 't44-5'],
  sum: ['选工字钢', '14 号工字钢（$τ_{max}$ = 80.6 MPa，超出 [τ] 不到 5%）'],
  variants: [{
    phn: ['读题', '求内力', '按正应力选型', '切应力校核', '结论'], ph: [0, 1, 2, 3, 3, 4],
    kst: { 1: ['t44-5'], 2: ['t44-11'], 3: ['t44-10'] },
    qz: { 3: ['12.6 号工字钢 $τ_{max}$ = 98.9 MPa，怎么办？', ['超过 [τ] 太多，选大一号再校核', '正应力已满足，可以用'], 0, '正应力和切应力强度条件都要满足。'] },
    svg() { return full({ L: 2, sup: [['pin', 0], ['roller', 2]], P: [[0.2, -60, '60 kN']], f: KN, rl: ['F_A', 'F_B'], dims: [[0, 0.2, '0.2 m'], [0.2, 2, '1.8 m']], pts: [['A', 0, -16, -10], ['B', 2, 16, -10], ['C', 0.2, 14, 22]] }, { rs: 1, sq: 1, sm: 1 }); },
    steps: [
      ['读题', '简支梁跨度 2 m，60 kN 集中力距 A 0.2 m。先按正应力选型号，再校核切应力。'],
      ['求内力', '$$F_A=#frac{60*1.8}{2}=54 #t{kN}，F_B=6 #t{kN}$$$$F_{Qmax}=54 #t{kN}，M_{max}=54*0.2=10.8 #t{kN·m}$$'],
      ['按正应力选型', '$$W_z≥#frac{M_{max}}{[σ]}=#frac{10.8*10^6}{140}=77.1*10^3 #t{mm}^3$$查表选 12.6 号：$W_z$ = 77.529×10³ mm³，h = 126 mm，t = 8.4 mm，d = 5 mm。'],
      ['校核切应力', '腹板面积 A = (h − 2t)d = (126 − 2×8.4)×5 = 546 mm²：$$τ_{max}=#frac{F_{Qmax}}{A}=#frac{54*10^3}{546}=98.9 #t{MPa}>[τ]$$不满足。'],
      ['改选 14 号', 'h = 140 mm，t = 9.1 mm，d = 5.5 mm，A = (140 − 2×9.1)×5.5 = 669.9 mm²：$$τ_{max}=#frac{54*10^3}{669.9}=80.6 #t{MPa}$$'],
      ['结论', '80.6 MPa 超过 [τ] 不到 5%，工程上认为安全。选 14 号工字钢。']
    ]
  }],
  write: [['解：$F_A$ = 54 kN，$F_B$ = 6 kN；$F_{Qmax}$ = 54 kN，$M_{max}$ = 10.8 kN·m。'], '$W_z≥#frac{10.8*10^6}{140}=77.1*10^3 #t{mm}^3$，选 12.6 号', '$τ_{max}=#frac{54*10^3}{(126-2*8.4)*5}=98.9 #t{MPa}>[τ]$', ['改选 14 号：'], '$τ_{max}=#frac{54*10^3}{(140-2*9.1)*5.5}=80.6 #t{MPa}$', ['超过 [τ] 不到 5%，选 14 号工字钢。']],
  rd: ['最大剪力在 A 右侧，最大弯矩在集中力处。', '型钢表 $W_x$ 的单位是 cm³。', '工字形截面切应力主要由腹板承担。', '', '', '工程上允许超出许用应力 5% 以内。'],
  ans: '选 14 号工字钢。', pit: ['短跨梁、靠近支座的大集中力，切应力可能起控制作用。']
});

/* ---------- 例 4-4-15 积分法：悬臂梁 ---------- */
reg({
  id: 'e44-15', nav: '例15', short: '积分法悬臂梁', no: '例 4-4-15',
  tag: '任务四 · 例 4-4-15 · 图 4-4-40', title: '悬臂梁自由端受集中力，用积分法求自由端挠度和转角',
  orig: '图 4-4-40 所示悬臂梁，自由端受集中力 F 作用，若梁的抗弯刚度 EI 为常量，试求自由端 B 处的挠度和转角。',
  given: '悬臂梁长 l，A 端固定，自由端 B 受向上的力 F；EI 为常量', ask: '$y_B$、$θ_B$', kp: ['t44-12'],
  sum: ['悬臂梁自由端', '$θ_B=#frac{Fl^2}{2EI}$（逆时针），$y_B=#frac{Fl^3}{3EI}$（向上）'],
  variants: [{
    phn: PV, ph: [0, 1, 2, 3, 4],
    kst: { 2: ['t44-12'] },
    qz: { 3: ['固定端 A 的边界条件是什么？', ['x = 0 时 θ = 0，y = 0', 'x = 0 时 y = 0，M = 0'], 0, '固定端既不能移动也不能转动。'] },
    svg() {
      const A = [70, 170], L = 300, amp = 90, yv = t => A[1] - amp * t * t * (3 - t) / 2;
      let s = D.wall(A[0], A[1] - 40, A[1] + 40, 1) + D.rod([A, [A[0] + L, A[1]]], { style: 'opacity:.25' }) + curve(t => [A[0] + L * t, yv(t)], 0, 1, 40, 'ln') + yAxis(A[0], A[1] + 20, A[1] - 120) + D.arrow(A[0], A[1], A[0] + L + 40, A[1], { c: 'ax', h: 8, w: 3.5, l: 'x', lp: [A[0] + L + 50, A[1] + 5] });
      s += D.ai(A[0] + L, A[1] + 5, 46, 90, { g: 0, l: 'F', lp: [A[0] + L + 8, A[1] + 46], la: 'start' }) + D.txt(A[0] - 14, A[1] + 20, 'A') + D.txt(A[0] + L - 14, A[1] + 20, 'B') + D.dim(A[0], A[1] + 66, A[0] + L, A[1] + 66, 'l', { off: 13 });
      const tip = [A[0] + L, yv(1)], ang = Math.atan(amp * 1.5 / L) / RAD;
      s += D.g(D.dim(A[0] + L + 30, A[1], A[0] + L + 30, tip[1], 'y_B', { off: -16 }) + D.ln(...tip, ...pol(...tip, 70, 180 + ang), 'dsh r') + D.ln(...tip, tip[0] - 70, tip[1], 'dsh') + D.arc(...tip, 52, 180, 180 + ang, 'θ_B', { lo: 16, c: 'r' }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '悬臂梁 A 端固定，自由端 B 受向上的集中力 F。坐标原点在 A，x 向右，y 向上。'],
      ['列弯矩方程', '取 x 截面右段：$$M(x)=F(l-x)$$'],
      ['积分两次', '$$EIy″=F(l-x)$$$$EIy′=Flx-#frac{Fx^2}{2}+C$$$$EIy=#frac{Flx^2}{2}-#frac{Fx^3}{6}+Cx+D$$'],
      ['定积分常数', '固定端 A：x = 0 时 $θ_A=0$，$y_A=0$，得 C = 0，D = 0。$$θ=#frac{Fx}{2EI}(2l-x)，y=#frac{Fx^2}{6EI}(3l-x)$$'],
      ['自由端', '代入 x = l：$$θ_B=#frac{Fl^2}{2EI}，y_B=#frac{Fl^3}{3EI}$$都为正：转角逆时针，挠度向上，都是全梁最大值。']
    ]
  }],
  write: ['$M(x)=F(l-x)，EIy″=F(l-x)$', '$EIy′=Flx-#frac{Fx^2}{2}+C，EIy=#frac{Flx^2}{2}-#frac{Fx^3}{6}+Cx+D$', ['x = 0 时 θ = 0、y = 0，得 C = D = 0。'], '$θ_B=#frac{Fl^2}{2EI}，y_B=#frac{Fl^3}{3EI}$'],
  rd: ['右段只有向上的 F，“右上”产生正弯矩。', '每积分一次多一个常数。', '固定端两个边界条件正好定两个常数。', '正号表示逆时针、向上。'],
  ans: '$θ_B=#frac{Fl^2}{2EI}$（逆时针），$y_B=#frac{Fl^3}{3EI}$（向上）。', pit: ['F 向下时结果都变号。']
});

/* ---------- 例 4-4-16 积分法：均布载荷简支梁 ---------- */
reg({
  id: 'e44-16', nav: '例16', short: '积分法简支梁', no: '例 4-4-16',
  tag: '任务四 · 例 4-4-16 · 图 4-4-41', title: '均布载荷简支梁，用积分法求最大挠度和最大转角',
  orig: '桥式起重机的大梁可简化简支梁，如图 4-4-41 所示，试讨论在自重载荷 q 作用下，简支梁的弯曲变形。',
  given: '简支梁跨度 l，均布载荷 q（向下），EI 为常量', ask: '$y_{max}$、$θ_{max}$', kp: ['t44-12'],
  sum: ['均布载荷简支梁变形', '$y_C=-#frac{5ql^4}{384EI}$；$θ_A=-#frac{ql^3}{24EI}$，$θ_B=#frac{ql^3}{24EI}$'],
  variants: [{
    phn: PV, ph: [0, 1, 2, 3, 4],
    kst: { 2: ['t44-12'] },
    svg() {
      const X = x => 70 + x * 300, y0 = 130, amp = 60, yv = x => y0 + amp * 16 / 5 * (x - 2 * x ** 3 + x ** 4);
      let s = D.fixed(X(0), y0) + D.roller(X(1), y0) + D.q(X(0), X(1), y0 - 5, { h: 30 }) + D.rod([[X(0), y0], [X(1), y0]], { style: 'opacity:.25' }) + curve(x => [X(x), yv(x)], 0, 1, 40, 'ln') + D.pin(X(0), y0) + D.pin(X(1), y0);
      s += D.txt(X(0) - 16, y0 - 8, 'A') + D.txt(X(1) + 16, y0 - 8, 'B') + D.dim(X(0), y0 + 86, X(1), y0 + 86, 'l', { off: 13 });
      s += D.g(D.dim(X(0.5), y0, X(0.5), yv(0.5), 'y_C', { off: -16 }) + D.ln(X(0), y0, ...pol(X(0), y0, 80, -Math.atan(amp * 16 / 5 / 300) / RAD), 'dsh r') + D.arc(X(0), y0, 60, -Math.atan(amp * 16 / 5 / 300) / RAD, 0, 'θ_A', { lo: 14, c: 'r' }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '简支梁跨度 l，全梁受向下均布载荷 q。对称：$F_A=F_B=#frac{ql}{2}$。'],
      ['列弯矩方程', '$$M(x)=#frac{ql}{2}x-#frac{q}{2}x^2$$'],
      ['积分两次', '$$EIy′=#frac{ql}{4}x^2-#frac{q}{6}x^3+C$$$$EIy=#frac{ql}{12}x^3-#frac{q}{24}x^4+Cx+D$$'],
      ['定积分常数', '两端铰支座挠度为零：x = 0，y = 0 得 D = 0；x = l，y = 0 得 $$C=-#frac{ql^3}{24}$$'],
      ['最大挠度和转角', '跨中切线水平，挠度最大：$$y_C=-#frac{5ql^4}{384EI}$$两端转角绝对值最大：$$θ_A=-#frac{ql^3}{24EI}，θ_B=#frac{ql^3}{24EI}$$']
    ]
  }],
  write: ['$EIy″=#frac{ql}{2}x-#frac{q}{2}x^2$', '$EIy′=#frac{ql}{4}x^2-#frac{q}{6}x^3+C，EIy=#frac{ql}{12}x^3-#frac{q}{24}x^4+Cx+D$', ['由 $y_A=0$、$y_B=0$ 得 D = 0，$C=-#frac{ql^3}{24}$。'], '$y_C=y|_{x=l/2}=-#frac{5ql^4}{384EI}，θ_A=-#frac{ql^3}{24EI}，θ_B=#frac{ql^3}{24EI}$'],
  rd: ['', '', '铰支座只有挠度条件。', '负号：挠度向下；$θ_A$ 顺时针。'],
  ans: '$y_{max}=|y_C|=#frac{5ql^4}{384EI}$；$θ_{max}=#frac{ql^3}{24EI}$（两端）。', pit: ['对称载荷、对称结构，跨中转角为零。']
});

/* ---------- 例 4-4-17 叠加法 ---------- */
reg({
  id: 'e44-17', nav: '例17', short: '叠加法求挠度转角', no: '例 4-4-17',
  tag: '任务四 · 例 4-4-17 · 图 4-4-42', title: '简支梁受均布载荷和跨中向上集中力，叠加法求挠度和转角',
  orig: '抗弯刚度为 EI 的简支梁如图 4-4-42 所示，全梁受向下的分布载荷 q，中点受向上的集中力 F，试求梁中点的挠度和铰支座处的转角 $θ_A$、$θ_B$。',
  given: '跨度 l，向下均布载荷 q，跨中向上集中力 F，EI 为常量', ask: '$y_C$、$θ_A$、$θ_B$', kp: ['t44-13'],
  sum: ['叠加法', '$y_C=#frac{Fl^3}{48EI}-#frac{5ql^4}{384EI}$，$θ_A=-θ_B=#frac{Fl^2}{16EI}-#frac{ql^3}{24EI}$'],
  variants: [{
    phn: ['读题', '分解载荷', '查表', '叠加'], ph: [0, 1, 2, 2, 3],
    kst: { 1: ['t44-13'] },
    svg() {
      const row = (y0, q, F, s) => { const X = x => 70 + x * 260; let r = D.fixed(X(0), y0) + D.roller(X(1), y0) + D.rod([[X(0), y0], [X(1), y0]]) + D.pin(X(0), y0) + D.pin(X(1), y0); if (q) r += D.q(X(0), X(1), y0 - 5, { h: 26 }); if (F) r += D.ai(X(0.5), y0 + 5, 40, 90, { g: 0, l: 'F', lp: [X(0.5) + 8, y0 + 44], la: 'start' }); return D.g(r, s); };
      let s = row(80, 1, 1, {}) + D.txt(70 - 16, 72, 'A') + D.txt(330 + 16, 72, 'B') + D.txt(192, 102, 'C', 'pt', { a: 'end' }) + D.dim(70, 160, 330, 160, 'l', { off: 13 });
      s += row(250, 1, 0, { s: 1 }) + D.note(360, 320, '+', { s: 1 }) + row(380, 0, 1, { s: 1 });
      return s;
    },
    steps: [
      ['读题', '简支梁 AB，全梁向下均布载荷 q，跨中 C 处向上集中力 F。'],
      ['分解载荷', '把载荷拆成 q 单独作用和 F 单独作用两种情况，每种都能在表 4-4-5 中查到。'],
      ['F 单独作用', '表中 F 向下，这里向上，结果变号：$$y_{CF}=#frac{Fl^3}{48EI}，θ_{AF}=#frac{Fl^2}{16EI}，θ_{BF}=-#frac{Fl^2}{16EI}$$'],
      ['q 单独作用', '$$y_{Cq}=-#frac{5ql^4}{384EI}，θ_{Aq}=-#frac{ql^3}{24EI}，θ_{Bq}=#frac{ql^3}{24EI}$$'],
      ['叠加', '$$y_C=#frac{Fl^3}{48EI}-#frac{5ql^4}{384EI}$$$$θ_A=#frac{Fl^2}{16EI}-#frac{ql^3}{24EI}，θ_B=-#frac{Fl^2}{16EI}+#frac{ql^3}{24EI}$$']
    ]
  }],
  write: ['$y_{CF}=#frac{Fl^3}{48EI}，y_{Cq}=-#frac{5ql^4}{384EI}$', '$y_C=#frac{Fl^3}{48EI}-#frac{5ql^4}{384EI}$', '$θ_A=#frac{Fl^2}{16EI}-#frac{ql^3}{24EI}，θ_B=-#frac{Fl^2}{16EI}+#frac{ql^3}{24EI}$'],
  rd: ['F 向上，查表结果变号。', '按代数值相加。', '对称载荷，$θ_B=-θ_A$。'],
  ans: '$y_C=#frac{Fl^3}{48EI}-#frac{5ql^4}{384EI}$；$θ_A=#frac{Fl^2}{16EI}-#frac{ql^3}{24EI}$，$θ_B=-#frac{Fl^2}{16EI}+#frac{ql^3}{24EI}$。', pit: ['载荷方向与表中相反时，挠度和转角都要变号。']
});

/* ---------- 例 4-4-18 超静定梁 ---------- */
reg({
  id: 'e44-18', nav: '例18', short: '三支点超静定梁', no: '例 4-4-18',
  tag: '任务四 · 例 4-4-18 · 图 4-4-44', title: '三支点超静定梁，变形比较法求约束力并作弯矩图',
  orig: '求作图 4-4-44a 所示超静定梁的弯矩图，并求出最大弯矩值（EI 为常数）。',
  given: 'A 为固定铰链支座，B、C 为滚动支座；AB = l，BC = l，F 作用于 BC 中点 D', ask: '弯矩图，$M_{max}$', kp: ['t44-14', 't44-13'],
  sum: ['三支点超静定梁', '$F_B=#frac{11}{16}F$，$F_C=#frac{13}{32}F$，$F_A=#frac{3}{32}F$（向下）；$M_{max}=#frac{13}{64}Fl≈0.203Fl$'],
  variants: [{
    phn: ['读题', '静定基', '补充方程', '平衡方程', '弯矩图'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t44-14'], 2: ['t44-13'] },
    qz: { 1: ['去掉支座 B 后，B 点的变形条件是什么？', ['$y_B=0$', '$θ_B=0$'], 0, '原梁 B 处有支座，挠度为零。'] },
    svg() {
      const B = { L: 2, sup: [['pin', 0], ['roller', 1], ['roller', 2]], P: [[1.5, -1, 'F']], R: [[0, -3 / 32], [1, 11 / 16], [2, 13 / 32]], RC: [], f: [sy('F'), sy('Fl')], rl: ['F_A', 'F_B', 'F_C'], dims: [[0, 1, 'l'], [1, 1.5, 'l/2'], [1.5, 2, 'l/2']], pts: [['A', 0, -16, -10], ['B', 1, 14, -12], ['C', 2, 16, -10], ['D', 1.5, -12, 22]] };
      return full(B, { rs: 3, noQ: 1, sm: 4 });
    },
    steps: [
      ['读题', '三个支座，约束力 $F_A$、$F_B$、$F_C$ 共 3 个铅直未知力，平衡方程只有 2 个，一次超静定。'],
      ['静定基', '去掉支座 B，代之以约束力 $F_B$，得跨度 2l 的简支梁，受 F 和 $F_B$。变形条件：$$y_B=y_{BF}+y_{BF_B}=0$$'],
      ['补充方程', '查表 4-4-5，F 距 A 为 1.5l，在 x = l 处：$$y_{BF}=-#frac{F(0.5l)l}{6EI(2l)}[(2l)^2-(0.5l)^2-l^2]=-#frac{11Fl^3}{96EI}$$$$y_{BF_B}=#frac{F_B(2l)^3}{48EI}=#frac{F_Bl^3}{6EI}$$代入变形条件：$F_B=#frac{11}{16}F$'],
      ['平衡方程', '$$ΣM_A=0：F_C·2l+F_Bl-F·#frac{3}{2}l=0 ⇒ F_C=#frac{13}{32}F$$$$ΣF_y=0 ⇒ F_A=F-F_B-F_C=-#frac{3}{32}F（向下）$$'],
      ['弯矩图', '$M_B=-#frac{3}{32}Fl≈-0.094Fl$，$M_D=F_C·#frac{l}{2}=#frac{13}{64}Fl≈0.203Fl$。$$M_{max}=0.203Fl$$去掉中间支座后的静定梁 $M_{max}=0.375Fl$，增加支座大大降低了最大弯矩。']
    ]
  }],
  write: [['解：去掉支座 B，变形条件 $y_B=y_{BF}+y_{BF_B}=0$。'], '$-#frac{11Fl^3}{96EI}+#frac{F_Bl^3}{6EI}=0，F_B=#frac{11}{16}F$', '$ΣM_A=0：F_C·2l+F_Bl-#frac{3}{2}Fl=0，F_C=#frac{13}{32}F$', '$ΣF_y=0：F_A=-#frac{3}{32}F（向下）$', '$M_B=-#frac{3}{32}Fl，M_D=#frac{13}{64}Fl=0.203Fl=M_{max}$'],
  rd: ['静定基选法不唯一，也可去掉支座 C。', '查表公式中 a = 1.5l，b = 0.5l，跨度 2l。', '', '负号表示 $F_A$ 实际向下。', 'D 截面取右段：只有 $F_C$，力臂 l/2。'],
  ans: '$F_B=#frac{11}{16}F$，$F_C=#frac{13}{32}F$，$F_A=#frac{3}{32}F$（向下）；$M_{max}=#frac{13}{64}Fl≈0.203Fl$（D 截面）。', pit: ['补充方程中两项挠度的正负号要按实际方向确定。']
});

/* ================= 作业（思考与练习） ================= */
const PT = ['读题', '分析', '结论'];
const thk = (id, nav, short, no, tag, title, orig, kp, sum, v, write, ans, pit) => reg({ id, nav, short, no, tag, title, orig, given: '', ask: '回答', kp, sum, think: 1, variants: [v], write, ans, pit: pit || [] });

/* ---------- 第 1 题 ---------- */
thk('h44-1', '1', '平面弯曲的判断', '第 1 题', 'P307 · 第 1 题 · 图 4-4-52', '圆形、正方形、矩形截面悬臂梁，F 沿图示方向时是否发生平面弯曲',
  '什么情况下梁发生平面弯曲？如图 4-4-52 所示，悬臂梁受集中力 F 作用，F 与 y 轴的夹角如图所示。当截面为圆形、正方形、矩形时，梁是否发生平面弯曲？', ['t44-1'],
  ['三种截面是否平面弯曲', '圆形、正方形是；矩形不是'],
  { phn: PT, ph: [0, 1, 2], kst: { 0: ['t44-1'] },
    qz: { 1: ['矩形截面，F 沿对角线方向通过形心，是否平面弯曲？', ['不是', '是'], 0, '矩形的对角线不是截面的对称轴，F 不在纵向对称面内。'] },
    svg() {
      let s = '';
      [[90, 'c'], [250, 's'], [400, 'r']].forEach(([cx, t]) => {
        const cy = 120, a = t === 'r' ? Math.atan2(70, 30) / RAD : 45;
        if (t === 'c') s += `<circle cx="${cx}" cy="${cy}" r="55" class="body"/>`;
        if (t === 's') s += `<rect x="${cx - 55}" y="${cy - 55}" width="110" height="110" class="body"/>`;
        if (t === 'r') s += `<rect x="${cx - 30}" y="${cy - 70}" width="60" height="140" class="body"/>`;
        s += zAxis(cx - 70, cx + 72, cy, 'x') + yAxis(cx, cy + 85, cy - 90) + D.ln(cx, cy, ...pol(cx, cy, 70, a + 180), 'dsh');
        s += D.ai(cx, cy, 100, a + 180, { g: 0, l: 'F', lp: pol(cx, cy, 112, a).map((v, k) => v + (k ? 4 : 10)) }) + D.arc(cx, cy, 34, a, 90, 'β', { lo: 12 });
      });
      s += D.note(90, 230, '圆形') + D.note(250, 230, '正方形') + D.note(400, 230, '矩形');
      return s;
    },
    steps: [['平面弯曲的条件', '外力（包括力偶）都作用在梁的纵向对称面内，即载荷作用线沿截面的对称轴，梁发生平面弯曲。'], ['逐个判断', '圆形：任一直径都是对称轴，F 过圆心，是平面弯曲。<br>正方形：F 沿对角线，对角线是正方形的对称轴，是平面弯曲。<br>矩形：对角线不是对称轴，不是平面弯曲（斜弯曲）。'], ['结论', '圆形、正方形截面发生平面弯曲；矩形截面不发生平面弯曲。']] },
  [['答：外力都作用在梁的纵向对称面内时发生平面弯曲。圆形、正方形截面：F 沿截面对称轴，是平面弯曲；矩形截面：F 沿对角线，不是对称轴，不是平面弯曲。']],
  '圆形、正方形截面是平面弯曲；矩形截面不是。', ['正方形的对角线也是对称轴。']);

/* ---------- 第 2 题 ---------- */
thk('h44-2', '2', '集中力、力偶处的图形', '第 2 题', 'P307 · 第 2 题', '集中力、集中力偶作用处，剪力图和弯矩图各有什么特点',
  '在集中力作用处，梁的剪力图和弯矩图各有什么特点？在集中力偶作用处，梁的剪力图和弯矩图各有什么特点？', ['t44-6'],
  ['集中力、力偶处的特点', '集中力：剪力突变、弯矩转折；集中力偶：剪力不变、弯矩突变'],
  { phn: PT, ph: [0, 1, 2], kst: { 1: ['t44-6'] },
    qz: { 0: ['集中力偶作用处，剪力图怎样？', ['不变', '突变'], 0, '力偶在任一轴上的投影为零，不改变剪力。'] },
    svg() { return full({ L: 6, sup: [['pin', 0], ['roller', 6]], P: [[2, -12, 'F']], C: [[4, 12, 'M']], f: KN, pts: [['A', 0, -14, -10], ['B', 6, 14, -10]], s: 60 }, { rs: -1, h: 36 }); },
    steps: [['读图', '图中简支梁 x = 2 m 处受集中力 F = 12 kN，x = 4 m 处受逆时针集中力偶 M = 12 kN·m。'], ['集中力处', '剪力图突变，突变值等于集中力；弯矩图连续，但斜率突变，出现尖角（转折）。'], ['集中力偶处', '剪力图不受影响；弯矩图突变，突变值等于集中力偶矩。']] },
  [['答：集中力作用处，剪力图突变，突变值等于集中力，弯矩图转折。集中力偶作用处，剪力图不变，弯矩图突变，突变值等于力偶矩。']],
  '集中力处：剪力突变、弯矩转折；集中力偶处：剪力不变、弯矩突变。');

/* ---------- 第 3 题 ---------- */
thk('h44-3', '3', '扁担与跳水踏板', '第 3 题', 'P307 · 第 3 题', '扁担常在中间折断，跳水踏板易在固定端处折断，为什么',
  '扁担常在中间折断，跳水踏板易在固定端处折断，为什么？', ['t44-5', 't44-11'],
  ['扁担、跳水板折断位置', '折断处是弯矩最大的截面'],
  { phn: PT, ph: [0, 1, 2], kst: { 1: ['t44-11'] },
    qz: { 1: ['等截面梁的危险截面在哪里？', ['弯矩最大的截面', '剪力最大的截面'], 0, '$σ_{max}=#frac{M_{max}}{W_z}$，等截面梁 $W_z$ 不变。'] },
    svg() {
      const b1 = { L: 2, sup: [['pin', 1]], R: [[1, 2]], RC: [], P: [[0, -1, 'F'], [2, -1, 'F']], f: [sy('F'), sy('Fl')], x0: 60, s: 110, y: 60, pts: [['肩', 1, 18, 34]] };
      const b2 = { L: 1, sup: [['fixL', 0]], P: [[1, -1, 'F']], f: [sy('F'), sy('Fl')], x0: 340, s: 200, y: 60, pts: [['A', 0, 12, -12]] };
      return full(b1, { rs: -1, noQ: 1, h: 40 }) + full(b2, { rs: -1, noQ: 1, h: 40 }) + D.note(170, 272, '扁担') + D.note(440, 272, '跳水踏板');
    },
    steps: [['读题', '扁担：肩在中间相当于支座，两端挂重物，是两端外伸的梁。跳水踏板：一端固定、一端自由，是悬臂梁，人站在自由端。'], ['弯矩图', '扁担：两端为零，向中间线性增大，肩部 $M_{max}=Fl$。踏板：自由端为零，固定端 $M_{max}=Fl$。'], ['结论', '等截面梁 $σ_{max}=#frac{M}{W_z}$ 发生在弯矩最大的截面，所以扁担在中间、踏板在固定端处最先折断。']] },
  [['答：扁担可看作中点支承、两端受力的梁，最大弯矩在中间；跳水踏板是悬臂梁，最大弯矩在固定端。等截面梁最大正应力在弯矩最大的截面，所以在这两处折断。']],
  '折断处都是弯矩最大的截面。');

/* ---------- 第 4、5、6 题 ---------- */
thk('h44-4', '4', '钢梁与铝梁', '第 4 题', 'P307 · 第 4 题', '钢梁和铝梁尺寸、约束、截面、受力都相同，内力、应力和挠度是否相同',
  '钢梁和铝梁的尺寸、约束、截面、受力均相同，其内力、最大弯矩、最大正应力及梁的最大挠度是否相同？', ['t44-8', 't44-12'],
  ['钢梁与铝梁', '内力、最大弯矩、最大正应力相同；最大挠度不同'],
  { phn: PT, ph: [0, 1, 2], kst: { 1: ['t44-8'], 2: ['t44-12'] },
    qz: { 2: ['两梁的最大挠度是否相同？', ['不同，铝梁大', '相同'], 0, '挠度与抗弯刚度 EI 成反比，铝的 E 约为钢的 1/3。'] },
    steps: [['内力', '静定梁的剪力、弯矩由平衡方程求出，只与载荷、约束和尺寸有关，与材料无关。两梁内力和最大弯矩相同。'], ['最大正应力', '$σ_{max}=#frac{M_{max}}{W_z}$，M 和 $W_z$ 都相同，最大正应力相同。'], ['最大挠度', '由 $EIy″=M(x)$，挠度与 E 成反比。铝的弹性模量约 70 GPa，钢约 200 GPa，铝梁挠度约为钢梁的 3 倍。']] },
  [['答：内力、最大弯矩、最大正应力都相同，它们与材料无关；最大挠度不同，挠度与 E 成反比，铝梁的最大挠度大。']],
  '内力、最大弯矩、最大正应力相同；最大挠度不同，铝梁大。');
thk('h44-5', '5', '弯矩突变处的变形', '第 5 题', 'P307 · 第 5 题', '弯矩突变处转角、挠度是否突变；弯矩最大处转角、挠度是否最大',
  '在弯矩突变处，梁的转角、挠度有突变吗？在弯矩最大处，梁的转角、挠度一定最大吗？', ['t44-12'],
  ['弯矩突变处与最大处', '转角、挠度不突变；弯矩最大处转角、挠度不一定最大'],
  { phn: PT, ph: [0, 1, 2], kst: { 1: ['t44-12'] },
    qz: { 1: ['弯矩突变处，挠曲线会断开或出现尖角吗？', ['不会，挠度和转角都连续', '会'], 0, '梁的挠曲线是光滑连续曲线。'] },
    svg() {
      const X = x => 60 + x * 340;
      let s = D.wall(60, 50, 130, 1) + D.ln(60, 90, 420, 90, 'dsh') + curve(x => [X(x), 90 + 60 * x * x * (3 - x) / 2], 0, 1, 40, 'ln') + D.ai(X(1), 152, 40, 270, { g: 0, l: 'F', lp: [X(1) + 8, 120], la: 'start' }) + D.note(70, 150, '固定端：M 最大，y = 0，θ = 0', { a: 'start' });
      return s;
    },
    steps: [['突变处', '弯矩突变只使挠曲线的曲率突变。挠曲线是光滑连续的曲线，转角和挠度都连续，没有突变。'], ['弯矩最大处', '不一定。悬臂梁固定端弯矩最大，挠度、转角都为零；均布载荷简支梁跨中弯矩、挠度最大，但转角为零。'], ['结论', '弯矩决定曲率，挠度和转角还与边界条件有关，要由积分确定。']] },
  [['答：弯矩突变处转角、挠度没有突变，挠曲线光滑连续。弯矩最大处转角、挠度不一定最大，例如悬臂梁固定端弯矩最大，而挠度、转角都为零。']],
  '没有突变；不一定最大。');
thk('h44-6', '6', 'EI 与 W 的区别', '第 6 题', 'P307 · 第 6 题', '抗弯刚度 EI 的物理意义，它与抗弯截面系数 W 的区别',
  '梁的抗弯刚度 $EI_z$ 具有什么物理意义？它与抗弯截面系数 $W_z$ 有什么区别？', ['t44-8', 't44-12'],
  ['EI 与 W', 'EI 反映抵抗弯曲变形的能力；$W_z$ 只与截面几何有关，反映抵抗弯曲破坏的能力'],
  { phn: PT, ph: [0, 1, 2], kst: { 0: ['t44-8'] },
    qz: { 1: ['$W_z$ 与材料有关吗？', ['无关', '有关'], 0, '$W_z=#frac{I_z}{y_{max}}$，只由截面形状和尺寸决定。'] },
    steps: [['抗弯刚度', '$#frac{1}{ρ}=#frac{M}{EI_z}$：弯矩一定时，$EI_z$ 越大，曲率越小，梁越不易弯曲。$EI_z$ 表示梁抵抗弯曲变形的能力，与材料（E）和截面（$I_z$）都有关，单位 N·m²。'], ['抗弯截面系数', '$W_z=#frac{I_z}{y_{max}}$，只与截面形状和尺寸有关，单位 m³。$σ_{max}=#frac{M}{W_z}$，$W_z$ 越大，最大正应力越小，反映截面的抗弯强度。'], ['区别', '$EI_z$ 用于刚度（变形）计算，$W_z$ 用于强度计算。']] },
  [['答：$EI_z$ 表示梁抵抗弯曲变形的能力，越大曲率越小，与材料和截面都有关。$W_z=#frac{I_z}{y_{max}}$ 只与截面几何有关，用于强度计算；$EI_z$ 用于变形计算。']],
  '$EI_z$ 反映抗弯曲变形能力（刚度），$W_z$ 反映截面抗弯强度。');

/* ---------- 第 7 题 ---------- */
reg({
  id: 'h44-7', nav: '7', short: '矩形梁四点正应力', no: '第 7 题', tag: 'P307 · 第 7 题 · 图 4-4-53', title: '矩形截面简支梁，写出 A、B、C、D 各点正应力公式',
  orig: '矩形截面梁如图 4-4-53 所示，试写出 A、B、C、D 各点正应力的计算公式。试问哪些点有最大正应力？',
  given: '简支梁跨度 l，F 作用于距左端 l/4 处；截面 b × h。A、B 在 x = l/4 截面，A 在中性轴上、B 在下边缘；C 在跨中、中性轴上方 h/4；D 在 x = 3l/4、中性轴下方 h/4', ask: '各点正应力，最大正应力所在点',
  kp: ['t44-8', 't44-5'],
  sum: ['四点正应力', '$σ_A=0$，$σ_B=#frac{9Fl}{8bh^2}$（拉），$σ_C=-#frac{3Fl}{8bh^2}$（压），$σ_D=#frac{3Fl}{16bh^2}$（拉）；B 点最大'],
  variants: [{
    phn: ['读题', '求弯矩', '算应力', '比较'], ph: [0, 1, 2, 3],
    kst: { 1: ['t44-5'], 2: ['t44-8'] },
    qz: { 3: ['哪一点正应力最大？', ['B', 'C', 'D'], 0, 'B 在最大弯矩截面的下边缘。'] },
    svg() {
      const X = x => 60 + x * 400, top = 60, h = 120, mid = top + h / 2;
      let s = `<rect x="${X(0)}" y="${top}" width="400" height="${h}" class="body"/>` + D.ln(X(0) - 10, mid, X(1) + 20, mid, 'dd') + D.fixed(X(0), top + h, 0) + D.roller(X(1), top + h, 0) + D.ai(X(0.25), top, 44, 270, { g: 0, l: 'F', lp: [X(0.25) + 8, top - 30], la: 'start' });
      [[0.25, 0, 'A', -14, -6], [0.25, 0.5, 'B', -14, -6], [0.5, -0.25, 'C', -14, -6], [0.75, 0.25, 'D', -14, -6]].forEach(([x, yy, n, dx, dy]) => { s += `<circle cx="${X(x)}" cy="${mid + yy * h}" r="4.5" class="kdot"/>` + D.txt(X(x) + dx, mid + yy * h + dy, n); });
      [0, 0.25, 0.5, 0.75].forEach(x => { s += D.dim(X(x), top + h + 56, X(x + 0.25), top + h + 56, 'l/4', { off: 13 }); });
      s += D.dim(X(0) - 30, top, X(0) - 30, top + h, 'h', { off: 14 }) + D.txt(X(1) + 30, mid + 5, 'z', 'pt');
      return s;
    },
    steps: [
      ['读题', '简支梁跨度 l，F 距左支座 l/4。A、B 在 x = l/4 截面，C 在跨中，D 在 x = 3l/4。$I_z=#frac{bh^3}{12}$。'],
      ['求弯矩', '$F_{左}=#frac{3}{4}F$，$F_{右}=#frac{F}{4}$，全梁正弯矩：$$M_{l/4}=#frac{3Fl}{16}，M_{l/2}=#frac{Fl}{8}，M_{3l/4}=#frac{Fl}{16}$$'],
      ['各点正应力', '$$σ_A=0，σ_B=#frac{3Fl/16·h/2}{bh^3/12}=#frac{9Fl}{8bh^2}$$$$σ_C=-#frac{Fl/8·h/4}{bh^3/12}=-#frac{3Fl}{8bh^2}，σ_D=#frac{Fl/16·h/4}{bh^3/12}=#frac{3Fl}{16bh^2}$$正弯矩下侧受拉：B、D 拉，C 压。'],
      ['比较', 'B 点在最大弯矩截面的下边缘，正应力最大。']
    ]
  }],
  write: ['$I_z=#frac{bh^3}{12}，M_{l/4}=#frac{3Fl}{16}，M_{l/2}=#frac{Fl}{8}，M_{3l/4}=#frac{Fl}{16}$', '$σ_A=0，σ_B=#frac{9Fl}{8bh^2}（拉）$', '$σ_C=-#frac{3Fl}{8bh^2}（压），σ_D=#frac{3Fl}{16bh^2}（拉）$', ['B 点正应力最大。']],
  rd: ['A 在中性轴上。', 'B 距中性轴 h/2。', 'C 在中性轴上方 h/4，正弯矩时受压。', ''],
  ans: '$σ_A=0$，$σ_B=#frac{9Fl}{8bh^2}$，$σ_C=-#frac{3Fl}{8bh^2}$，$σ_D=#frac{3Fl}{16bh^2}$；B 点正应力最大。', pit: ['y 是点到中性轴的距离，不是到梁底的距离。']
});

/* ---------- 第 8 题 ---------- */
thk('h44-8', '8', '强度校核截面', '第 8 题', 'P307 · 第 8 题 · 图 4-4-54', '工字钢简支梁应在哪些截面做正应力和切应力强度校核',
  '工字钢形截面梁如图 4-4-54 所示，应分别在哪些截面上做正应力和切应力强度校核？', ['t44-11', 't44-10'],
  ['校核截面', '正应力：跨中截面 C；切应力：支座 A、B 内侧截面'],
  { phn: PT, ph: [0, 1, 2], kst: { 1: ['t44-11'], 2: ['t44-10'] },
    qz: { 1: ['正应力强度校核在哪个截面？', ['跨中 C 截面', '支座截面'], 0, '载荷对称，跨中剪力为零，弯矩最大。'] },
    svg() { return full({ L: 4, sup: [['pin', 0], ['roller', 4]], P: [[1, -2, 'F'], [3, -2, 'F']], Q: [[0, 4, -1, 'q']], pts: [['A', 0, -14, -10], ['B', 4, 14, -10], ['C', 2, 0, 22]], dims: [[0, 1, 'l/4'], [1, 2, 'l/4'], [2, 3, 'l/4'], [3, 4, 'l/4']], s: 100 }, { rs: -1, h: 36, oq: { skip: () => true }, om: { skip: () => true } }); },
    steps: [['读图', '简支梁受均布载荷 q 和两个对称的集中力 F，结构和载荷都对称。'], ['正应力', '跨中 C 截面剪力为零，弯矩最大，在 C 截面上、下边缘校核正应力。'], ['切应力', '支座 A、B 内侧截面剪力绝对值最大，在这两个截面的中性轴处校核切应力。']] },
  [['答：正应力强度校核在跨中截面 C（弯矩最大）；切应力强度校核在支座 A 右侧和 B 左侧截面（剪力最大）。']],
  '正应力：跨中 C 截面；切应力：A、B 支座内侧截面。');

/* ---------- 第 9 题：指定截面内力 ---------- */
const v9 = (label, Bf, cut, st, wr, ans) => ({ label, phn: ['读题', '求约束力', '算内力', '检查'], ph: [0, 1, 2, 2, 3].slice(0, st.length), kst: { 1: ['t44-4'] }, svg: () => full(Bf(), { rs: 1, sq: st.length - 1, sm: st.length - 1, h: 34, cut }), steps: st, write: wr, ans });
reg({
  id: 'h44-9', nav: '9', short: '指定截面剪力弯矩', no: '第 9 题', tag: 'P307 · 第 9 题 · 图 4-4-55', title: '求各梁指定截面上的剪力和弯矩',
  orig: '试求图 4-4-55 所示各梁指定截面上的剪力和弯矩。设 q、F、a 均已知。', given: 'q、F、a', ask: '各指定截面的 $F_Q$、M',
  kp: ['t44-3', 't44-4'],
  sum: ['指定截面内力', 'a）$F_{Q3}=-qa$，$M_3=#frac{qa^2}{2}$ 等；b）$M_1=Fa$；c）$M_2=-qa^2$，$M_3=qa^2$；d）$F_{Q2}=-#frac{3}{2}qa$，$M_2=-2qa^2$'],
  variants: [
    v9('a', () => ({ L: 2, sup: [['fixR', 2]], C: [[1, -1, 'qa²']], Q: [[0, 1, -1]], ml: 'M_A', rl: ['F_A'], dims: [[0, 1, 'a'], [1, 2, 'a']], pts: [['B', 0, -14, 6], ['C', 1, 14, 58], ['A', 2, -14, -58]] }), [[0.03, '1', 4], [1, '2', -7], [1, '3', 7]],
      [['读题', '悬臂梁 B 端自由、A 端固定。BC 段受向下均布载荷 q，C 处顺时针力偶 $qa^2$。截面 1 在 B 右邻，截面 2、3 为 C 的左、右邻截面。'],
       ['取左段', '截面都取左段（自由端一侧），不必求约束力。截面 1 左段无外力：$F_{Q1}=0，M_1=0$。'],
       ['截面 2', '$$F_{Q2}=-qa，M_2=-qa·#frac{a}{2}=-#frac{qa^2}{2}$$'],
       ['截面 3', '比截面 2 多了顺时针力偶，左顺为正，剪力不变：$$F_{Q3}=-qa，M_3=-#frac{qa^2}{2}+qa^2=#frac{qa^2}{2}$$']],
      ['$F_{Q1}=0，M_1=0$', '$F_{Q2}=-qa，M_2=-#frac{qa^2}{2}$', '$F_{Q3}=-qa，M_3=-#frac{qa^2}{2}+qa^2=#frac{qa^2}{2}$'],
      '$F_{Q1}=0$，$M_1=0$；$F_{Q2}=-qa$，$M_2=-#frac{qa^2}{2}$；$F_{Q3}=-qa$，$M_3=#frac{qa^2}{2}$。'),
    v9('b', () => ({ L: 3, sup: [['fixL', 0]], P: [[1, -1, 'F'], [2, 1, 'F', [356, 142]]], f: [sy('F'), sy('Fa')], rl: ['F_A'], dims: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a']], pts: [['A', 0, 12, -14], ['C', 1, 14, -12], ['D', 2.5, 0, -12], ['B', 3, 12, -12]] }), [[0.03, '1', 4], [1, '2', -7], [1, '3', 7], [2, '4', -7], [2, '5', 7]],
      [['读题', '悬臂梁 A 端固定。C 处 F 向下，距 A 2a 处 F 向上，B 端自由。'],
       ['取右段', '截面都取右段，不必求约束力。右下为正，右逆为正（右段上向上的力产生正弯矩）。'],
       ['截面 1、2、3', '$$F_{Q1}=F-F=0，M_1=-Fa+F·2a=Fa$$$$F_{Q2}=0，M_2=Fa；F_{Q3}=-F，M_3=F·a=Fa$$'],
       ['截面 4、5', '$$F_{Q4}=-F，M_4=0；F_{Q5}=0，M_5=0$$']],
      ['$F_{Q1}=0，M_1=Fa；F_{Q2}=0，M_2=Fa$', '$F_{Q3}=-F，M_3=Fa；F_{Q4}=-F，M_4=0$', '$F_{Q5}=0，M_5=0$'],
      '$F_{Q1}=0$，$M_1=Fa$；$F_{Q2}=0$，$M_2=Fa$；$F_{Q3}=-F$，$M_3=Fa$；$F_{Q4}=-F$，$M_4=0$；$F_{Q5}=0$，$M_5=0$。'),
    v9('c', () => ({ L: 2, sup: [['pin', 0], ['roller', 2]], C: [[1, -2, 'M_0=2qa²']], rl: ['F_A', 'F_B'], rdx: [-10, 10], dims: [[0, 1, 'a'], [1, 2, 'a']], pts: [['A', 0, -16, -10], ['C', 1, 14, 20], ['B', 2, 16, -10]] }), [[0.05, '1', 4], [1, '2', -7], [1, '3', 7], [1.95, '4', -4]],
      [['读题', '简支梁，C 处顺时针力偶 $M_0=2qa^2$，AC = CB = a。'],
       ['求约束力', '$F_A$、$F_B$ 组成力偶与 $M_0$ 平衡：$$F_B·2a-2qa^2=0 ⇒ F_B=qa（向上），F_A=-qa（向下）$$'],
       ['截面 1、2、3', '取左段：$$F_{Q1}=-qa，M_1=0；F_{Q2}=-qa，M_2=-qa^2$$截面 3 左段多了顺时针力偶：$$F_{Q3}=-qa，M_3=-qa^2+2qa^2=qa^2$$'],
       ['截面 4', '取右段：$$F_{Q4}=-F_B=-qa，M_4=0$$']],
      ['$F_A=-qa，F_B=qa$', '$F_{Q1}=-qa，M_1=0；F_{Q2}=-qa，M_2=-qa^2$', '$F_{Q3}=-qa，M_3=qa^2；F_{Q4}=-qa，M_4=0$'],
      '$F_{Q1}=-qa$，$M_1=0$；$F_{Q2}=-qa$，$M_2=-qa^2$；$F_{Q3}=-qa$，$M_3=qa^2$；$F_{Q4}=-qa$，$M_4=0$。'),
    v9('d', () => ({ L: 3, sup: [['pin', 1], ['roller', 2]], P: [[3, -1, 'F=qa']], C: [[2, -1, 'M=qa²']], Q: [[0, 1, -1]], rl: ['F_C', 'F_D'], rdx: [14, 14], dims: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a']], pts: [['A', 0, -12, -8], ['C', 1, 16, -12], ['D', 2, 14, -12], ['B', 3, 12, 20]] }), [[1, '1', -7], [2, '2', -7]],
      [['读题', 'AC 段受向下均布载荷 q；C 为固定铰链支座，D 为滚动支座，D 处顺时针力偶 $qa^2$；B 端 F = qa。截面 1 在 C 左邻，截面 2 在 D 左邻。'],
       ['求约束力', '$$ΣM_C=0：F_D·a+qa·#frac{a}{2}-qa^2-qa·2a=0 ⇒ F_D=#frac{5}{2}qa$$$$F_C=2qa-#frac{5}{2}qa=-#frac{qa}{2}（向下）$$'],
       ['截面 1', '取左段，只有均布载荷：$$F_{Q1}=-qa，M_1=-qa·#frac{a}{2}=-#frac{qa^2}{2}$$'],
       ['截面 2', '取右段：$$F_{Q2}=qa-F_D=-#frac{3}{2}qa，M_2=-qa·a-qa^2=-2qa^2$$（顺时针力偶在右段取负）']],
      ['$F_D=#frac{5}{2}qa，F_C=-#frac{qa}{2}$', '$F_{Q1}=-qa，M_1=-#frac{qa^2}{2}$', '$F_{Q2}=-#frac{3}{2}qa，M_2=-2qa^2$'],
      '$F_{Q1}=-qa$，$M_1=-#frac{qa^2}{2}$；$F_{Q2}=-#frac{3}{2}qa$，$M_2=-2qa^2$。')
  ],
  pit: ['集中力偶左、右邻截面的弯矩相差力偶矩，剪力相同。', '取右段时“右下为正、右逆为正”。']
});

/* ---------- 第 10 题：剪力图和弯矩图 ---------- */
const v10 = (label, Bf, st, wr, ans) => ({ label, phn: PD, ph: [0, 1, 2, 3, 3, 4], kst: { 2: ['t44-6'] }, svg: () => full(Bf(), { rs: 1, sd: 2, sq: 3, sm: 4, h: 40 }), steps: st, write: wr, ans });
const QF = [sy('F'), sy('Fa')];
reg({
  id: 'h44-10', nav: '10', short: '作剪力图和弯矩图', no: '第 10 题', tag: 'P307 · 第 10 题 · 图 4-4-56', title: '作各梁的剪力图和弯矩图，求剪力和弯矩绝对值的最大值',
  orig: '试作图 4-4-56 所示各梁的剪力图和弯矩图，并求出剪力和弯矩的绝对值的最大值，设 q、F、a、l 均为已知。', given: '各梁载荷与尺寸见图', ask: '$F_Q$ 图、M 图，$|F_Q|_{max}$、$|M|_{max}$',
  kp: ['t44-5', 't44-6', 't44-4'],
  sum: ['各梁 $|F_Q|_{max}$、$|M|_{max}$', 'a）ql，$#frac{ql^2}{2}$；b）2F，2Fa；c）3F，4Fl；d）$#frac{7}{4}qa$，$#frac{49}{32}qa^2$；e）$#frac{5}{8}qa$，$#frac{qa^2}{8}$；f）30 kN，15 kN·m；g）2qa，$#frac{3}{2}qa^2$；h）$#frac{7}{6}qa$，$#frac{5}{6}qa^2$；i）qa，$qa^2$；j）qa，$#frac{5}{4}qa^2$'],
  variants: [
    v10('a', () => ({ L: 1, sup: [['fixR', 1]], Q: [[0, 1, -1]], f: QL, rl: ['F_B'], ml: 'M_B', dims: [[0, 1, 'l']], pts: [['A', 0, -14, 6], ['B', 1, -14, -58]] }),
      [['读题', '悬臂梁 A 端自由、B 端固定，全梁受向下均布载荷 q。'], ['约束力', '取 x 截面左段（自由端一侧）计算，不必求约束力。对照：$F_B=ql$，$M_B=#frac{ql^2}{2}$。'], ['分段定形', '只有一段，q 向下：$F_Q$ 图为下斜直线，M 图为上凸抛物线。'], ['剪力图', '$F_Q(x)=-qx$：A 端 0，B 端 −ql。'], ['弯矩图', '$M(x)=-#frac{qx^2}{2}$：A 端 0，B 端 $-#frac{ql^2}{2}$。'], ['最大值', '$|F_Q|_{max}=ql$，$|M|_{max}=#frac{ql^2}{2}$，都在固定端 B。']],
      ['$F_Q(x)=-qx，M(x)=-#frac{qx^2}{2}$', '$|F_Q|_{max}=ql，|M|_{max}=#frac{ql^2}{2}$'], '$|F_Q|_{max}=ql$，$|M|_{max}=#frac{ql^2}{2}$（B 截面）。'),
    v10('b', () => ({ L: 3, sup: [['pin', 0], ['roller', 2]], P: [[3, -2, '2F']], f: QF, rl: ['F_A', 'F_B'], dims: [[0, 2, '2a'], [2, 3, 'a']], pts: [['A', 0, -16, -10], ['B', 2, 14, -12], ['C', 3, 12, 20]] }),
      [['读题', '外伸梁，A 为固定铰链支座，B 为滚动支座，外伸端 C 受 2F。'], ['求约束力', '$$ΣM_B=0：-F_A·2a-2F·a=0 ⇒ F_A=-F（向下）$$$$ΣF_y=0 ⇒ F_B=3F$$'], ['分段定形', 'AB、BC 两段，q = 0：$F_Q$ 图为水平线，M 图为斜直线。'], ['剪力图', 'AB 段 $F_Q=-F$；BC 段 $F_Q=2F$。B 处突变 3F。'], ['弯矩图', '$M_A=0$，$M_B=-2F·a=-2Fa$，$M_C=0$。'], ['最大值', '$|F_Q|_{max}=2F$（BC 段），$|M|_{max}=2Fa$（B 截面）。']],
      ['$F_A=-F，F_B=3F$', '$AB 段 F_Q=-F，BC 段 F_Q=2F；M_B=-2Fa$', '$|F_Q|_{max}=2F，|M|_{max}=2Fa$'], '$|F_Q|_{max}=2F$，$|M|_{max}=2Fa$。'),
    v10('c', () => ({ L: 2, sup: [['fixL', 0]], P: [[1, -2, '2F'], [2, -1, 'F']], f: [sy('F'), sy('Fl')], rl: ['F_A'], dims: [[0, 1, 'l'], [1, 2, 'l']], pts: [['A', 0, 12, -14], ['B', 1, 14, -12], ['C', 2, 12, 20]] }),
      [['读题', '悬臂梁 A 端固定，B 处 2F，自由端 C 处 F，都向下。'], ['约束力', '取右段计算，不必求约束力。对照：$F_A=3F$，$M_A=4Fl$。'], ['分段定形', 'AB、BC 两段，q = 0：$F_Q$ 图为水平线，M 图为斜直线。'], ['剪力图', 'BC 段 $F_Q=F$；AB 段 $F_Q=2F+F=3F$。'], ['弯矩图', '$M_C=0$，$M_B=-F·l=-Fl$，$M_A=-2F·l-F·2l=-4Fl$。'], ['最大值', '$|F_Q|_{max}=3F$（AB 段），$|M|_{max}=4Fl$（固定端 A）。']],
      ['$AB 段 F_Q=3F，BC 段 F_Q=F$', '$M_B=-Fl，M_A=-4Fl$', '$|F_Q|_{max}=3F，|M|_{max}=4Fl$'], '$|F_Q|_{max}=3F$，$|M|_{max}=4Fl$。'),
    v10('d', () => ({ L: 4, sup: [['pin', 0], ['roller', 4]], C: [[2, -1, 'M_0=qa²']], Q: [[2, 4, -1]], rl: ['F_A', 'F_B'], dims: [[0, 2, '2a'], [2, 4, '2a']], pts: [['A', 0, -16, -10], ['C', 2, -14, -12], ['B', 4, 16, -10]], s: 100 }),
      [['读题', '简支梁 AB，C 处顺时针力偶 $M_0=qa^2$，CB 段受向下均布载荷 q。'], ['求约束力', '$$ΣM_A=0：F_B·4a-qa^2-2qa·3a=0 ⇒ F_B=#frac{7}{4}qa$$$$F_A=2qa-F_B=#frac{qa}{4}$$'], ['分段定形', 'AC 段 q = 0：$F_Q$ 水平线，M 斜直线。CB 段 q 向下：$F_Q$ 下斜直线，M 上凸抛物线。C 处力偶使 M 突变。'], ['剪力图', 'AC 段 $F_Q=#frac{qa}{4}$；CB 段从 $#frac{qa}{4}$ 降到 $-#frac{7}{4}qa$，距 C 为 $#frac{a}{4}$ 处为零。'], ['弯矩图', '$M_{C-}=#frac{qa^2}{2}$，$M_{C+}=#frac{qa^2}{2}+qa^2=#frac{3}{2}qa^2$；剪力为零处极值：$$M=#frac{qa}{4}*#frac{9a}{4}+qa^2-#frac{q}{2}(#frac{a}{4})^2=#frac{49}{32}qa^2$$'], ['最大值', '$|F_Q|_{max}=#frac{7}{4}qa$（B 左侧），$|M|_{max}=#frac{49}{32}qa^2$。']],
      ['$F_A=#frac{qa}{4}，F_B=#frac{7}{4}qa$', '$M_{C-}=#frac{qa^2}{2}，M_{C+}=#frac{3}{2}qa^2，M_{max}=#frac{49}{32}qa^2$', '$|F_Q|_{max}=#frac{7}{4}qa，|M|_{max}=#frac{49}{32}qa^2$'], '$|F_Q|_{max}=#frac{7}{4}qa$，$|M|_{max}=#frac{49}{32}qa^2$。'),
    v10('e', () => ({ L: 1.5, sup: [['pin', 0.5], ['roller', 1.5]], Q: [[0, 1.5, -1]], rl: ['F_C', 'F_B'], dims: [[0, 0.5, 'a/2'], [0.5, 1.5, 'a']], pts: [['A', 0, -12, -8], ['C', 0.5, 16, -12], ['B', 1.5, 16, -10]] }),
      [['读题', '外伸梁 AB 全长受向下均布载荷 q，C 为固定铰链支座，B 为滚动支座，AC = a/2，CB = a。'], ['求约束力', '$$ΣM_B=0：-F_C·a+#frac{3}{2}qa·#frac{3}{4}a=0 ⇒ F_C=#frac{9}{8}qa$$$$F_B=#frac{3}{2}qa-F_C=#frac{3}{8}qa$$'], ['分段定形', '全梁 q 向下：$F_Q$ 图为下斜直线，M 图为上凸抛物线。C 处剪力突变。'], ['剪力图', '$F_{QC-}=-#frac{qa}{2}$，$F_{QC+}=#frac{5}{8}qa$，$F_{QB}=-#frac{3}{8}qa$；CB 段距 B 为 $#frac{3}{8}a$ 处为零。'], ['弯矩图', '$M_C=-#frac{qa}{2}·#frac{a}{4}=-#frac{qa^2}{8}$；剪力为零处极值：$$M=#frac{F_B^2}{2q}=#frac{9}{128}qa^2$$'], ['最大值', '$|F_Q|_{max}=#frac{5}{8}qa$（C 右侧），$|M|_{max}=#frac{qa^2}{8}$（C 截面）。']],
      ['$F_C=#frac{9}{8}qa，F_B=#frac{3}{8}qa$', '$M_C=-#frac{qa^2}{8}，M_{极}=#frac{9}{128}qa^2$', '$|F_Q|_{max}=#frac{5}{8}qa，|M|_{max}=#frac{qa^2}{8}$'], '$|F_Q|_{max}=#frac{5}{8}qa$，$|M|_{max}=#frac{qa^2}{8}$。'),
    v10('f', () => ({ L: 4, sup: [['pin', 1], ['roller', 3]], P: [[2, -20, 'F=20 kN']], Q: [[0, 1, -30, 'q'], [3, 4, -30, 'q']], f: KN, rl: ['F_C', 'F_E'], dims: [[0, 1, '1 m'], [1, 2, '1 m'], [2, 3, '1 m'], [3, 4, '1 m']], pts: [['A', 0, -12, -8], ['C', 1, 16, -12], ['D', 2, -12, 22], ['E', 3, 16, -12], ['B', 4, 12, -8]] }),
      [['读题', 'q = 30 kN/m 作用于 AC、EB 两段，D 处 F = 20 kN；C 为固定铰链支座，E 为滚动支座，各段 1 m。'], ['求约束力', '结构和载荷对称：$$F_C=F_E=#frac{30*1*2+20}{2}=40 #t{kN}$$'], ['分段定形', 'AC、EB 段 q 向下：$F_Q$ 斜直线，M 上凸抛物线；CD、DE 段 q = 0：$F_Q$ 水平线，M 斜直线。'], ['剪力图', '$F_{QC-}=-30$，$F_{QC+}=10$，$F_{QD+}=-10$，$F_{QE-}=-10$，$F_{QE+}=30$（kN）。'], ['弯矩图', '$M_C=-30*0.5=-15$，$M_D=-30*1.5+40*1=-5$，$M_E=-15$（kN·m）。'], ['最大值', '$|F_Q|_{max}$ = 30 kN（C、E 两侧），$|M|_{max}$ = 15 kN·m（C、E 截面）。']],
      ['$F_C=F_E=40 #t{kN}$', '$M_C=M_E=-15 #t{kN·m}，M_D=-5 #t{kN·m}$', '$|F_Q|_{max}=30 #t{kN}，|M|_{max}=15 #t{kN·m}$'], '$|F_Q|_{max}$ = 30 kN，$|M|_{max}$ = 15 kN·m。'),
    v10('g', () => ({ L: 3, sup: [['pin', 0], ['roller', 3]], P: [[1, -1, 'F=qa']], Q: [[0, 2, -1]], rl: ['F_A', 'F_B'], dims: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a']], pts: [['A', 0, -16, -10], ['C', 1, -12, 22], ['D', 2, 12, 22], ['B', 3, 16, -10]] }),
      [['读题', '简支梁，AD 段（2a）受向下均布载荷 q，C 处 F = qa，B 为滚动支座。'], ['求约束力', '$$ΣM_A=0：F_B·3a-qa·a-2qa·a=0 ⇒ F_B=qa$$$$F_A=3qa-qa=2qa$$'], ['分段定形', 'AC、CD 段 q 向下：$F_Q$ 下斜直线，M 上凸抛物线；DB 段 q = 0。C 处剪力突变。'], ['剪力图', '$F_{QA+}=2qa$，$F_{QC-}=qa$，$F_{QC+}=0$，$F_{QD}=-qa$，DB 段 −qa。'], ['弯矩图', '$M_C=2qa·a-#frac{qa^2}{2}=#frac{3}{2}qa^2$，$M_D=F_B·a=qa^2$。C 右侧剪力为零，M 在 C 处最大。'], ['最大值', '$|F_Q|_{max}=2qa$（A 右侧），$|M|_{max}=#frac{3}{2}qa^2$（C 截面）。']],
      ['$F_A=2qa，F_B=qa$', '$M_C=#frac{3}{2}qa^2，M_D=qa^2$', '$|F_Q|_{max}=2qa，|M|_{max}=#frac{3}{2}qa^2$'], '$|F_Q|_{max}=2qa$，$|M|_{max}=#frac{3}{2}qa^2$。'),
    v10('h', () => ({ L: 4, sup: [['pin', 0], ['roller', 3]], C: [[1, 1, 'M_e=qa²']], Q: [[1, 4, -1]], rl: ['F_A', 'F_B'], dims: [[0, 1, 'a'], [1, 3, '2a'], [3, 4, 'a']], pts: [['A', 0, -16, -10], ['C', 1, 14, 22], ['B', 3, -16, 22], ['D', 4, 12, -8]] }),
      [['读题', 'A 为固定铰链支座，B 为滚动支座。C 处逆时针力偶 $M_e=qa^2$，CD 段（3a）受向下均布载荷 q，D 为外伸端。'], ['求约束力', '$$ΣM_A=0：F_B·3a+qa^2-3qa·#frac{5}{2}a=0 ⇒ F_B=#frac{13}{6}qa$$$$F_A=3qa-F_B=#frac{5}{6}qa$$'], ['分段定形', 'AC 段 q = 0；CB、BD 段 q 向下：$F_Q$ 下斜直线，M 上凸抛物线。C 处逆时针力偶使 M 向下突变 $qa^2$。'], ['剪力图', 'AC 段 $F_Q=#frac{5}{6}qa$；$F_{QB-}=#frac{5}{6}qa-2qa=-#frac{7}{6}qa$，$F_{QB+}=qa$，D 端为零。'], ['弯矩图', '$M_{C-}=#frac{5}{6}qa^2$，$M_{C+}=-#frac{qa^2}{6}$；距 C 为 $#frac{5}{6}a$ 处极值 $#frac{13}{72}qa^2$；$M_B=-#frac{qa^2}{2}$。'], ['最大值', '$|F_Q|_{max}=#frac{7}{6}qa$（B 左侧），$|M|_{max}=#frac{5}{6}qa^2$（C 左侧）。']],
      ['$F_A=#frac{5}{6}qa，F_B=#frac{13}{6}qa$', '$M_{C-}=#frac{5}{6}qa^2，M_{C+}=-#frac{qa^2}{6}，M_B=-#frac{qa^2}{2}$', '$|F_Q|_{max}=#frac{7}{6}qa，|M|_{max}=#frac{5}{6}qa^2$'], '$|F_Q|_{max}=#frac{7}{6}qa$，$|M|_{max}=#frac{5}{6}qa^2$。'),
    v10('i', () => ({ L: 4, sup: [['pin', 1], ['roller', 3]], P: [[4, -1, 'F=qa']], Q: [[0, 1, -1]], rl: ['F_A', 'F_B'], dims: [[0, 1, 'a'], [1, 3, '2a'], [3, 4, 'a']], pts: [['C', 0, -12, -8], ['A', 1, 16, -12], ['B', 3, 16, -12], ['D', 4, 12, 20]] }),
      [['读题', '两端外伸梁：CA 段受向下均布载荷 q，A 为固定铰链支座，B 为滚动支座，外伸端 D 受 F = qa。'], ['求约束力', '$$ΣM_B=0：-F_A·2a+qa·#frac{5}{2}a-qa·a=0 ⇒ F_A=#frac{3}{4}qa$$$$F_B=2qa-F_A=#frac{5}{4}qa$$'], ['分段定形', 'CA 段 q 向下：$F_Q$ 下斜直线，M 上凸抛物线；AB、BD 段 q = 0。'], ['剪力图', '$F_{QA-}=-qa$，$F_{QA+}=-#frac{qa}{4}$，$F_{QB-}=-#frac{qa}{4}$，$F_{QB+}=qa$，BD 段 qa。'], ['弯矩图', '$M_A=-#frac{qa^2}{2}$，$M_B=-qa·a=-qa^2$，两端为零。'], ['最大值', '$|F_Q|_{max}=qa$，$|M|_{max}=qa^2$（B 截面）。']],
      ['$F_A=#frac{3}{4}qa，F_B=#frac{5}{4}qa$', '$M_A=-#frac{qa^2}{2}，M_B=-qa^2$', '$|F_Q|_{max}=qa，|M|_{max}=qa^2$'], '$|F_Q|_{max}=qa$，$|M|_{max}=qa^2$。'),
    v10('j', () => ({ L: 4, sup: [['pin', 1], ['roller', 3]], P: [[0, -1, 'F=qa']], C: [[2, 1, 'M_e=qa²']], Q: [[3, 4, -1]], rl: ['F_A', 'F_B'], dims: [[0, 1, 'a'], [1, 2, 'a'], [2, 3, 'a'], [3, 4, 'a']], pts: [['D', 0, -12, 22], ['A', 1, 16, -12], ['C', 2, 14, 22], ['B', 3, -16, 22], ['E', 4, 12, -8]] }),
      [['读题', '外伸端 D 受 F = qa，A 为固定铰链支座，C 处逆时针力偶 $M_e=qa^2$，B 为滚动支座，BE 段受向下均布载荷 q。'], ['求约束力', '$$ΣM_B=0：qa·3a-F_A·2a+qa^2-qa·#frac{a}{2}=0 ⇒ F_A=#frac{7}{4}qa$$$$F_B=2qa-F_A=#frac{qa}{4}$$'], ['分段定形', 'DA、AC、CB 段 q = 0：$F_Q$ 水平线，M 斜直线；BE 段 q 向下：$F_Q$ 下斜直线，M 上凸抛物线。'], ['剪力图', 'DA 段 −qa，AB 段 $#frac{3}{4}qa$，$F_{QB+}=qa$，E 端为零。'], ['弯矩图', '$M_A=-qa^2$，$M_{C-}=-qa^2+#frac{3}{4}qa^2=-#frac{qa^2}{4}$，$M_{C+}=-#frac{5}{4}qa^2$，$M_B=-#frac{qa^2}{2}$。'], ['最大值', '$|F_Q|_{max}=qa$，$|M|_{max}=#frac{5}{4}qa^2$（C 右侧）。']],
      ['$F_A=#frac{7}{4}qa，F_B=#frac{qa}{4}$', '$M_A=-qa^2，M_{C-}=-#frac{qa^2}{4}，M_{C+}=-#frac{5}{4}qa^2，M_B=-#frac{qa^2}{2}$', '$|F_Q|_{max}=qa，|M|_{max}=#frac{5}{4}qa^2$'], '$|F_Q|_{max}=qa$，$|M|_{max}=#frac{5}{4}qa^2$。')
  ],
  pit: ['逆时针力偶处，从左往右弯矩向下突变；顺时针向上突变。', '极值弯矩不一定是 $|M|_{max}$。']
});

/* ---------- 第 11 题：刚架内力图 ---------- */
function memD(p0, p1, fn, c = 'res') { const n = 30, dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, v = fn(t); pts.push([p0[0] + dx * t + nx * v, p0[1] + dy * t + ny * v]); } return polyF([p0, ...pts, p1], FILL(c)); }
reg({
  id: 'h44-11', nav: '11', short: '刚架内力图', no: '第 11 题', tag: 'P309 · 第 11 题 · 图 4-4-57', title: '作简单刚架的内力图',
  orig: '试作图 4-4-57 所示简单刚架的内力图。', given: 'a）立柱 AB 高 3 m，A 端固定，B 处水平力 20 kN；横梁 BC 长 2 m，C 端 10 kN 向下。b）横梁 AB 长 2 m，A 为固定铰链支座，B 为滚动支座；立柱 BC 高 1 m，C 处水平力 F = 20 kN', ask: '轴力图、剪力图、弯矩图',
  kp: ['t44-7'],
  sum: ['刚架内力', 'a）$M_{max}$ = 80 kN·m（A 端），BC 段 $M_B$ = 20 kN·m；b）$M_{max}$ = 20 kN·m（B 处），AB 段轴力 20 kN（拉）'],
  variants: [{
    label: 'a', phn: ['读题', '分段', '轴力图', '剪力图', '弯矩图'], ph: [0, 1, 2, 3, 4], kst: { 1: ['t44-7'] },
    qz: { 4: ['固定端 A 的弯矩是多少？', ['80 kN·m', '20 kN·m', '60 kN·m'], 0, '10 kN 力臂 2 m，20 kN 力臂 3 m，两者转向相同：20 + 60 = 80 kN·m。'] },
    svg() {
      const A = [100, 330], B = [100, 90], C = [260, 90];
      let s = D.rod([A, B, C]) + D.hatch(A[0] - 30, A[1], A[0] + 30, A[1], 1) + D.ai(...C, 44, 270, { g: 0, l: '10 kN', lp: [C[0] + 8, C[1] - 32], la: 'start' }) + D.ai(...B, 50, 0, { g: 8, l: '20 kN', lp: [B[0] - 60, B[1] - 12] });
      s += D.txt(A[0] + 16, A[1] - 8, 'A') + D.txt(B[0] - 14, B[1] + 22, 'B') + D.txt(C[0] + 4, C[1] + 22, 'C') + D.dim(B[0], 40, C[0], 40, '2 m', { off: -10 }) + D.dim(50, A[1], 50, B[1], '3 m', { off: 14 });
      s += D.g(memD(B, A, () => 24, 'unk') + D.note(B[0] - 12, 220, '⊖') + D.note(B[0] - 30, A[1] + 22, '10 kN', { c: 'r', a: 'end' }) + D.note(C[0] - 40, C[1] + 44, 'BC 段 F_N = 0'), { s: 2, u: 3 });
      s += D.g(memD(B, C, () => -24, 'unk') + D.note(C[0] + 6, 80, '10 kN', { c: 'r', a: 'start' }) + memD(B, A, () => 30, 'unk') + D.note(B[0] - 34, A[1] + 22, '20 kN', { c: 'r', a: 'end' }), { s: 3, u: 4 });
      s += D.g(memD(C, B, t => -16 * t) + D.note(B[0] + 34, 124, '20 kN·m', { c: 'r', a: 'start' }) + memD(B, A, t => -(16 + 48 * t)) + D.note(B[0] + 70, A[1] + 4, '80 kN·m', { c: 'r', a: 'start' }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '立柱 AB 高 3 m，A 端固定；横梁 BC 长 2 m，自由端 C 受 10 kN 向下；B 处受 20 kN 水平向右。'],
      ['分段列内力', '从自由端算起，不必求约束力。BC 段（距 C 为 x）：$F_N=0$，$F_Q$ = 10 kN，M = −10x，$M_B$ = −20 kN·m。<br>AB 段（距 B 为 y）：$F_N$ = −10 kN，$F_Q$ = 20 kN，|M| = 20 + 20y，$M_A$ = 80 kN·m。'],
      ['轴力图', 'BC 段轴力为零；AB 段受压，$F_N$ = −10 kN。'],
      ['剪力图', 'BC 段 10 kN，AB 段 20 kN，都是常数。'],
      ['弯矩图', 'BC 段由 C 端 0 线性增到 B 端 20 kN·m，上侧受拉；AB 段由 B 端 20 kN·m 线性增到 A 端 80 kN·m。弯矩画在受压侧，B 处两侧相等。']
    ],
    write: [['解：BC 段：$F_N=0$，$F_Q$ = 10 kN，$M_B$ = −10×2 = −20 kN·m。'], ['AB 段：$F_N$ = −10 kN（压），$F_Q$ = 20 kN。'], '$|M_A|=10*2+20*3=80 #t{kN·m}$'],
    ans: 'a）BC 段：$F_N=0$，$F_Q$ = 10 kN，$|M|_{max}$ = 20 kN·m；AB 段：$F_N$ = −10 kN，$F_Q$ = 20 kN，$|M|_{max}$ = 80 kN·m（A 端）。'
  }, {
    label: 'b', phn: ['读题', '求约束力', '轴力图', '剪力图', '弯矩图'], ph: [0, 1, 2, 3, 4], kst: { 1: ['t44-7'] },
    svg() {
      const A = [80, 220], B = [320, 220], C = [320, 100];
      let s = D.fixed(...A) + D.roller(...B) + D.rod([A, B, C]) + D.pin(...A) + D.pin(...B) + D.ai(...C, 50, 0, { g: 4, l: 'F', lp: [C[0] - 60, C[1] - 12] });
      s += D.txt(A[0] - 14, A[1] - 10, 'A') + D.txt(B[0] - 16, B[1] - 10, 'B') + D.txt(C[0] + 16, C[1] + 4, 'C') + D.dim(A[0], 290, B[0], 290, '2 m', { off: 13 }) + D.dim(380, B[1], 380, C[1], '1 m', { off: -14 });
      s += D.g(memD(A, B, () => -22, 'unk') + D.note(200, 212, '⊕') + D.note(A[0] + 4, 190, '20 kN', { c: 'r', a: 'start' }) + D.note(C[0] - 10, 150, 'BC 段 F_N = 0', { a: 'end' }), { s: 2, u: 3 });
      s += D.g(memD(A, B, () => 20, 'unk') + D.note(A[0] + 4, 260, '10 kN', { c: 'r', a: 'start' }) + memD(C, B, () => 26, 'unk') + D.note(C[0] + 30, C[1] + 6, '20 kN', { c: 'r', a: 'start' }), { s: 3, u: 4 });
      s += D.g(memD(A, B, t => 50 * t) + D.note(B[0] - 4, 290, '20 kN·m', { c: 'r', a: 'end' }) + memD(C, B, t => 50 * t) + D.note(B[0] + 56, B[1] - 4, '20 kN·m', { c: 'r', a: 'start' }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '横梁 AB 长 2 m，A 为固定铰链支座，B 为滚动支座；立柱 BC 高 1 m，C 端受水平力 F = 20 kN。'],
      ['求约束力', '$$ΣF_x=0 ⇒ F_{Ax}=20 #t{kN}（向左）$$$$ΣM_A=0：F_B*2-20*1=0 ⇒ F_B=10 #t{kN}$$$$F_{Ay}=-10 #t{kN}（向下）$$'],
      ['轴力图', 'AB 段受拉 20 kN；BC 段轴力为零。'],
      ['剪力图', 'AB 段 $F_Q=F_{Ay}$ = −10 kN；BC 段 $F_Q$ = 20 kN。'],
      ['弯矩图', 'AB 段 M = −10x，B 端 −20 kN·m，下侧受压；BC 段由 C 端 0 增到 B 端 20 kN·m。B 处两侧弯矩数值相等。']
    ],
    write: [['解：$F_{Ax}$ = 20 kN（向左），$F_B$ = 10 kN，$F_{Ay}$ = −10 kN（向下）。'], ['AB 段：$F_N$ = 20 kN（拉），$F_Q$ = −10 kN，$M_B$ = −20 kN·m。'], ['BC 段：$F_N=0$，$F_Q$ = 20 kN，$M_B$ = 20×1 = 20 kN·m。']],
    ans: 'b）AB 段：$F_N$ = 20 kN（拉），$F_Q$ = −10 kN，$|M|_{max}$ = 20 kN·m；BC 段：$F_N=0$，$F_Q$ = 20 kN，$|M|_{max}$ = 20 kN·m（B 处）。'
  }],
  pit: ['刚节点无集中力偶时，两侧弯矩数值相等。', '弯矩图画在杆件受压一侧。']
});

/* ---------- 第 12 题：改错 ---------- */
reg({
  id: 'h44-12', nav: '12', short: '内力图改错', no: '第 12 题', tag: 'P309 · 第 12 题 · 图 4-4-58', title: '判断所给剪力图、弯矩图是否有错，并改正',
  orig: '试判断如图 4-4-58 所示的梁的 $F_Q$、M 图是否有错，如有请改正错误。', given: 'a）悬臂梁，左段 a 受向上 q，右段 a 受向下 q，中间处逆时针力偶 $M_0=qa^2$；b）简支梁，右半跨受向上均布载荷 q', ask: '改正 $F_Q$ 图、M 图',
  kp: ['t44-6', 't44-4'],
  sum: ['内力图改错', 'a）$F_Q$ 全为正，最大 qa；M 在中点由 $#frac{qa^2}{2}$ 突变到 $-#frac{qa^2}{2}$；b）$F_Q$ 由 $-#frac{ql}{8}$ 变到 $#frac{3}{8}ql$，M 全为负，极值 $-#frac{9}{128}ql^2$'],
  variants: [{
    label: 'a', phn: ['读题', '求约束力', '改正剪力图', '改正弯矩图'], ph: [0, 1, 2, 3], kst: { 2: ['t44-6'] },
    qz: { 2: ['中点处只有集中力偶，剪力图在该处应怎样？', ['连续，不突变', '突变 2qa'], 0, '集中力偶对剪力图没有影响。'] },
    svg() { return full({ L: 2, sup: [['fixL', 0]], C: [[1, 1, 'M_0=qa²']], Q: [[0, 1, 1, 'q'], [1, 2, -1, 'q']], rl: ['F_A'], dims: [[0, 1, 'a'], [1, 2, 'a']], pts: [['A', 0, 12, 24]], s: 180 }, { rs: 1, sq: 2, sm: 3, h: 40 }); },
    steps: [
      ['读题', '悬臂梁左端固定。左段 a 受向上 q，右段 a 受向下 q，中点处逆时针力偶 $M_0=qa^2$。'],
      ['求约束力', '$ΣF_y$：qa − qa = 0；$ΣM_A$：$#frac{qa^2}{2}-#frac{3}{2}qa^2+qa^2=0$。固定端约束力和约束力偶都为零，$F_Q$、M 在 A 端都从零开始。原图 A 端剪力 −2qa 是错的。'],
      ['剪力图', '左段 q 向上，$F_Q$ 由 0 上升到 qa；中点力偶不影响剪力；右段 q 向下，由 qa 降到 0。全为正。'],
      ['弯矩图', '左段 $M=#frac{qx^2}{2}$，下凸，中点左侧 $#frac{qa^2}{2}$；逆时针力偶使弯矩向下突变 $qa^2$，中点右侧 $-#frac{qa^2}{2}$；右段上凸，回到零。']
    ],
    write: [['a）固定端约束力为零。'], ['$F_Q$ 图：0 → qa → 0，全为正，中点不突变。'], ['M 图：0 → $#frac{qa^2}{2}$（中点左），突变为 $-#frac{qa^2}{2}$（中点右）→ 0。']],
    ans: 'a）原图有错。$F_Q$ 图应全为正，由 0 增到 qa 再减到 0；M 图左段为正，中点处由 $#frac{qa^2}{2}$ 突变为 $-#frac{qa^2}{2}$，右段回到零。'
  }, {
    label: 'b', phn: ['读题', '求约束力', '改正剪力图', '改正弯矩图'], ph: [0, 1, 2, 3], kst: { 2: ['t44-6'] },
    svg() { return full({ L: 1, sup: [['pin', 0], ['roller', 1]], Q: [[0.5, 1, 1, 'q']], f: QL, rl: ['F_A', 'F_B'], rdx: [8, -8], dims: [[0, 0.5, 'l/2'], [0.5, 1, 'l/2']], pts: [['A', 0, -16, -10], ['B', 1, 16, -10]] }, { rs: 1, sq: 2, sm: 3, h: 40 }); },
    steps: [
      ['读题', '简支梁跨度 l，右半跨受向上均布载荷 q（图中箭头向上）。'],
      ['求约束力', '$$ΣM_A=0：F_B·l+#frac{ql}{2}·#frac{3}{4}l=0 ⇒ F_B=-#frac{3}{8}ql$$$$F_A=-#frac{ql}{2}-F_B=-#frac{ql}{8}$$两个约束力都向下。'],
      ['剪力图', '左半跨 $F_Q=-#frac{ql}{8}$；右半跨 q 向上，直线上升到 $#frac{3}{8}ql$，距 A 为 $#frac{5}{8}l$ 处为零。原图符号相反，“3ql/3”应为 $#frac{3}{8}ql$。'],
      ['弯矩图', '全梁为负，右半跨为下凸抛物线：$M_{l/2}=-#frac{ql^2}{16}$，极值 $M=-#frac{9}{128}ql^2$（x = 5l/8）。原图正负号相反，极值也不对；即使 q 向下，极值也应为 $#frac{9}{128}ql^2$，不是 $#frac{3ql^2}{16}$。']
    ],
    write: [['b）$F_A=-#frac{ql}{8}$，$F_B=-#frac{3}{8}ql$（都向下）。'], ['$F_Q$ 图：左半跨 $-#frac{ql}{8}$，右半跨升到 $#frac{3}{8}ql$。'], ['M 图：全为负，$M_{l/2}=-#frac{ql^2}{16}$，$M_{极}=-#frac{9}{128}ql^2$。']],
    ans: 'b）原图有错。$F_Q$ 图左半跨为 $-#frac{ql}{8}$，右半跨升到 $#frac{3}{8}ql$；M 图全为负，$M_{l/2}=-#frac{ql^2}{16}$，最大值 $|M|=#frac{9}{128}ql^2$（x = 5l/8）。'
  }],
  pit: ['向上的均布载荷使剪力图上升，弯矩图下凸。', '剪力图在力偶处不变。']
});

/* ---------- 第 13 题 ---------- */
reg({
  id: 'h44-13', nav: '13', short: '圆截面梁最大正应力', no: '第 13 题', tag: 'P309 · 第 13 题 · 图 4-4-59', title: '圆形截面外伸梁，求支座 B 处截面的最大正应力',
  orig: '圆形截面梁受载荷如图 4-4-59 所示，试计算支座 B 处梁截面上的最大正应力。', given: 'AC = 500 mm，CB = 500 mm，BD = 250 mm；C 处 3.5 kN 向下，外伸端 D 处 7.5 kN 向上；d = 130 mm', ask: 'B 截面 $σ_{max}$',
  kp: ['t44-8', 't44-4'], sum: ['B 截面最大正应力', '$σ_{max}$ = 8.7 MPa'],
  variants: [{
    phn: PS, ph: [0, 1, 2, 3, 4], kst: { 1: ['t44-4'], 3: ['t44-8'] },
    qz: { 1: ['求 $M_B$ 取哪一段最简单？', ['B 右侧外伸段', 'B 左侧'], 0, '右段只有 7.5 kN 一个力，不必求约束力。'] },
    svg() { return full({ L: 1.25, sup: [['pin', 0], ['roller', 1]], P: [[0.5, -3.5, '3.5 kN'], [1.25, 7.5, '7.5 kN']], f: KN, rl: ['F_A', 'F_B'], rdx: [8, -8], dims: [[0, 0.5, '500'], [0.5, 1, '500'], [1, 1.25, '250']], pts: [['A', 0, -16, -10], ['B', 1, 14, -12], ['C', 0.5, -12, -12], ['D', 1.25, 14, -8]] }, { rs: -1, noQ: 1, sm: 1, h: 40 }); },
    steps: [
      ['读题', '外伸梁 A 为固定铰链支座，B 为滚动支座。C 处 3.5 kN 向下，外伸端 D 处 7.5 kN 向上。圆截面 d = 130 mm。'],
      ['求 M_B', '取 B 右侧外伸段，右段向上的力产生正弯矩：$$M_B=7.5*0.25=1.875 #t{kN·m}$$'],
      ['抗弯截面系数', '$$W_z=#frac{πd^3}{32}=#frac{π*130^3}{32}=2.157*10^5 #t{mm}^3$$'],
      ['最大正应力', '$$σ_{max}=#frac{M_B}{W_z}=#frac{1.875*10^6}{2.157*10^5}=8.7 #t{MPa}$$'],
      ['结论', 'B 截面上、下边缘的正应力绝对值都是 8.7 MPa，下边缘受拉、上边缘受压。']
    ]
  }],
  write: ['$M_B=7.5*0.25=1.875 #t{kN·m}$', '$W_z=#frac{π*130^3}{32}=2.157*10^5 #t{mm}^3$', '$σ_{max}=#frac{1.875*10^6}{2.157*10^5}=8.7 #t{MPa}$'],
  rd: ['取外伸段计算，不必求约束力。', '', ''],
  ans: '$σ_{max}$ = 8.7 MPa。', pit: ['长度单位 mm，力矩化为 N·mm。']
});

/* ---------- 第 14 题 ---------- */
reg({
  id: 'h44-14', nav: '14', short: '正方形与矩形截面', no: '第 14 题', tag: 'P309 · 第 14 题 · 图 4-4-60', title: '按正应力强度设计正方形和 b/h = 1/2 的矩形截面，比较面积',
  orig: '简支梁受载如图 4-4-60 所示，已知 F = 10 kN，q = 10 kN/m，l = 4 m，c = 1 m，[σ] = 160 MPa。试设计正方形截面和 b/h = 1/2 的矩形截面，并比较它们面积的大小。',
  given: 'F = 10 kN（距两支座各 c = 1 m），q = 10 kN/m，l = 4 m，[σ] = 160 MPa', ask: '正方形边长 a，矩形 b、h，面积比较',
  kp: ['t44-11', 't44-15'], sum: ['正方形与矩形截面', '$A_正$ = 108.2 cm²，$A_矩$ = 85.9 cm²，矩形省料'],
  variants: [{
    phn: PS, ph: [0, 1, 2, 3, 4], kst: { 1: ['t44-5'], 3: ['t44-11'] },
    svg() { return full({ L: 4, sup: [['pin', 0], ['roller', 4]], P: [[1, -10, 'F'], [3, -10, 'F']], Q: [[0, 4, -10, 'q']], f: KN, rl: ['F_A', 'F_B'], dims: [[0, 1, 'c'], [1, 3, '2 m'], [3, 4, 'c']], pts: [['A', 0, -16, -10], ['B', 4, 16, -10]] }, { rs: 1, noQ: 1, sm: 1, h: 40 }); },
    steps: [
      ['读题', '简支梁 l = 4 m，全梁 q = 10 kN/m，距两端各 1 m 处各有 F = 10 kN。'],
      ['最大弯矩', '对称，$F_A=F_B=10+20=30$ kN。跨中弯矩最大：$$M_{max}=30*2-10*1-10*2*1=30 #t{kN·m}$$'],
      ['所需 W_z', '$$W_z≥#frac{M_{max}}{[σ]}=#frac{30*10^6}{160}=1.875*10^5 #t{mm}^3$$'],
      ['设计截面', '正方形 $W_z=#frac{a^3}{6}$：a ≥ 104 mm，$A_正=a^2$ = 108.2 cm²。<br>矩形 h = 2b，$W_z=#frac{bh^2}{6}=#frac{h^3}{12}$：h ≥ 131 mm，b ≥ 65.5 mm，$A_矩$ = 85.9 cm²。'],
      ['比较', '$A_矩<A_正$，约为正方形的 79%。竖放的窄高矩形 $W_z/A$ 大，更省材料。']
    ]
  }],
  write: ['$M_{max}=30*2-10*1-10*2*1=30 #t{kN·m}$', '$W_z≥#frac{30*10^6}{160}=1.875*10^5 #t{mm}^3$', '$正方形：#frac{a^3}{6}≥1.875*10^5，a≥104 #t{mm}，A_正=108.2 #t{cm}^2$', '$矩形：#frac{h^3}{12}≥1.875*10^5，h≥131 #t{mm}，b≥65.5 #t{mm}，A_矩=85.9 #t{cm}^2$'],
  rd: ['', '', '', 'h = 2b 代入 $#frac{bh^2}{6}$ 得 $#frac{h^3}{12}$。'],
  ans: '正方形 a ≥ 104 mm，$A_正$ = 108.2 cm²；矩形 h ≥ 131 mm、b ≥ 65.5 mm，$A_矩$ = 85.9 cm²；矩形截面省料。', pit: ['矩形截面要竖放（h 沿受力方向）。']
});

/* ---------- 第 15 题 ---------- */
reg({
  id: 'h44-15', nav: '15', short: '空心管最大内径', no: '第 15 题', tag: 'P310 · 第 15 题 · 图 4-4-61', title: '空心管梁，求内径 d 的最大值',
  orig: '空心管梁受载如图 4-4-61 所示。已知 [σ] = 150 MPa，管外径 D = 60 mm，在保证安全的条件下，求内径 d 的最大值。',
  given: '左端固定铰链支座，距左端 250 mm 处 20 kN 向下，滚动支座距左端 400 mm，外伸端（再伸出 120 mm）作用逆时针力偶 1.2 kN·m；D = 60 mm，[σ] = 150 MPa', ask: '$d_{max}$',
  kp: ['t44-11', 't44-9', 't44-5'], sum: ['空心管最大内径', '$d_{max}$ = 38.8 mm（约 39 mm）'],
  variants: [{
    phn: PS, ph: [0, 1, 1, 3, 4], kst: { 1: ['t44-5'], 3: ['t44-11'] },
    svg() { return full({ L: 0.52, sup: [['pin', 0], ['roller', 0.4]], P: [[0.25, -20, '20 kN']], C: [[0.52, 1.2, '1.2 kN·m']], f: KN, rl: ['F_A', 'F_B'], rdx: [8, -8], dims: [[0, 0.25, '250'], [0.25, 0.4, '150'], [0.4, 0.52, '120']], pts: [['A', 0, -16, -10], ['C', 0.25, -12, 22], ['B', 0.4, 16, -12]] }, { rs: 1, noQ: 1, sm: 2, h: 40 }); },
    steps: [
      ['读题', 'A 为固定铰链支座，C 处 20 kN 向下，B 为滚动支座，外伸端受逆时针力偶 1.2 kN·m。圆管外径 60 mm。'],
      ['求约束力', '$$ΣM_A=0：F_B*0.4-20*0.25+1.2=0 ⇒ F_B=9.5 #t{kN}$$$$F_A=20-9.5=10.5 #t{kN}$$'],
      ['最大弯矩', '$M_C=10.5*0.25=2.625 #t{kN·m}$，$M_B=1.2 #t{kN·m}$，BD 段弯矩为常数 1.2 kN·m。$M_{max}=2.625$ kN·m，在 C 截面。'],
      ['强度条件', '$$W_z=#frac{πD^3}{32}(1-α^4)≥#frac{M_{max}}{[σ]}=#frac{2.625*10^6}{150}=1.75*10^4 #t{mm}^3$$$$1-α^4≥#frac{1.75*10^4}{2.121*10^4}=0.825，α≤0.647$$'],
      ['结论', '$$d≤0.647*60=38.8 #t{mm}$$内径最大约 38.8 mm。']
    ]
  }],
  write: ['$F_A=10.5 #t{kN}，M_{max}=M_C=10.5*0.25=2.625 #t{kN·m}$', '$#frac{π*60^3}{32}(1-α^4)≥#frac{2.625*10^6}{150}=1.75*10^4 #t{mm}^3$', '$α≤0.647，d_{max}=0.647*60=38.8 #t{mm}$'],
  rd: ['外伸段的力偶也参与约束力计算。', '$#frac{π*60^3}{32}$ = 2.121×10⁴ mm³。', ''],
  ans: '$d_{max}$ ≈ 38.8 mm（约 39 mm）。', pit: ['空心圆截面 $W_z=#frac{πD^3}{32}(1-α^4)$，不能用外圆的 $W_z$ 减内圆的 $W_z$。']
});

/* ---------- 第 16 题 ---------- */
reg({
  id: 'h44-16', nav: '16', short: '槽形铸铁梁校核', no: '第 16 题', tag: 'P310 · 第 16 题 · 图 4-4-62', title: '槽形截面铸铁外伸梁，校核拉、压强度',
  orig: '槽形铸铁梁受载如图 4-4-62 所示，槽形截面对中性轴 z 的惯性矩 $I_z=40*10^6 #t{mm}^4$，材料的许用拉应力 $[σ_+]$ = 40 MPa，许用压应力 $[σ_-]$ = 150 MPa。试校核此梁的强度。',
  given: 'A 为固定铰链支座，D 处 F = 30 kN（AD = 1 m），B 为滚动支座（DB = 1 m），外伸段 BC = 2 m 受 q = 15 kN/m；上边缘距中性轴 60 mm，下边缘 140 mm', ask: '校核强度',
  kp: ['t44-11', 't44-5'], sum: ['槽形铸铁梁', '$σ_{+max}$ = 45 MPa > $[σ_+]$，不安全'],
  variants: [{
    phn: ['读题', '求约束力', '作弯矩图', '强度校核', '结论'], ph: [0, 1, 2, 3, 4], kst: { 2: ['t44-5'], 3: ['t44-11'] },
    qz: { 3: ['B 截面弯矩为负，哪一侧受拉？', ['上边缘（距中性轴 60 mm）', '下边缘（140 mm）'], 0, '负弯矩使梁凸面向上，上边缘受拉。'] },
    svg() {
      const B = { L: 4, sup: [['pin', 0], ['roller', 2]], P: [[1, -30, 'F=30 kN']], Q: [[2, 4, -15, 'q']], f: KN, rl: ['F_A', 'F_B'], dims: [[0, 1, '1 m'], [1, 2, '1 m'], [2, 4, '2 m']], pts: [['A', 0, -16, -10], ['D', 1, -12, 22], ['B', 2, 16, 22], ['C', 4, 12, -8]] };
      let s = full(B, { rs: 1, noQ: 1, sm: 2, h: 40 });
      const cx = 170, k = 0.45, z = B.bot + 90;
      s += D.g(uSec(cx, z - 60 * k, 200, 200, 60, 40, k) + zAxis(cx - 70, cx + 80, z) + D.dim(cx + 66, z - 60 * k, cx + 66, z, '60', { off: -14 }) + D.dim(cx + 66, z, cx + 66, z + 140 * k, '140', { off: -16 }) + sigLin(cx + 200, z - 60 * k, z + 140 * k, 45, -105, 0.5, { lt: '45 MPa', lb: '105 MPa' }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '外伸梁：D 处 F = 30 kN，BC 段受 q = 15 kN/m。槽形截面开口向下，上边缘距中性轴 60 mm，下边缘 140 mm。'],
      ['求约束力', '$$ΣM_A=0：F_B*2-30*1-15*2*3=0 ⇒ F_B=60 #t{kN}$$$$F_A=30+30-60=0$$'],
      ['弯矩图', '$F_A=0$，AD 段弯矩为零；$M_D=0$，$M_B=-15*2*1=-30 #t{kN·m}$。全梁只有负弯矩，危险截面为 B。'],
      ['强度校核', 'B 截面上边缘受拉、下边缘受压：$$σ_{+max}=#frac{30*10^6*60}{40*10^6}=45 #t{MPa}>[σ_+]=40 #t{MPa}$$$$σ_{-max}=#frac{30*10^6*140}{40*10^6}=105 #t{MPa}<[σ_-]$$'],
      ['结论', '拉应力超过许用值，梁不安全。']
    ]
  }],
  write: ['$F_B=60 #t{kN}，F_A=0，M_B=-30 #t{kN·m}$', '$σ_{+max}=#frac{30*10^6*60}{40*10^6}=45 #t{MPa}>[σ_+]$', '$σ_{-max}=#frac{30*10^6*140}{40*10^6}=105 #t{MPa}<[σ_-]$', ['答：拉应力强度不够，梁不安全。']],
  rd: ['', '负弯矩，上边缘受拉。', '', ''],
  ans: '$σ_{+max}$ = 45 MPa > 40 MPa，不安全（$σ_{-max}$ = 105 MPa，满足）。', pit: ['负弯矩截面受拉边是上边缘，距中性轴 60 mm。']
});

/* ---------- 第 17 题 ---------- */
reg({
  id: 'h44-17', nav: '17', short: '轧辊最大轧制力', no: '第 17 题', tag: 'P310 · 第 17 题 · 图 4-4-63', title: '轧辊轴中部受均布轧制力，求所能承受的最大轧制力',
  orig: '轧辊轴如图 4-4-63 所示，直径 D = 280 mm，跨度 l = 1000 mm，a = 450 mm，b = 100 mm，轧辊轴材料的许用弯曲正应力 [σ] = 100 MPa。求轧辊轴所能承受的最大轧制力。',
  given: 'D = 280 mm，l = 1000 mm，a = 450 mm，b = 100 mm（中部轧制长度），[σ] = 100 MPa', ask: '最大轧制力 F = qb',
  kp: ['t44-11', 't44-2'], sum: ['最大轧制力', '$F_{max}$ = 907 kN'],
  variants: [{
    phn: PS, ph: [0, 1, 2, 3, 4], kst: { 1: ['t44-2'], 3: ['t44-11'] },
    svg() { return full({ L: 1, sup: [['pin', 0], ['roller', 1]], Q: [[0.45, 0.55, -10, 'q']], f: [sy('F'), v => (+Math.abs(v).toFixed(4)) + 'F·m'], rl: ['F_A', 'F_B'], dims: [[0, 0.45, 'a'], [0.45, 0.55, 'b'], [0.55, 1, 'a']] }, { rs: 1, noQ: 1, sm: 1, h: 40, gap: 16, om: { skip: x => Math.abs(x - 0.5) > 0.01 } }); },
    steps: [
      ['读题', '轧辊轴简化为简支梁，轧制力在中部 b = 100 mm 内均匀分布，合力 F = qb。'],
      ['最大弯矩', '$F_A=F_B=#frac{F}{2}$。跨中弯矩最大：$$M_{max}=#frac{F}{2}(a+#frac{b}{2})-#frac{F}{2}·#frac{b}{4}=#frac{F}{2}(a+#frac{b}{4})=237.5F （#t{N·mm}）$$'],
      ['抗弯截面系数', '$$W_z=#frac{πD^3}{32}=#frac{π*280^3}{32}=2.155*10^6 #t{mm}^3$$'],
      ['强度条件', '$$237.5F≤[σ]W_z=100*2.155*10^6$$$$F≤9.07*10^5 #t{N}$$'],
      ['结论', '最大轧制力约 907 kN。']
    ]
  }],
  write: ['$M_{max}=#frac{F}{2}(a+#frac{b}{4})=#frac{F}{2}*475=237.5F$', '$W_z=#frac{π*280^3}{32}=2.155*10^6 #t{mm}^3$', '$237.5F≤100*2.155*10^6，F≤907 #t{kN}$'],
  rd: ['左半个均布载荷合力 F/2，作用在距跨中 b/4 处。', '', ''],
  ans: '最大轧制力 $F_{max}$ ≈ 907 kN。', pit: ['不要把均布载荷当作跨中集中力，那样会低估承载力。']
});

/* ---------- 第 18 题 ---------- */
reg({
  id: 'h44-18', nav: '18', short: '20b 工字钢 [F]', no: '第 18 题', tag: 'P310 · 第 18 题 · 图 4-4-64', title: '20b 工字钢外伸梁，求最大许用载荷',
  orig: '由工字钢 20b 制成的外伸梁如图 4-4-64 所示，在外伸梁 C 处作用集中载荷 F，已知材料的许用应力 [σ] = 100 MPa，外伸部分长度为 2 m，求最大许用载荷 [F]。',
  given: '全长 10 m，AB = 8 m，外伸 BC = 2 m，F 作用于 C；20b 工字钢，[σ] = 100 MPa', ask: '[F]',
  kp: ['t44-11'], sum: ['20b 外伸梁 [F]', '[F] = 12.5 kN'],
  variants: [{
    phn: PS, ph: [0, 1, 2, 3, 4], kst: { 3: ['t44-11'] },
    svg() { return full({ L: 10, sup: [['pin', 0], ['roller', 8]], P: [[10, -1, 'F']], f: [sy('F'), v => sy('F')(v) + '·m'], rl: ['F_A', 'F_B'], dims: [[0, 8, '8 m'], [8, 10, '2 m']], pts: [['A', 0, -16, -10], ['B', 8, 14, -12], ['C', 10, 12, 20]] }, { rs: 1, noQ: 1, sm: 1, h: 40 }); },
    steps: [
      ['读题', '外伸梁 AB = 8 m，外伸端 C 受 F，BC = 2 m。工字钢截面对称于中性轴。'],
      ['最大弯矩', '取外伸段：$$|M|_{max}=|M_B|=2F$$'],
      ['查型钢表', '20b 工字钢：$W_z$ = 250 cm³ = 2.5×10⁵ mm³。'],
      ['强度条件', '$$#frac{2F*10^3}{2.5*10^5}≤100$$$$F≤1.25*10^4 #t{N}$$（F 以 N 计，力臂 2×10³ mm）'],
      ['结论', '[F] = 12.5 kN。']
    ]
  }],
  write: ['$|M|_{max}=2F$', ['查表：20b 工字钢 $W_z$ = 250 cm³。'], '$σ_{max}=#frac{2F*10^3}{250*10^3}≤100，F≤12.5*10^3 #t{N}$', ['答：[F] = 12.5 kN。']],
  rd: ['外伸段只有 F。', '型钢表中 $W_x$ 即 $W_z$。', '力臂 2 m = 2×10³ mm。', ''],
  ans: '[F] = 12.5 kN。', pit: ['型钢表 $W_x$ 单位为 cm³，换算为 mm³ 乘 10³。']
});

/* ---------- 第 19 题：积分常数的条件 ---------- */
const v19 = (label, fig, st, wr, ans) => ({ label, phn: ['读题', '分段', '写条件'], ph: [0, 1, 2], kst: { 1: ['t44-12'] }, svg: fig, steps: st, write: wr, ans });
reg({
  id: 'h44-19', nav: '19', short: '积分常数的条件', no: '第 19 题', tag: 'P311 · 第 19 题 · 图 4-4-65', title: '写出各梁用积分法求变形时确定积分常数的条件',
  orig: '写出如图 4-4-65 所示各梁用积分法求变形时确定积分常数的条件，其中图 c 中 BC 杆的抗拉刚度为 EA，图 d 中弹性支座 B 处弹簧的刚度系数为 k（N/m）。梁的抗弯刚度 EI 均为常量。',
  given: '各梁见图，EI 为常量', ask: '边界条件和连续条件', kp: ['t44-12'],
  sum: ['积分常数条件', 'a）$y_A=0$，$y_B=0$，A 处连续；b）$y_A=y_B=0$，A、B 处连续；c）$y_A=0$，$y_B=-#frac{qll_1}{2EA}$；d）$y_A=0$，$y_B=-#frac{ql}{2k}$'],
  variants: [
    v19('a', () => beamFig({ L: 3, sup: [['roller', 1], ['pin', 3]], P: [[0, -1, 'F']], dims: [[0, 1, 'a'], [1, 3, 'l']], pts: [['A', 1, 14, -12], ['B', 3, 14, -12]], s: 130 }, { rs: -1 }),
      [['读题', '外伸梁：自由端受 F，A 为滚动支座（距自由端 a），B 为固定铰链支座，AB = l。'], ['分段', '以自由端为原点。F 作用点到 A、A 到 B 两段弯矩方程不同，分两段积分，共 4 个积分常数。'], ['条件', '边界条件：x = a 时 $y_1=0$、$y_2=0$；x = a + l 时 $y_2=0$。<br>连续条件：x = a 时 $θ_1=θ_2$。共 4 个。']],
      [['a）x = a：$y_1=y_2=0$，$θ_1=θ_2$；x = a + l：$y_2=0$。']], 'a）$y_{1}(a)=y_2(a)=0$，$θ_1(a)=θ_2(a)$，$y_2(a+l)=0$。'),
    v19('b', () => beamFig({ L: 4, sup: [['roller', 1], ['pin', 3]], Q: [[1, 3, -1]], dims: [[0, 1, 'a'], [1, 3, 'l'], [3, 4, 'a']], pts: [['A', 1, -14, -12], ['B', 3, 14, -12]], s: 100 }, { rs: -1 }),
      [['读题', '两端外伸梁，支座 A、B 之间受均布载荷 q，两外伸段各长 a。'], ['分段', '左外伸段、AB 段、右外伸段弯矩方程不同，分三段积分，共 6 个积分常数。'], ['条件', '边界条件：A 处 $y_1=y_2=0$，B 处 $y_2=y_3=0$。<br>连续条件：A 处 $θ_1=θ_2$，B 处 $θ_2=θ_3$。共 6 个。']],
      [['b）x = a：$y_1=y_2=0$，$θ_1=θ_2$；x = a + l：$y_2=y_3=0$，$θ_2=θ_3$。']], 'b）A 处 $y_1=y_2=0$、$θ_1=θ_2$；B 处 $y_2=y_3=0$、$θ_2=θ_3$。'),
    v19('c', () => { const B = { L: 1, sup: [['pin', 0]], R: [[0, 0]], RC: [], Q: [[0, 1, -1]], dims: [[0, 1, 'l']], pts: [['A', 0, -16, -10], ['B', 1, 16, 22]], s: 300 }; let s = beamFig(B, { rs: -1 }); const X = BX(B, 1); return s + D.ln(X, 70, X, -40, 'ln') + D.pin(X, 70) + D.hatch(X - 20, -40, X + 20, -40, -1) + D.txt(X + 14, -24, 'C') + D.dim(X + 40, 70, X + 40, -40, 'l_1', { off: -14 }); },
      [['读题', '简支梁 AB 受均布载荷 q，A 为固定铰链支座，B 端由拉杆 BC 吊住，拉杆长 $l_1$，抗拉刚度 EA。'], ['分段', '全梁一段，2 个积分常数。拉杆拉力 $F_{BC}=#frac{ql}{2}$，伸长 $Δl=#frac{F_{BC}l_1}{EA}$，B 点随之下移。'], ['条件', '$$x=0：y_A=0$$$$x=l：y_B=-Δl=-#frac{qll_1}{2EA}$$']],
      [['c）x = 0：$y_A=0$；x = l：$y_B=-#frac{qll_1}{2EA}$。']], 'c）$y_A=0$，$y_B=-#frac{qll_1}{2EA}$。'),
    v19('d', () => { const B = { L: 1, sup: [['pin', 0]], R: [[0, 0]], RC: [], Q: [[0, 1, -1]], dims: [[0, 1, 'l']], pts: [['A', 0, -16, -10], ['B', 1, 16, -10]], s: 300 }; let s = beamFig(B, { rs: -1 }); const X = BX(B, 1); let d = `M${X},75`; for (let i = 0; i < 6; i++) d += ` L${X + (i % 2 ? -8 : 8)},${80 + i * 6}`; return s + `<path d="${d} L${X},116" class="ln"/>` + D.hatch(X - 20, 116, X + 20, 116, 1) + D.txt(X + 22, 104, 'k', 'pt', { a: 'start' }); },
      [['读题', '梁 AB 受均布载荷 q，A 为固定铰链支座，B 端支在刚度系数为 k 的弹簧上。'], ['分段', '全梁一段，2 个积分常数。弹簧受压力 $F_B=#frac{ql}{2}$，压缩量 $#frac{F_B}{k}$。'], ['条件', '$$x=0：y_A=0$$$$x=l：y_B=-#frac{F_B}{k}=-#frac{ql}{2k}$$']],
      [['d）x = 0：$y_A=0$；x = l：$y_B=-#frac{ql}{2k}$。']], 'd）$y_A=0$，$y_B=-#frac{ql}{2k}$。')
  ],
  pit: ['积分常数个数 = 2 × 分段数，条件数必须与之相等。', '弹性支座、拉杆支承处挠度不为零，等于其变形量。']
});

/* ---------- 第 20 题：叠加法求挠度 ---------- */
reg({
  id: 'h44-20', nav: '20', short: '叠加法求 C 点挠度', no: '第 20 题', tag: 'P311 · 第 20 题 · 图 4-4-66', title: '用叠加法求等截面梁 C 点的挠度',
  orig: '用叠加法求图 4-4-66 所示等直截面梁 C 点的挠度。设抗弯刚度 EI 为常数。', given: 'a）悬臂梁 AB = BC = a，B、C 处各受 F 向下；b）简支梁跨度 2a，全梁 q 向下，B 端顺时针力偶 $M=qa^2$，C 为跨中', ask: '$y_C$',
  kp: ['t44-13'], sum: ['叠加法 $y_C$', 'a）$y_C=-#frac{7Fa^3}{2EI}$；b）$y_C=#frac{qa^4}{24EI}$（向上）'],
  variants: [{
    label: 'a', phn: ['读题', '分解载荷', '查表', '叠加'], ph: [0, 1, 2, 2, 3], kst: { 1: ['t44-13'] },
    qz: { 3: ['B 处的 F 单独作用时，C 点挠度怎样求？', ['$y_B+θ_B·a$', '只取 $y_B$'], 0, 'BC 段无载荷，保持直线，随 B 截面平移并转动。'] },
    svg() {
      const A = [60, 90], s0 = 150, X = x => A[0] + x * s0, amp = 70, yv = x => A[1] + amp * (x <= 1 ? x * x * (9 - x) : 0) / 14;
      let r = D.wall(A[0], A[1] - 40, A[1] + 40, 1) + D.rod([A, [X(2), A[1]]]) + D.ai(X(1), A[1] - 5, 44, 270, { g: 0, l: 'F', lp: [X(1) + 8, A[1] - 34], la: 'start' }) + D.ai(X(2), A[1] - 5, 44, 270, { g: 0, l: 'F', lp: [X(2) + 8, A[1] - 34], la: 'start' });
      r += D.txt(A[0] + 14, A[1] - 12, 'A') + D.txt(X(1) - 12, A[1] + 22, 'B') + D.txt(X(2) - 12, A[1] + 22, 'C') + D.dim(X(0), A[1] + 60, X(1), A[1] + 60, 'a', { off: 13 }) + D.dim(X(1), A[1] + 60, X(2), A[1] + 60, 'a', { off: 13 });
      const y1 = x => A[1] + 150 + 50 * x * x * (6 - x) / 16, y2 = x => A[1] + 150 + 50 * (x <= 1 ? x * x * (3 - x) : 2 + 3 * (x - 1)) / 16 * 1;
      r += D.g(D.ln(X(0), A[1] + 150, X(2), A[1] + 150, 'dsh') + curve(x => [X(x), y1(x)], 0, 2, 40, 'ln') + D.note(X(2) + 8, y1(2), 'C 处 F 单独作用', { a: 'start' }), { s: 1 });
      r += D.g(D.ln(X(0), A[1] + 260, X(2), A[1] + 260, 'dsh') + curve(x => [X(x), y2(x) + 110], 0, 2, 40, 'ln') + D.note(X(2) + 8, y2(2) + 110, 'B 处 F 单独作用', { a: 'start' }), { s: 1 });
      return r;
    },
    steps: [
      ['读题', '悬臂梁 A 端固定，B（距 A 为 a）和自由端 C（距 A 为 2a）各受向下的 F。'],
      ['分解载荷', '拆成 C 处 F 单独作用和 B 处 F 单独作用两种情况。'],
      ['C 处的 F', '悬臂梁长 2a、自由端受力：$$y_{C1}=-#frac{F(2a)^3}{3EI}=-#frac{8Fa^3}{3EI}$$'],
      ['B 处的 F', '$y_B=-#frac{Fa^3}{3EI}$，$θ_B=-#frac{Fa^2}{2EI}$。BC 段无载荷保持直线：$$y_{C2}=y_B+θ_B·a=-#frac{5Fa^3}{6EI}$$'],
      ['叠加', '$$y_C=y_{C1}+y_{C2}=-#frac{8Fa^3}{3EI}-#frac{5Fa^3}{6EI}=-#frac{7Fa^3}{2EI}$$负号表示向下。']
    ],
    write: ['$y_{C1}=-#frac{F(2a)^3}{3EI}=-#frac{8Fa^3}{3EI}$', '$y_{C2}=y_B+θ_Ba=-#frac{Fa^3}{3EI}-#frac{Fa^2}{2EI}a=-#frac{5Fa^3}{6EI}$', '$y_C=-#frac{7Fa^3}{2EI}$（向下）'],
    rd: ['表中悬臂梁自由端挠度 $#frac{Fl^3}{3EI}$，l 取 2a。', 'BC 段是直线，C 点挠度等于 B 点挠度加转角引起的位移。', ''],
    ans: 'a）$y_C=-#frac{7Fa^3}{2EI}$（向下）。'
  }, {
    label: 'b', phn: ['读题', '分解载荷', '查表', '叠加'], ph: [0, 1, 2, 2, 3], kst: { 1: ['t44-13'] },
    svg() { return beamFig({ L: 2, sup: [['pin', 0], ['roller', 2]], Q: [[0, 2, -1, 'q']], C: [[2, -1, 'M=qa²']], dims: [[0, 1, 'a'], [1, 2, 'a']], pts: [['A', 0, -16, -10], ['C', 1, 12, 22], ['B', 2, 16, 26]], s: 150 }, { rs: -1 }); },
    steps: [
      ['读题', '简支梁跨度 l = 2a，全梁受向下均布载荷 q，B 端作用顺时针力偶 $M=qa^2$，C 为跨中。'],
      ['分解载荷', '拆成 q 单独作用和 M 单独作用。'],
      ['q 单独作用', '$$y_{Cq}=-#frac{5ql^4}{384EI}=-#frac{5q(2a)^4}{384EI}=-#frac{5qa^4}{24EI}$$'],
      ['M 单独作用', 'B 端顺时针力偶使梁全长受负弯矩，梁向上弯，跨中挠度：$$y_{CM}=#frac{Ml^2}{16EI}=#frac{qa^2(2a)^2}{16EI}=#frac{qa^4}{4EI}$$'],
      ['叠加', '$$y_C=-#frac{5qa^4}{24EI}+#frac{qa^4}{4EI}=#frac{qa^4}{24EI}$$正号表示向上。']
    ],
    write: ['$y_{Cq}=-#frac{5q(2a)^4}{384EI}=-#frac{5qa^4}{24EI}$', '$y_{CM}=#frac{qa^2(2a)^2}{16EI}=#frac{qa^4}{4EI}$', '$y_C=#frac{qa^4}{24EI}$（向上）'],
    rd: ['跨度是 2a，不是 a。', '力偶引起的跨中挠度方向按变形判断：负弯矩，梁上拱。', ''],
    ans: 'b）$y_C=#frac{qa^4}{24EI}$（向上）。'
  }],
  pit: ['叠加时注意各项挠度的正负号。']
});
})();
