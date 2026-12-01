/* ================= 模块四 任务一 轴向拉伸与压缩：知识点、例题、作业 ================= */
(() => {
taskDesc('t41', '外力作用线与杆轴线重合，杆沿轴线伸长或缩短。用截面法求轴力，横截面上正应力 $σ=#frac{F_N}{A}$，强度条件 $σ_{max}≤[σ]$。');

/* ---------- 本任务的绘图辅助 ---------- */
const DIA = 'fill:color-mix(in srgb,var(--res) 12%,transparent);stroke:var(--res);stroke-width:1.6';
const HAT = 'stroke:var(--res);stroke-width:.7;opacity:.55';
const SEC = 'fill:color-mix(in srgb,var(--geo) 35%,transparent);stroke:var(--ink);stroke-width:1.3';
const fx = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d).replace('-', '−');
// 下标文字（σ、τ 等 lab() 不处理的字母）
const SB = (b, s) => `${b}<tspan class="sb" dy="5" style="font-size:12px">${s}</tspan><tspan dy="-5">​</tspan>`;
const stx = (x, y, b, s, o = {}) => `<text x="${f(x)}" y="${f(y)}" class="${o.cls || 'nt'}${o.c ? ' ' + o.c : ''}" text-anchor="${o.a || 'middle'}"${at(o)}>${SB(b, s)}</text>`;
// 杆段（矩形）
const rect = (x1, x2, y, h, o = {}) => `<rect x="${f(x1)}" y="${f(y - h / 2)}" width="${f(x2 - x1)}" height="${f(h)}" class="body"${o.st ? ` style="${o.st}"` : ''}${at(o)}/>`;
// 轴线（点划线）
const axl = (x1, x2, y, o = {}) => D.ln(x1, y, x2, y, 'dd', o);
// 截面线 m-m
const cut = (x, y, h, n, o = {}) => D.g(D.ln(x, y - h / 2 - 12, x, y + h / 2 + 12, 'cut') + (n ? D.note(x + 5, y - h / 2 - 14, n, { a: 'start' }) + D.note(x + 5, y + h / 2 + 24, n, { a: 'start' }) : ''), o);
// 轴向力：F > 0 向右；tip 为 1 时箭头尖在点上（默认向左的力尖在点上）
function ld(x, y, F, lb, o = {}) {
  const L = o.len || 50, tip = o.tip != null ? o.tip : F < 0, dx = F > 0 ? 1 : -1;
  const x1 = tip ? x - dx * L : x, x2 = tip ? x : x + dx * L, mx = (x1 + x2) / 2, ly = o.ly != null ? o.ly : y - (o.bh || 34) / 2 - 8;
  const a = Object.assign({ c: 'k' }, o); ['len', 'tip', 'bh', 'ly'].forEach(k => delete a[k]);
  if (/^[\d−-]/.test(lb)) { a.v = lb; a.vp = [mx, ly]; } else if (lb) { a.l = lb; a.lp = [mx, ly]; }
  return D.arrow(x1, y, x2, y, a);
}
// 轴力图：segs = [[x1, x2, N, 标注], ...]，y0 基线，sc 每单位多少像素
function sign(x, y, pos) { return `<circle cx="${f(x)}" cy="${f(y)}" r="8" style="fill:var(--card);stroke:var(--res);stroke-width:1.2"/><text x="${f(x)}" y="${f(y + 4.5)}" class="nt r" text-anchor="middle">${pos ? '+' : '−'}</text>`; }
function nDia(segs, y0, sc, o = {}) {
  const xa = segs[0][0], xb = segs[segs.length - 1][1], u = o.unit || 'kN';
  const hi = Math.max(0, ...segs.map(g => g[2])) * sc, lo = Math.min(0, ...segs.map(g => g[2])) * sc;
  let s = D.arrow(xa, y0, xb + 28, y0, { c: 'ax', h: 9, w: 4, l: 'x', lp: [xb + 36, y0 + 5] }) + D.arrow(xa, y0 - lo + 10, xa, y0 - hi - 26, { c: 'ax', h: 9, w: 4, l: o.lab || 'F_N', lp: [xa - 20, y0 - hi - 18] });
  let d = `M${f(xa)},${y0}`;
  segs.forEach(([x1, x2, N]) => { d += ` L${f(x1)},${f(y0 - N * sc)} L${f(x2)},${f(y0 - N * sc)}`; });
  s += `<path d="${d} L${f(xb)},${y0} Z" style="${DIA}"/>`;
  segs.forEach(([x1, x2, N, t], i) => {
    const yN = y0 - N * sc, m = (x1 + x2) / 2;
    for (let x = x1 + 6; x < x2 - 2; x += 9) s += `<line x1="${f(x)}" y1="${y0}" x2="${f(x)}" y2="${f(yN)}" style="${HAT}"/>`;
    if (!N) return;
    s += Math.abs(N * sc) >= 22 ? sign(m, (y0 + yN) / 2, N > 0) : sign(m, N > 0 ? y0 + 13 : y0 - 13, N > 0);
    const show = t != null ? t !== '' : (i === 0 || segs[i - 1][2] !== N);
    if (show) s += D.note(m, N > 0 ? yN - 7 : yN + 17, t != null ? t : fx(Math.abs(N), 2) + ' ' + u, { c: 'r' });
  });
  return D.g(s, o);
}
// 竖直杆的轴力图：segs = [[y1, y2, N, 标注]]，x0 基线，负值画在左侧
function nDiaV(segs, x0, sc, o = {}) {
  const ya = segs[0][0], yb = segs[segs.length - 1][1];
  let s = D.ln(x0, ya - 10, x0, yb + 10, 'ln', {}) + D.arrow(x0, ya - 24, x0 + 46, ya - 24, { c: 'ax', h: 9, w: 4, l: 'F_N', lp: [x0 + 62, ya - 19] });
  let d = `M${x0},${f(ya)}`;
  segs.forEach(([y1, y2, N]) => { d += ` L${f(x0 + N * sc)},${f(y1)} L${f(x0 + N * sc)},${f(y2)}`; });
  s += `<path d="${d} L${x0},${f(yb)} Z" style="${DIA}"/>`;
  segs.forEach(([y1, y2, N, t]) => {
    const xN = x0 + N * sc, m = (y1 + y2) / 2;
    for (let y = y1 + 6; y < y2 - 2; y += 9) s += `<line x1="${x0}" y1="${f(y)}" x2="${f(xN)}" y2="${f(y)}" style="${HAT}"/>`;
    s += sign((x0 + xN) / 2, m, N > 0) + D.note(xN + (N > 0 ? 8 : -8), m + 4, t, { c: 'r', a: N > 0 ? 'start' : 'end' });
  });
  return D.g(s, o);
}
// 应力-应变坐标系
function sAxes(ox, oy, W, H, lx = 'ε', ly = 'σ') {
  return D.arrow(ox, oy, ox + W, oy, { c: 'ax', h: 9, w: 4, l: lx, lp: [ox + W + 10, oy + 5] }) + D.arrow(ox, oy, ox, oy - H, { c: 'ax', h: 9, w: 4, l: ly, lp: [ox - 12, oy - H + 8] }) + D.note(ox - 10, oy + 16, 'O');
}
const pth = (fn, e0, e1, X, Y, n = 80) => { let d = ''; for (let i = 0; i <= n; i++) { const e = e0 + (e1 - e0) * i / n; d += (i ? ' L' : 'M') + f(X(e)) + ',' + f(Y(fn(e))); } return d; };
// 低碳钢拉伸 σ-ε 曲线（示意）：ε 取 0～0.85，σ 取 0～1
const EP = 0.05, SP = 0.42, EB = 0.056, EY = 0.07, EC = 0.2, ED = 0.62, EE = 0.85, SS = 0.485;
function sgSteel(e) {
  if (e <= EP) return SP * e / EP;
  if (e <= EY) return SP + 0.095 * Math.sin((e - EP) / (EY - EP) * Math.PI / 2);
  if (e <= EC) return 0.5 + 0.015 * Math.cos((e - EY) * 150);
  if (e <= ED) return 0.515 + 0.445 * Math.sin((e - EC) / (ED - EC) * Math.PI / 2);
  return 0.96 - 0.24 * ((e - ED) / (EE - ED)) ** 2;
}
// 左侧竖向标注：从 ε 轴量到某一应力水平
const lev = (x, oy, y, b, sb, o = {}) => D.arrow(x, oy, x, y, { c: 'g', h: 8, w: 3 }) + stx(x - 4, (oy + y) / 2 + 5, b, sb, Object.assign({ a: 'end' }, o));
const stageOf = e => e <= EY ? 0 : e <= EC ? 1 : e <= ED ? 2 : 3;
// 双圆环截面
const ring = (cx, cy, R, r, o = {}) => `<path d="M${cx - R},${cy} a${R},${R} 0 1 0 ${2 * R},0 a${R},${R} 0 1 0 ${-2 * R},0 Z M${cx - r},${cy} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z" style="${SEC};fill-rule:evenodd"${at(o)}/>`;

/* ================= 知识点 ================= */
kp({
  id: 't41-1', task: 't41', title: '轴向拉伸与压缩的概念',
  sum: '受力特点：外力的作用线与杆件轴线重合；变形特点：杆件沿轴线伸长或缩短。',
  how: '二力杆、液压缸活塞杆、千斤顶螺杆都是拉压杆。外力背离杆端为拉伸，指向杆端为压缩。',
  w(el) {
    sliderW(el, '0 0 460 170', [{ k: 'F', label: '外力 F', min: -40, max: 40, step: 1, val: 25, fmt: v => (v > 0 ? '拉 ' : v < 0 ? '压 ' : '') + Math.abs(v) + ' kN' }], P => {
      const y = 85, L = 260 + P.F * 1.2, h = 40 - P.F * 0.25, x1 = 230 - L / 2, x2 = 230 + L / 2;
      let s = `<rect x="100" y="${y - 20}" width="260" height="40" class="dsh"/>` + rect(x1, x2, y, h) + axl(40, 420, y);
      if (P.F) s += ld(x1, y, -P.F, 'F', { tip: P.F < 0 ? 1 : 0, len: 30 + Math.abs(P.F), bh: h }) + ld(x2, y, P.F, 'F', { tip: P.F < 0 ? 1 : 0, len: 30 + Math.abs(P.F), bh: h });
      return [s, P.F ? `作用线沿轴线，${P.F > 0 ? '<b>拉伸</b>：杆沿轴线伸长，横向变细' : '<b>压缩</b>：杆沿轴线缩短，横向变粗'}（虚线为原形，变形已放大）。` : '不受力，杆保持原长。'];
    });
  }
});
kp({
  id: 't41-2', task: 't41', title: '截面法与轴力',
  sum: '截面法三步：截开、代替、平衡。拉压杆横截面上的内力沿轴线，称为轴力 $F_N$；拉为正，压为负。',
  how: '截面上的轴力一律按拉力（背离截面）假设，算得负值即为压力。取左段或右段，结果相同。',
  w(el) {
    const LD = [[50, 14, 'F_D'], [190, -20, 'F_3'], [310, -10, 'F_2'], [430, 16, 'F_1']];
    sliderW(el, '0 0 480 200', [
      { k: 'x', label: '截面位置', min: 0.04, max: 0.96, step: 0.01, val: 0.5, fmt: v => Math.round(v * 100) + '%' },
      { k: 'p', label: '研究对象', min: 0, max: 1, step: 1, val: 1, fmt: v => v ? '右段' : '左段' }
    ], P => {
      const y = 90, h = 34; let xc = 50 + P.x * 380;
      LD.forEach(g => { if (g[1] < 0 && xc > g[0] - 36 && xc < g[0] + 6) xc = xc < g[0] - 15 ? g[0] - 36 : g[0] + 6; else if (Math.abs(xc - g[0]) < 6) xc = g[0] + 6; });
      const L = LD.filter(g => P.p ? g[0] > xc : g[0] < xc), sum = L.reduce((a, g) => a + g[1], 0), N = P.p ? sum : -sum;
      let s = rect(50, 430, y, h, { st: 'opacity:.25' }) + (P.p ? rect(xc, 430, y, h) : rect(50, xc, y, h)) + axl(30, 460, y) + cut(xc, y, h, '');
      LD.forEach(([x, F, l], i) => { const on = P.p ? x > xc : x < xc; s += ld(x, y, F, l, { tip: i === 0 ? 1 : 0, len: 30, c: on ? 'k' : 'g' }); });
      s += ld(xc, y, P.p ? -1 : 1, 'F_N', { tip: 0, c: 'u', ly: y + 36 });
      const terms = L.map((g, i) => i ? (g[1] > 0 ? ' + ' : ' − ') + Math.abs(g[1]) : (g[1] < 0 ? '−' : '') + Math.abs(g[1])).join('') || '0';
      return [s, `取${P.p ? '右' : '左'}段，$F_N$ 按拉力假设。$ΣF_x=0$：${P.p ? `$F_N$ = ${terms}` : `${terms} + $F_N$ = 0`}<br>$F_N$ = <b>${fx(N)} kN</b>，${N > 0 ? '拉力' : N < 0 ? '压力' : '零'}`];
    });
  }
});
kp({
  id: 't41-3', task: 't41', title: '轴力图',
  sum: '以 x 表示横截面位置、$F_N$ 表示该截面的轴力画出的图形。正值画在 x 轴上方，负值画在下方，标 ⊕ ⊖。',
  how: '以集中力作用点为界分段，每段轴力为常数；集中力作用处轴力图突变，突变值等于该集中力。',
  w(el) {
    sliderW(el, '0 0 480 300', [
      { k: 'a', label: '<i>F</i><sub>2</sub>（向右为正）', min: -20, max: 20, step: 1, val: -10, fmt: v => v + ' kN' },
      { k: 'b', label: '<i>F</i><sub>1</sub>（向右为正）', min: -20, max: 20, step: 1, val: 16, fmt: v => v + ' kN' }
    ], P => {
      const y = 60, h = 34, A = 60, C = 200, B = 320, E = 440, N3 = P.b, N2 = P.b + P.a, N1 = P.b + P.a - 20;
      let s = D.wall(A, y - 34, y + 34, 1) + rect(A, E, y, h) + axl(A, E + 20, y) + ld(C, y, -20, '20 kN');
      if (P.a) s += ld(B, y, P.a, `${Math.abs(P.a)} kN`);
      if (P.b) s += ld(E, y, P.b, `${Math.abs(P.b)} kN`, { tip: P.b < 0 ? 1 : 0 });
      s += D.txt(C, y + 36, 'C') + D.txt(B, y + 36, 'B') + D.txt(E, y + 36, 'A');
      s += nDia([[A, C, N1], [C, B, N2], [B, E, N3]], 200, 1.8);
      const mx = Math.max(Math.abs(N1), Math.abs(N2), Math.abs(N3));
      return [s, `从右往左取右段：AB 段 ${fx(N3)} kN，BC 段 ${fx(N2)} kN，CD 段 ${fx(N1)} kN。<br>B 处突变 ${Math.abs(P.a)} kN，C 处突变 20 kN；$|F_N|_{max}$ = <b>${mx} kN</b>`];
    });
  }
});
kp({
  id: 't41-4', task: 't41', title: '应力与横截面上的正应力',
  sum: '应力是内力在截面上的分布集度。垂直于截面的分量为正应力 σ，相切的分量为切应力 τ。拉压杆横截面上只有正应力，均匀分布：$σ=#frac{F_N}{A}$。',
  how: '依据平面假设：变形后横截面仍为平面且垂直于轴线。1 MPa = 1 N/mm²，轴力用 N、面积用 mm²，算出即为 MPa。拉应力为正，压应力为负。',
  w(el) {
    sliderW(el, '0 0 480 220', [
      { k: 'F', label: '轴力 <i>F</i><sub>N</sub>', min: 10, max: 60, step: 1, val: 30, fmt: v => v + ' kN' },
      { k: 'A', label: '横截面面积 A', min: 150, max: 600, step: 10, val: 300, fmt: v => v + ' mm²' }
    ], P => {
      const y = 100, h = 20 + P.A / 6, sg = P.F * 1000 / P.A, xc = 300, n = Math.max(4, Math.round(h / 14)), L = 8 + sg * 0.35;
      let s = rect(60, xc, y, h) + axl(40, xc + 120, y) + ld(60, y, -P.F, 'F', { tip: 0, len: 30 + P.F * 0.6, bh: h });
      [120, 180, 240].forEach(x => { s += D.ln(x, y - h / 2, x, y + h / 2, 'dsh'); });
      for (let i = 0; i <= n; i++) { const yy = y - h / 2 + h * i / n; s += D.arrow(xc, yy, xc + L, yy, { c: 'r', h: 7, w: 3 }); }
      s += `<text x="${f(xc + L + 10)}" y="${f(y - h / 2 - 4)}" class="lb" style="fill:var(--res)">σ</text>`;
      return [s, `各纵向纤维伸长相同，应力均匀分布。<br>$σ=#frac{F_N}{A}$ = ${P.F}×10³ / ${P.A} = <b>${fx(sg)} MPa</b>`];
    });
  }
});
kp({
  id: 't41-5', task: 't41', title: '斜截面上的应力',
  sum: '与横截面成 α 角的斜截面上：$σ_α=σcos^2α$，$τ_α=#frac{σ}{2}sin2α$。',
  how: 'α 自 x 轴逆时针转到截面外法线为正。α = 0 时 $σ_{max}=σ$，发生在横截面上；α = 45° 时 $τ_{max}=#frac{σ}{2}$。',
  w(el) {
    sliderW(el, '0 0 640 260', [{ k: 'a', label: '斜截面角 α', min: 0, max: 75, step: 1, val: 30, fmt: v => v + '°' }], P => {
      const a = P.a, ta = Math.tan(a * RAD), M = [250, 130], hh = 50, top = [M[0] - hh * ta, M[1] - hh], bot = [M[0] + hh * ta, M[1] + hh];
      const sa = 100 * Math.cos(a * RAD) ** 2, tau = 50 * Math.sin(2 * a * RAD), k = 0.9;
      let s = `<path d="M40,${M[1] - hh} L${f(top[0])},${f(top[1])} L${f(bot[0])},${f(bot[1])} L40,${M[1] + hh} Z" class="body"/>` + axl(20, 400, M[1]) + ld(40, M[1], -1, 'F', { tip: 0, len: 40, bh: 100 });
      s += D.ln(...pol(...M, 70, a), ...M, 'dsh') + (a > 3 ? D.arc(...M, 34, 0, a, 'α', { lo: 12 }) : '') + D.txt(M[0] - 10, M[1] + 20, 'M');
      if (a >= 6) s += D.arrow(...M, ...pol(...M, 100 * Math.cos(a * RAD) * k, 0), { c: 'g', dash: 1, l: SB('p', 'α'), lp: pol(...M, 100 * Math.cos(a * RAD) * k + 18, 6) });
      if (sa > 2) s += D.arrow(...M, ...pol(...M, sa * k, a), { c: 'r', l: SB('σ', 'α'), lp: pol(...M, sa * k + 20, a + 6) });
      if (tau > 2) s += D.arrow(...M, ...pol(...M, tau * k * 1.4, a - 90), { c: 'u', l: SB('τ', 'α'), lp: pol(...M, tau * k * 1.4 + 20, a - 100) });
      // 右侧曲线：σα/σ 与 τα/σ 随 α 变化
      const ox = 440, oy = 210, W = 160, H = 150, X = e => ox + e / 90 * W, Y = v => oy - v * H;
      s += sAxes(ox, oy, W + 24, H + 26, 'α', '') + `<path d="${pth(e => Math.cos(e * RAD) ** 2, 0, 90, X, Y)}" style="stroke:var(--res);stroke-width:2;fill:none"/><path d="${pth(e => Math.sin(2 * e * RAD) / 2, 0, 90, X, Y)}" style="stroke:var(--unk);stroke-width:2;fill:none"/>`;
      s += D.ln(X(a), oy, X(a), oy - H, 'dsh') + `<circle cx="${f(X(a))}" cy="${f(Y(Math.cos(a * RAD) ** 2))}" r="4.5" class="kdot"/><circle cx="${f(X(a))}" cy="${f(Y(Math.sin(2 * a * RAD) / 2))}" r="4.5" class="kdot"/>`;
      s += D.note(X(45), oy + 18, '45°') + D.note(X(90), oy + 18, '90°') + stx(ox + 18, Y(1) - 6, 'σ', 'α', { c: 'r', a: 'start' }) + stx(X(45), Y(0.5) - 8, 'τ', 'α', { a: 'middle' });
      return [s, `σ = 100 MPa。$σ_α=σcos^2α$ = <b>${fx(sa)} MPa</b>，$τ_α=#frac{σ}{2}sin2α$ = <b>${fx(tau)} MPa</b>${a === 0 ? '，横截面上 σ 最大，τ = 0' : a === 45 ? '，τ 达到最大值 σ/2' : ''}`];
    });
  }
});
kp({
  id: 't41-6', task: 't41', title: '线应变与泊松比',
  sum: '纵向线应变 $ε=#frac{Δl}{l}$，横向线应变 $ε′=#frac{Δd}{d}$。弹性范围内 $ε′=-με$，μ 为泊松比（横向变形系数）。',
  how: '线应变量纲为一，正负与 Δl、Δd 一致：拉伸时 ε > 0、ε′ < 0。碳钢 μ = 0.24～0.28，铝合金 μ = 0.33。',
  w(el) {
    const MT = [['碳钢', 200, 0.28], ['铝合金', 70, 0.33]];
    sliderW(el, '0 0 480 200', [
      { k: 'F', label: '拉力 F', min: 0, max: 60, step: 1, val: 40, fmt: v => v + ' kN' },
      { k: 'm', label: '材料', min: 0, max: 1, step: 1, val: 0, fmt: v => MT[v][0] }
    ], P => {
      const [nm, E, mu] = MT[P.m], A = Math.PI * 100, sg = P.F * 1000 / A, e = sg / (E * 1000), e2 = -mu * e, K = 160, y = 90, l = 260, d = 60;
      const L = l * (1 + e * K), dd = d * (1 + e2 * K), x1 = 240 - L / 2, x2 = 240 + L / 2;
      let s = `<rect x="${240 - l / 2}" y="${y - d / 2}" width="${l}" height="${d}" class="dsh"/>` + rect(x1, x2, y, dd) + axl(60, 420, y);
      if (P.F) s += ld(x1, y, -1, 'F', { tip: 0, len: 20 + P.F * 0.6, bh: dd }) + ld(x2, y, 1, 'F', { tip: 0, len: 20 + P.F * 0.6, bh: dd });
      s += D.dim(240 - l / 2, 160, 240 + l / 2, 160, 'l', { off: 12 }) + D.dim(150, y + dd / 2, 150, y - dd / 2, 'd', { off: -10 });
      return [s, `${nm}：E = ${E} GPa，μ = ${mu}；d = 20 mm，σ = ${fx(sg)} MPa。<br>$ε=#frac{σ}{E}$ = <b>${fx(e * 1e4, 2)}×10⁻⁴</b>，$ε′=-με$ = <b>${fx(e2 * 1e4, 2)}×10⁻⁴</b>（变形已放大）`];
    });
  }
});
kp({
  id: 't41-7', task: 't41', title: '胡克定律',
  sum: '应力不超过比例极限时 $σ=Eε$，或写成 $Δl=#frac{F_Nl}{EA}$。E 为弹性模量，EA 称为抗拉（压）刚度。',
  how: '各段轴力或截面不同时分段计算再代数相加：$Δl=Σ#frac{F_{Ni}l_i}{EA_i}$。轴力用 N、长度用 mm、面积用 mm²、E 用 MPa，Δl 单位为 mm。',
  w(el) {
    const MT = [['钢', 200], ['铝合金', 70]];
    sliderW(el, '0 0 600 220', [
      { k: 'F', label: '轴力 <i>F</i><sub>N</sub>', min: -50, max: 50, step: 1, val: 30, fmt: v => v + ' kN' },
      { k: 'A', label: '面积 A', min: 100, max: 800, step: 10, val: 300, fmt: v => v + ' mm²' },
      { k: 'm', label: '材料', min: 0, max: 1, step: 1, val: 0, fmt: v => MT[v][0] + '，E = ' + MT[v][1] + ' GPa' }
    ], P => {
      const [nm, E] = MT[P.m], l = 500, dl = P.F * 1000 * l / (E * 1000 * P.A), sg = P.F * 1000 / P.A, y = 80, h = 14 + P.A / 25, L0 = 260, L = L0 + dl * 120, x1 = 40;
      let s = `<rect x="${x1}" y="${y - h / 2}" width="${L0}" height="${h}" class="dsh"/>` + rect(x1, x1 + L, y, h) + axl(x1 - 10, x1 + L0 + 70, y) + D.ln(x1 + L0, y - h / 2 - 14, x1 + L0, y + h / 2 + 14, 'dsh');
      if (P.F) s += ld(x1, y, -P.F, 'F_N', { tip: P.F < 0 ? 1 : 0, len: 24 + Math.abs(P.F) * 0.5, bh: h }) + ld(x1 + L, y, P.F, 'F_N', { tip: P.F < 0 ? 1 : 0, len: 24 + Math.abs(P.F) * 0.5, bh: h });
      s += D.note(x1 + L0 / 2, y + h / 2 + 22, 'l = 500 mm');
      // σ-ε 直线
      const ox = 420, oy = 190, X = e => ox + e * 1e3 * 50, Y = v => oy - v * 0.55;
      s += sAxes(ox, oy, 170, 170) + D.ln(ox, oy, X(250 / 200e3), Y(250), 'ln') + D.ln(ox, oy, X(1.8e-3 * 1.4), Y(70e3 * 2.52e-3), 'dsh');
      s += D.note(X(250 / 200e3) + 4, Y(250) + 14, '钢', { a: 'start' }) + D.note(X(2.52e-3) - 2, Y(176) - 8, '铝', { a: 'end' });
      s += `<circle cx="${f(X(Math.abs(sg) / (E * 1e3)))}" cy="${f(Y(Math.abs(sg)))}" r="5" class="kdot"/>`;
      return [s, `${nm}：$Δl=#frac{F_Nl}{EA}$ = ${P.F}×10³ × 500 / (${E}×10³ × ${P.A}) = <b>${fx(dl, 3)} mm</b><br>σ = ${fx(sg)} MPa，ε = σ/E = ${fx(Math.abs(sg) / E, 3)}×10⁻³（右图为 |σ| 与 ε 的关系，直线斜率为 E）`];
    });
  }
});
kp({
  id: 't41-8', task: 't41', title: '低碳钢拉伸的四个阶段',
  sum: 'σ-ε 曲线分弹性、屈服、强化、缩颈四个阶段。屈服极限 $σ_s$ 和强度极限 $σ_b$ 是衡量强度的两个指标。',
  how: '比例极限 $σ_p$ 以下满足胡克定律，直线 OA 斜率为 E；$σ_s$ 是屈服阶段的最低应力；$σ_b$ 是曲线最高点 D 的应力，是材料能承受的最大应力。',
  w(el) {
    const NM = ['弹性阶段 OB', '屈服阶段 BC', '强化阶段 CD', '缩颈阶段 DE'];
    const TX = ['应力与应变成正比，A 点应力为比例极限 $σ_p$（190～200 MPa）；B 点为弹性极限 $σ_e$，卸载后变形全部消失。',
      '应力基本不变而应变显著增加，最低应力为屈服极限 $σ_s$（220～240 MPa），表面出现与轴线约成 45° 的滑移线。',
      '材料恢复抵抗变形的能力，最高点 D 的应力为强度极限 $σ_b$（370～460 MPa）。',
      '薄弱截面急剧收缩（缩颈），拉力下降，到 E 点拉断。'];
    const w = sliderW(el, '0 0 640 300', [{ k: 'e', label: '加载过程', min: 0, max: EE, step: 0.005, val: 0.3, fmt: v => Math.round(v / EE * 100) + '%' }], P => {
      const ox = 120, oy = 260, W = 340, H = 210, X = e => ox + e / 0.9 * W, Y = v => oy - v * H, e = P.e, st = stageOf(e);
      let s = sAxes(ox, oy, W + 20, H + 30) + `<path d="${pth(sgSteel, 0, EE, X, Y, 200)}" class="dsh"/><path d="${pth(sgSteel, 0, e, X, Y, Math.max(2, Math.round(e * 240)))}" style="stroke:var(--res);stroke-width:2.4;fill:none"/>`;
      [[SP, 'p', EP], [SS, 's', EC], [0.96, 'b', ED]].forEach(([v, sb, ee], i) => { s += D.ln(ox - 14 - 26 * i, Y(v), X(ee), Y(v), 'dsh') + lev(ox - 14 - 26 * i, oy, Y(v), 'σ', sb); });
      [['A', EP, 12, 10], ['B', EB, -14, -8], ['C', EC, 2, -12], ['D', ED, 0, -12], ['E', EE, 10, -6]].forEach(([t, ee, dx, dy]) => { s += D.txt(X(ee) + dx, Y(sgSteel(ee)) + dy, t); });
      s += `<circle cx="${f(X(e))}" cy="${f(Y(sgSteel(e)))}" r="5.5" class="kdot"/>`;
      // 试样
      const cx = 570, L = 140 * (1 + e * 0.3), y1 = 150 - L / 2, y2 = 150 + L / 2, w0 = 26, nk = e > ED ? w0 * (1 - 0.55 * (e - ED) / (EE - ED)) : w0, br = e >= EE - 0.002;
      s += `<rect x="${cx - 22}" y="${f(y1 - 28)}" width="44" height="28" class="body"/><rect x="${cx - 22}" y="${f(y2)}" width="44" height="28" class="body"/>`;
      const sideL = `M${cx - w0 / 2},${f(y1)} L${cx - w0 / 2},${f(150 - 30)} Q${f(cx - nk / 2)},150 ${cx - w0 / 2},${f(150 + 30)} L${cx - w0 / 2},${f(y2)}`;
      s += br ? `<path d="M${cx - w0 / 2},${f(y1)} L${cx - w0 / 2},${f(150 - 30)} Q${f(cx - nk / 2)},142 ${f(cx - nk / 2)},144 L${f(cx + nk / 2)},144 Q${f(cx + nk / 2)},142 ${cx + w0 / 2},${f(150 - 30)} L${cx + w0 / 2},${f(y1)} Z" class="body"/><path d="M${cx - w0 / 2},${f(y2)} L${cx - w0 / 2},${f(150 + 30)} Q${f(cx - nk / 2)},158 ${f(cx - nk / 2)},156 L${f(cx + nk / 2)},156 Q${f(cx + nk / 2)},158 ${cx + w0 / 2},${f(150 + 30)} L${cx + w0 / 2},${f(y2)} Z" class="body"/>`
        : `<path d="${sideL} L${cx + w0 / 2},${f(y2)} L${cx + w0 / 2},${f(150 + 30)} Q${f(cx + nk / 2)},150 ${cx + w0 / 2},${f(150 - 30)} L${cx + w0 / 2},${f(y1)} Z" class="body"/>`;
      if (st === 1) for (let k = -3; k <= 3; k++) s += D.ln(cx - w0 / 2, 150 + k * 14 + w0 / 2, cx + w0 / 2, 150 + k * 14 - w0 / 2, 'dsh h');
      s += D.af(cx, y1 - 28, 26, 90, { g: 0, l: 'F', lp: [cx + 18, y1 - 34] }) + D.af(cx, y2 + 28, 26, 270, { g: 0 });
      return [s, `<b>${NM[st]}</b>：${TX[st]}`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'e', 0.004, EE, 0);
  }
});
kp({
  id: 't41-9', task: 't41', title: '塑性指标与冷作硬化',
  sum: '伸长率 $δ=#frac{l_1-l}{l}*100%$，断面收缩率 $ψ=#frac{A-A_1}{A}*100%$。δ ≥ 5% 为塑性材料，δ < 5% 为脆性材料。',
  how: '拉过屈服极限后卸载，应力沿与 OA 平行的直线下降；再加载时比例极限提高、塑性降低，称为冷作硬化，可用退火消除。',
  w(el) {
    stepW(el, '0 0 600 280', ['拉断后的试样', '卸载', '重新加载'], k => {
      if (k === 0) {
        let s = rect(60, 320, 70, 30) + D.dim(60, 110, 320, 110, 'l = 100 mm', { off: 12 }) + D.note(40, 75, 'd', { a: 'end' });
        s += `<path d="M60,175 L248,175 Q262,175 266,182 L266,198 Q262,205 248,205 L60,205 Z" class="body"/><path d="M394,175 L282,175 Q268,175 264,182 L264,198 Q268,205 282,205 L394,205 Z" class="body"/>`;
        s += D.dim(60, 240, 394, 240, 'l₁ = 125 mm', { off: 12 }) + D.note(470, 194, '缩颈处 d₁', { a: 'middle' });
        return [s, 'l = 100 mm，$l_1$ = 125 mm：$δ=#frac{125-100}{100}*100%$ = <b>25%</b> ≥ 5%，塑性材料。<br>d = 10 mm，$d_1$ = 6 mm：$ψ=#frac{A-A_1}{A}*100%$ = <b>64%</b>'];
      }
      const ox = 60, oy = 250, W = 420, H = 210, X = e => ox + e / 0.9 * W, Y = v => oy - v * H, eF = 0.42, sF = sgSteel(eF), eG = eF - sF / SP * EP;
      let s = sAxes(ox, oy, W + 20, H + 20) + `<path d="${pth(sgSteel, 0, k === 1 ? eF : EE, X, Y, 200)}" style="stroke:var(--ink);stroke-width:1.8;fill:none${k === 2 ? ';opacity:.35' : ''}"/>`;
      s += D.arrow(X(eF), Y(sF), X(eG) + 4, Y(0.03), { c: 'u', h: 10, w: 4 }) + D.ln(X(eF), Y(sF), X(eF), oy, 'dsh') + D.txt(X(eF) + 14, Y(sF) - 6, 'F') + D.txt(X(eG), oy + 20, 'G') + D.txt(X(eF), oy + 20, 'H');
      if (k === 1) s += D.dim(ox, oy - 22, X(eG), oy - 22, '', { off: 0 }) + D.note((ox + X(eG)) / 2, oy - 30, '塑性应变 OG') + D.note((X(eG) + X(eF)) / 2 + 20, oy - 34, '弹性应变 GH');
      else s += `<path d="M${f(X(eG))},${oy} L${f(X(eF))},${f(Y(sF))} ${pth(sgSteel, eF, EE, X, Y, 60).replace('M', 'L')}" style="stroke:var(--res);stroke-width:2.4;fill:none"/>` + D.ln(ox, Y(sF), X(eF), Y(sF), 'dsh') + stx(ox - 6, Y(sF) + 4, 'σ', 'p', { a: 'end', c: 'r' }) + stx(ox - 6, Y(SP) + 4, 'σ', 'p', { a: 'end' }) + D.ln(ox, Y(SP), X(EP), Y(SP), 'dsh');
      return [s, k === 1 ? '在强化阶段 F 点卸载，沿与 OA 平行的直线 FG 回到 G：OG 是残留的塑性应变，GH 是消失的弹性应变。' : '重新加载沿 GF 上升，F 点以后与原曲线相同。比例极限由原来的值提高到 F 点的应力，塑性变形减小，称为<b>冷作硬化</b>。'];
    });
  }
});
kp({
  id: 't41-10', task: 't41', title: '铸铁与压缩时的力学性能',
  sum: '铸铁拉伸无屈服、无缩颈，断口垂直于轴线，$σ_b$ 是唯一的强度指标。铸铁抗压强度比抗拉强度高 4～5 倍，压坏时沿约 45° 斜面剪断。',
  how: '低碳钢压缩时 $σ_p$、$σ_s$、E 与拉伸基本相同，试样越压越扁，测不出抗压强度。脆性材料抗压能力强，常作承压构件。',
  w(el) {
    stepW(el, '0 0 600 280', ['低碳钢压缩', '铸铁拉伸', '铸铁压缩'], k => {
      const ox = 60, oy = 250, W = 360, H = 210, cx = 520;
      let s = sAxes(ox, oy, W + 20, H + 20);
      if (k === 0) {
        const X = e => ox + e / 0.9 * W, Y = v => oy - v * H, cmp = e => e <= EC ? sgSteel(e) : 0.515 + (e - EC) * 1.4;
        s += `<path d="${pth(sgSteel, 0, EE, X, Y, 160)}" class="dsh"/><path d="${pth(cmp, 0, 0.6, X, Y, 160)}" style="stroke:var(--res);stroke-width:2.4;fill:none"/>` + D.note(X(0.6) + 6, Y(1.075) + 5, '压缩', { c: 'r', a: 'start' }) + D.note(X(EE), Y(0.72) + 22, '拉伸', { a: 'end' });
        s += `<path d="M${cx - 50},170 Q${cx - 60},140 ${cx - 50},110 L${cx + 50},110 Q${cx + 60},140 ${cx + 50},170 Z" class="body"/>` + D.ai(cx, 110, 30, 270, { g: 0, l: 'F', lp: [cx + 16, 80] }) + D.ai(cx, 170, 30, 90, { g: 0 }) + D.note(cx, 220, '压成鼓形');
        return [s, '弹性、屈服阶段与拉伸曲线重合，$σ_p$、$σ_s$、E 相同；之后试样越压越扁，横截面不断增大，测不出抗压强度。'];
      }
      if (k === 1) {
        const X = e => ox + e / 0.06 * W, Y = v => oy - v * H, ct = e => 0.3 * (1 - (1 - e / 0.05) ** 1.7);
        s += `<path d="${pth(ct, 0, 0.05, X, Y)}" style="stroke:var(--res);stroke-width:2.4;fill:none"/>` + D.ln(ox, oy, X(0.05), Y(0.3), 'dsh') + D.ln(ox, Y(0.3), X(0.05), Y(0.3), 'dsh') + stx(ox - 6, Y(0.3) + 4, 'σ', 'b', { a: 'end' }) + D.note(X(0.05) + 6, Y(0.3) - 8, '拉断', { a: 'start' });
        s += rect(cx - 13, cx + 13, 140, 1, { st: 'opacity:0' }) + `<rect x="${cx - 13}" y="70" width="26" height="66" class="body"/><rect x="${cx - 13}" y="142" width="26" height="66" class="body"/>` + D.af(cx, 70, 30, 90, { g: 0, l: 'F', lp: [cx + 16, 50] }) + D.af(cx, 208, 30, 270, { g: 0 }) + D.note(cx, 262, '断口垂直于轴线');
        return [s, '曲线没有明显的直线部分，无屈服、无缩颈，伸长率只有 0.4%～0.5%；计算时以虚线（割线）代替，近似满足胡克定律。'];
      }
      const X = e => ox + e / 0.32 * W, Y = v => oy - v * H, ct = e => 0.22 * (1 - (1 - e / 0.012) ** 1.7), cc = e => 0.98 * (1 - (1 - e / 0.3) ** 1.8);
      s += `<path d="${pth(ct, 0, 0.012, X, Y, 20)}" class="dsh"/><path d="${pth(cc, 0, 0.3, X, Y)}" style="stroke:var(--res);stroke-width:2.4;fill:none"/>` + D.note(X(0.3), Y(0.98) - 10, '压缩', { c: 'r', a: 'end' }) + D.note(X(0.012) + 6, Y(0.22) - 4, '拉伸', { a: 'start' });
      s += `<path d="M${cx - 30},190 L${cx + 30},190 L${cx + 30},150 L${cx - 30},110 Z" class="body"/><path d="M${cx - 30},104 L${cx + 30},144 L${cx + 30},90 L${cx - 30},90 Z" class="body"/>` + D.ai(cx, 90, 30, 270, { g: 0, l: 'F', lp: [cx + 16, 62] }) + D.ai(cx, 190, 30, 90, { g: 0 }) + D.note(cx, 240, '沿约 45° 斜面剪断');
      return [s, '铸铁抗压强度比抗拉强度高 4～5 倍，破坏面与轴线约成 45°，是最大切应力所在的斜截面。'];
    });
  }
});
kp({
  id: 't41-11', task: 't41', title: '许用应力与强度条件',
  sum: '许用应力 $[σ]=#frac{σ^0}{n}$，塑性材料取 $σ^0=σ_s$，脆性材料取 $σ^0=σ_b$。强度条件 $σ_{max}=#frac{F_{Nmax}}{A}≤[σ]$。',
  how: '三类计算：校核强度 $σ_{max}≤[σ]$；设计截面 $A≥#frac{F_{Nmax}}{[σ]}$；确定许可载荷 $F_{Nmax}≤[σ]A$。结构有几根杆时逐杆计算，许可载荷取最小值。',
  w(el) {
    sliderW(el, '0 0 520 200', [
      { k: 'F', label: '拉力 F', min: 10, max: 80, step: 1, val: 40, fmt: v => v + ' kN' },
      { k: 'd', label: '直径 d', min: 12, max: 30, step: 1, val: 20, fmt: v => v + ' mm' }
    ], P => {
      const S = 160, A = Math.PI * P.d * P.d / 4, sg = P.F * 1000 / A, ok = sg <= S, y = 60, h = P.d * 1.4;
      let s = rect(80, 360, y, h) + axl(60, 380, y) + ld(80, y, -1, 'F', { tip: 0, len: 20 + P.F * 0.5, bh: h }) + ld(360, y, 1, 'F', { tip: 0, len: 20 + P.F * 0.5, bh: h });
      s += `<circle cx="470" cy="${y}" r="${P.d * 1.4}" style="${SEC}"/>` + D.note(470, y + 50, 'd = ' + P.d + ' mm');
      const g0 = 60, gw = 400, sc = gw / 320, gy = 150;
      s += `<rect x="${g0}" y="${gy}" width="${gw}" height="16" style="fill:none;stroke:var(--geo)"/><rect x="${g0}" y="${gy}" width="${f(Math.min(gw, sg * sc))}" height="16" style="fill:${ok ? 'var(--res)' : 'var(--known)'};opacity:.7"/>`;
      s += D.ln(g0 + S * sc, gy - 8, g0 + S * sc, gy + 24, 'ln') + D.note(g0 + S * sc, gy + 38, '[σ] = 160 MPa') + D.note(g0, gy - 8, 'σ', { a: 'start' });
      return [s, `σ = 4F/(πd²) = <b>${fx(sg)} MPa</b> ${ok ? '≤' : '>'} [σ]，<b>${ok ? '强度足够' : '强度不足'}</b><br>设计截面：d ≥ $#sqrt{#frac{4F}{π[σ]}}$ = ${fx(Math.sqrt(4 * P.F * 1000 / Math.PI / S), 1)} mm；许可载荷：F ≤ [σ]A = ${fx(S * A / 1000, 1)} kN`];
    });
  }
});
kp({
  id: 't41-12', task: 't41', title: '拉压超静定问题',
  sum: '未知力个数多于独立平衡方程数的问题为超静定问题，二者之差为超静定次数。解法：平衡方程、变形协调方程、胡克定律联立。',
  how: '两端固定的杆总长不变，$ΣΔl_i=0$。超静定结构中，制造误差和温度变化还会引起装配应力和温度应力。',
  w(el) {
    sliderW(el, '0 0 520 330', [{ k: 'r', label: '载荷位置 <i>l</i><sub>1</sub>/<i>l</i>', min: 0.1, max: 0.9, step: 0.05, val: 0.4, fmt: v => v.toFixed(2) }], P => {
      const y = 80, h = 36, A = 80, B = 440, C = A + (B - A) * P.r, F = 30, FA = F * (1 - P.r), FB = F * P.r;
      let s = D.wall(A, y - 40, y + 40, 1) + D.wall(B, y - 40, y + 40, -1) + rect(A, B, y, h) + axl(A - 10, B + 10, y) + ld(C, y, 1, 'F', { tip: 0, len: 46 }) + D.txt(A + 12, y + 38, 'A') + D.txt(B - 12, y + 38, 'B') + D.txt(C, y + 38, 'C');
      s += D.dim(A, 160, C, 160, 'l₁', { off: 12 }) + D.dim(C, 160, B, 160, 'l₂', { off: 12 });
      s += nDia([[A, C, FA], [C, B, -FB]], 255, 1.6);
      return [s, `F = 30 kN。平衡：$F_A+F_B=F$；协调：$Δl_{AC}+Δl_{CB}=0$，即 $F_Al_1-F_Bl_2=0$<br>$F_A=#frac{Fl_2}{l}$ = <b>${fx(FA)} kN</b>（AC 段受拉），$F_B=#frac{Fl_1}{l}$ = <b>${fx(FB)} kN</b>（CB 段受压）`];
    });
  }
});
kp({
  id: 't41-13', task: 't41', title: '应力集中',
  sum: '截面尺寸急剧变化处局部应力显著增大，称为应力集中。应力集中系数 $k=#frac{σ_{max}}{σ_m}$，$σ_m$ 为同一截面上的平均应力。',
  how: 'k 取决于截面形状和尺寸，与材料无关；尺寸变化越急剧，k 越大。脆性材料和高强度钢必须考虑应力集中；低碳钢等塑性材料局部屈服后应力趋于均匀。',
  w(el) {
    sliderW(el, '0 0 560 260', [{ k: 'r', label: '孔径与板宽之比 d/b', min: 0.1, max: 0.6, step: 0.02, val: 0.3, fmt: v => v.toFixed(2) }], P => {
      const cx = 190, cy = 130, b = 180, R = P.r * b / 2, x1 = 40, x2 = 340, k = 2 + (1 - P.r) ** 3, sm = 50000 / ((100 - P.r * 100) * 10);
      let s = `<rect x="${x1}" y="${cy - b / 2}" width="${x2 - x1}" height="${b}" class="body"/><circle cx="${cx}" cy="${cy}" r="${f(R)}" class="hole"/>` + D.ln(cx, cy - b / 2 - 12, cx, cy + b / 2 + 12, 'cut') + D.txt(cx + 10, cy - b / 2 - 14, 'A') + D.txt(cx + 10, cy + b / 2 + 26, 'A');
      s += ld(x1, cy, -1, 'F', { tip: 0, len: 36, bh: b }) + ld(x2, cy, 1, 'F', { tip: 0, len: 36, bh: b });
      // 截面 A-A 上的应力分布
      const bx = 420, sc = 26 / sm;
      const Wn = b / 2 - R, lam = Wn / 5, mm = lam / Wn * (1 - Math.exp(-5)), bb = (k - 1) / (1 - mm), aa = k - bb, sg = t => sm * (aa + bb * Math.exp(-t / lam));
      let d1 = '', d2 = '';
      for (let i = 0; i <= 40; i++) { const t = (b / 2 - R) * i / 40, v = sg(t); d1 += (i ? ' L' : 'M') + f(bx + v * sc) + ',' + f(cy - R - t); d2 += (i ? ' L' : 'M') + f(bx + v * sc) + ',' + f(cy + R + t); }
      s += D.ln(bx, cy - b / 2, bx, cy + b / 2, 'ln') + `<rect x="${bx - 6}" y="${f(cy - R)}" width="6" height="${f(2 * R)}" class="hole"/>`;
      s += `<path d="M${bx},${f(cy - R)} ${d1.replace('M', 'L')} L${bx},${cy - b / 2} Z" style="${DIA}"/><path d="M${bx},${f(cy + R)} ${d2.replace('M', 'L')} L${bx},${cy + b / 2} Z" style="${DIA}"/>`;
      s += D.ln(bx + sm * sc, cy - b / 2 - 6, bx + sm * sc, cy + b / 2 + 6, 'dsh') + stx(bx + sm * sc, cy + b / 2 + 22, 'σ', 'm') + stx(bx + k * sm * sc + 8, cy - R + 4, 'σ', 'max', { c: 'r', a: 'start' });
      return [s, `b = 100 mm，t = 10 mm，F = 50 kN：$σ_m=#frac{F}{(b-d)t}$ = ${fx(sm)} MPa<br>k ≈ <b>${fx(k, 2)}</b>，$σ_{max}=kσ_m$ ≈ <b>${fx(k * sm)} MPa</b>（k 为经验近似值）`];
    });
  }
});

/* ================= 任务实施：悬臂起重机的许可吊重 ================= */
reg({
  id: 'e41-0', nav: '实施', short: '悬臂起重机许可吊重', no: '任务实施',
  tag: '任务一 · 任务描述与实施 · 图 4-1-4、图 4-1-32', title: '自制悬臂起重机，确定许可吊重',
  orig: '某工地自制悬臂起重机，如图 4-1-4 所示，撑杆 AB 为空心钢管，外径 105 mm，内径 95 mm，钢索 1 和 2 互相平行，且设钢索可作为相当于直径 d = 25 mm 的圆杆计算，材料的许用应力 [σ] = 60 MPa，试确定起重机的许可吊重。',
  given: '撑杆 AB：D = 105 mm，d₀ = 95 mm，与水平线成 45°；钢索 1、2 平行，与水平线成 30°，相当于 d = 25 mm 的圆杆；[σ] = 60 MPa',
  ask: '许可吊重 W',
  kp: ['t41-11', 't41-2', 't41-4'],
  sum: ['悬臂起重机的许可吊重', '[W] = 17 kN（由钢索 1 控制）'],
  variants: [{
    phn: ['读题', '求轴力', '撑杆强度', '钢索强度', '取最小值'],
    ph: [0, 1, 1, 2, 3, 4],
    kst: { 1: ['t41-2'], 3: ['t41-11'] },
    qz: { 1: ['钢索 2 的拉力 $F_2$ 等于多少？', ['W', '$F_1$', '要列方程求'], 0, '钢索 2 绕过 A 处滑轮吊起重物，同一根绳拉力处处相等。'] },
    svg() {
      const B = [300, 330], A = pol(...B, 250, 135), P = pol(...A, 300, -30), gy = 395;
      let s = D.g(`<path d="M250,${B[1] + 4} L410,${B[1] + 4} L390,${gy - 18} L270,${gy - 18} Z" class="body"/><circle cx="285" cy="${gy - 9}" r="9" class="pinc"/><circle cx="375" cy="${gy - 9}" r="9" class="pinc"/>` + D.hatch(240, gy, 420, gy, 1), { dk: 1 });
      s += D.g(D.rod([B, A]) + D.ln(A[0] + 5, A[1] + 6, P[0] + 2, P[1] + 8, 'rope') + D.ln(A[0] + 3, A[1] - 9, P[0], P[1] - 10, 'rope') + D.ln(A[0] - 14, A[1], A[0] - 14, 250, 'rope') + `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="14" class="body"/><circle cx="${f(P[0])}" cy="${f(P[1])}" r="12" class="body"/>` + D.pin(...A, { r: 4 }) + D.pin(...B) + `<rect x="${f(A[0] - 36)}" y="250" width="44" height="30" class="body"/>` + D.note(A[0] - 14, 270, 'W'), { dk: 1 });
      s += D.txt(A[0] - 28, A[1] + 14, 'A') + D.txt(B[0] + 6, B[1] + 22, 'B') + D.note(...pol(...A, 150, -24), '2') + D.note(...pol(...A, 130, -40), '1');
      s += D.g(D.ln(B[0], B[1], B[0] - 70, B[1], 'dsh') + D.arc(...B, 40, 135, 180, '45°', { lo: 14 }) + D.ln(...P, P[0] - 70, P[1], 'dsh') + D.arc(...P, 46, 150, 180, '30°', { lo: 14 }) + D.arc(...A, 70, 315, 330, '15°', { lo: 16 }), { dk: 1 });
      const o = { s: 1, g: 14 };
      s += D.af(...A, 70, 135, Object.assign({ c: 'u', l: 'F_N', lp: pol(...A, 92, 128) }, o)) + D.af(...A, 66, 270, Object.assign({ c: 'k', l: 'W', lp: [A[0] + 16, A[1] + 92] }, o));
      const A1 = pol(...A, 9, 240), A2 = pol(...A, 9, 60);
      s += D.af(...A1, 76, 330, Object.assign({ c: 'u', l: 'F_1', lp: pol(...A1, 100, 320) }, o)) + D.af(...A2, 76, 330, Object.assign({ c: 'k', l: 'F_2', lp: pol(...A2, 100, 340) }, o));
      s += D.g(D.arrow(...A, ...pol(...A, 150, -30), { c: 'ax', h: 9, w: 4, l: 'x', lp: pol(...A, 162, -30) }) + D.arrow(...A, ...pol(...A, 90, 60), { c: 'ax', h: 9, w: 4, l: 'y', lp: pol(...A, 102, 60) }), { s: 2 });
      s += D.note(A[0] + 160, A[1] - 48, SB('F', 'N') + ' = 3.346W', { s: 2, c: 'r', a: 'start' }) + D.note(A[0] + 160, A[1] - 16, 'F₁ = 1.732W', { s: 2, c: 'r', a: 'start' });
      return s;
    },
    steps: [
      ['读题', '撑杆 AB 与水平线成 45°，两根钢索平行，与水平线成 30°，撑杆与钢索夹角 15°。钢索 2 绕过 A 处滑轮吊起重物 W。'],
      ['取节点 A', 'AB 两端铰接、不计自重，为二力杆，设受压；钢索只能受拉。A 点受 $F_N$、$F_1$、$F_2$、W 四力，汇交于 A，且 $F_2=W$。x 轴沿钢索方向。'],
      ['列平衡方程', '$$ΣF_y=0：F_Nsin15°-Wcos30°=0 ⇒ F_N=3.346W$$$$ΣF_x=0：F_1+F_2+Wcos60°-F_Ncos15°=0 ⇒ F_1=1.732W$$均为正，撑杆受压、钢索 1 受拉的假设正确。'],
      ['撑杆 AB 的强度', '许可轴力$$F_N≤[σ]A_{AB}=60*#frac{π}{4}(105^2-95^2)=94.25 #t{kN}$$$$W≤#frac{94.25}{3.346}=28.17 #t{kN}$$'],
      ['钢索 1 的强度', '$$F_1≤[σ]A_1=60*#frac{π}{4}*25^2=29.45 #t{kN}$$$$W≤#frac{29.45}{1.732}=17.0 #t{kN}$$钢索 2：$F_2=W≤29.45$ kN，不起控制作用。'],
      ['取最小值', '各杆都要满足强度条件，许可吊重取最小值：$$[W]=17 #t{kN}$$']
    ]
  }],
  write: [['解：（1）取节点 A，AB 为二力杆，设受压，$F_2=W$。'], '$ΣF_y=0：F_Nsin15°-Wcos30°=0，F_N=3.346W$', '$ΣF_x=0：F_1+F_2+Wcos60°-F_Ncos15°=0，F_1=1.732W$', ['（2）撑杆 AB：'], '$F_N≤[σ]A_{AB}=60*#frac{π}{4}(105^2-95^2) #t{N}=94.25 #t{kN}，W≤#frac{94.25}{3.346}=28.17 #t{kN}$', ['（3）钢索 1：'], '$F_1≤[σ]A_1=60*#frac{π}{4}*25^2 #t{N}=29.45 #t{kN}，W≤#frac{29.45}{1.732}=17 #t{kN}$', ['答：起重机的许可吊重为 17 kN。']],
  rd: ['钢索 2 绕过滑轮，拉力等于吊重。', 'y 轴垂直于钢索，$F_1$、$F_2$ 不出现，只剩 $F_N$ 和 W。', 'W 与 x 轴夹角 60°，$F_N$ 与 x 轴负向夹角 15°。', '', '空心圆管面积 $#frac{π}{4}(D^2-d^2)$。', '', '两个结果取小值。', ''],
  ans: '许可吊重 [W] = 17 kN。', pit: ['结构的许可载荷要逐杆计算，取最小值，不能只算一根杆。', '空心管面积用 $#frac{π}{4}(D^2-d^2)$，不是 $#frac{π}{4}(D-d)^2$。']
});

/* ================= 例 4-1-1 多力杆的轴力图 ================= */
reg({
  id: 'e41-1', nav: '例1', short: '多力杆轴力图', no: '例 4-1-1',
  tag: '任务一 · 例 4-1-1 · 图 4-1-9', title: '直杆 AD 受三个轴向力，画轴力图',
  orig: '直杆 AD 受力如图 4-1-9 所示。已知 $F_1$ = 16 kN，$F_2$ = 10 kN，$F_3$ = 20 kN。试画出直杆 AD 的轴力图。',
  given: '$F_1$ = 16 kN（A 端，向右），$F_2$ = 10 kN（B 处，向左），$F_3$ = 20 kN（C 处，向左）；D 端固定', ask: '轴力图',
  kp: ['t41-1', 't41-2', 't41-3'],
  sum: ['直杆 AD 的轴力', 'AB 段 16 kN，BC 段 6 kN，CD 段 −14 kN；最大 16 kN 在 AB 段'],
  variants: [{
    phn: ['读题', '求约束力', '截面法求轴力', '画轴力图'],
    ph: [0, 1, 2, 2, 2, 3],
    kst: { 0: ['t41-1'], 2: ['t41-2'], 5: ['t41-3'] },
    qz: { 4: ['算得 $F_{N3}$ = −14 kN，说明什么？', ['CD 段受压', '假设方向错了，要改方向重算'], 0, '轴力按拉力假设，负值表示实际为压力，不必重算。'] },
    svg() {
      const y = 70, h = 34, Dx = 70, Cx = 230, Bx = 380, Ax = 510, c1 = 450, c2 = 305, c3 = 150, r1 = 160, r2 = 225, r3 = 290;
      let s = D.wall(Dx, y - 38, y + 38, 1, { dk: 1 }) + rect(Dx, Ax, y, h) + axl(Dx - 14, Ax + 14, y);
      s += ld(Cx, y, -20, 'F_3') + ld(Bx, y, -10, 'F_2') + ld(Ax, y, 16, 'F_1') + D.txt(Dx + 12, y + 36, 'D') + D.txt(Cx, y + 36, 'C') + D.txt(Bx, y + 36, 'B') + D.txt(Ax - 10, y + 36, 'A');
      s += ld(Dx, y, 14, 'F_D', { tip: 1, c: 'r', s: 1, ly: y - 46 });
      s += cut(c1, y, h, '1', { s: 2 }) + cut(c2, y, h, '2', { s: 3 }) + cut(c3, y, h, '3', { s: 4 });
      s += D.g(rect(c1, Ax, r1, h) + axl(c1, Ax + 10, r1) + ld(Ax, r1, 16, 'F_1') + ld(c1, r1, -1, 'F_{N1}', { tip: 0, c: 'u' }) + D.note(c1 - 58, r1 + 5, '16 kN', { c: 'r', a: 'end' }), { s: 2 });
      s += D.g(rect(c2, Ax, r2, h) + axl(c2, Ax + 10, r2) + ld(Bx, r2, -10, 'F_2') + ld(Ax, r2, 16, 'F_1') + ld(c2, r2, -1, 'F_{N2}', { tip: 0, c: 'u' }) + D.note(c2 - 58, r2 + 5, '6 kN', { c: 'r', a: 'end' }), { s: 3 });
      s += D.g(rect(Dx, c3, r3, h) + axl(Dx - 10, c3, r3) + ld(Dx, r3, 14, 'F_D', { tip: 1, c: 'r' }) + ld(c3, r3, 1, 'F_{N3}', { tip: 0, c: 'u' }) + D.note(c3 + 58, r3 + 5, '−14 kN', { c: 'r', a: 'start' }), { s: 4 });
      s += nDia([[Dx, Cx, -14], [Cx, Bx, 6], [Bx, Ax, 16]], 400, 3, { s: 5 });
      return s;
    },
    steps: [
      ['读题', '外力作用线都沿杆轴线，AD 为拉压杆。D 端固定，B、C 两处和 A 端有集中力，以集中力作用点为界分为 AB、BC、CD 三段。'],
      ['求固定端约束力', '取整杆，向右为正：$$ΣF_x=0：F_D-F_3-F_2+F_1=0$$$$F_D=20+10-16=14 #t{kN}$$（向右）'],
      ['AB 段：截面 1-1', '取右段，$F_{N1}$ 按拉力（背离截面）假设：$$ΣF_x=0：F_1-F_{N1}=0 ⇒ F_{N1}=16 #t{kN}$$'],
      ['BC 段：截面 2-2', '取右段：$$F_1-F_2-F_{N2}=0 ⇒ F_{N2}=16-10=6 #t{kN}$$取左段得 $F_{N2}=F_3-F_D=6$ kN，结果相同。'],
      ['CD 段：截面 3-3', '取左段，受力较简单：$$F_D+F_{N3}=0 ⇒ F_{N3}=-14 #t{kN}$$负值表示 CD 段受压。'],
      ['画轴力图', '坐标原点与杆左端 D 对齐，正值画在 x 轴上方。B 处突变 10 kN，C 处突变 20 kN。最大轴力 16 kN，在 AB 段。']
    ]
  }],
  write: [['解：（1）求约束力：$ΣF_x=0$，$F_D-F_3-F_2+F_1=0$，$F_D$ = 14 kN。'], ['（2）分段求轴力：'], '$AB 段：F_{N1}=F_1=16 #t{kN}$', '$BC 段：F_{N2}=F_1-F_2=6 #t{kN}$', '$CD 段：F_{N3}=-F_D=-14 #t{kN}（压）$', ['（3）画轴力图如图，$|F_N|_{max}$ = 16 kN，在 AB 段。']],
  rd: ['先求固定端约束力，取左段求轴力时要用到。', '以集中力作用点为界分三段。', '取右段，右段上只有 $F_1$。', '右段上有 $F_1$、$F_2$。', '取左段，只有 $F_D$。', '正值在上，负值在下，标 ⊕ ⊖。'],
  ans: 'AB 段 $F_N$ = 16 kN，BC 段 6 kN，CD 段 −14 kN（压），$|F_N|_{max}$ = 16 kN。',
  pit: ['轴力一律按拉力假设，负号说明受压，图上画在 x 轴下方。', '轴力图的分段数等于集中力个数减 1。']
});

/* ================= 例 4-1-2 正中开槽的直杆 ================= */
reg({
  id: 'e41-2', nav: '例2', short: '开槽直杆最大应力', no: '例 4-1-2',
  tag: '任务一 · 例 4-1-2 · 图 4-1-13', title: '正中开槽的直杆受压，求最大正应力',
  orig: '一正中开槽的直杆，承受轴向载荷 F = 20 kN 的作用，如图 4-1-13a 所示。已知 h = 25 mm，$h_0$ = 10 mm，b = 20 mm。试求杆内的最大正应力。',
  given: 'F = 20 kN（压），h = 25 mm，$h_0$ = 10 mm，b = 20 mm', ask: '$σ_{max}$',
  kp: ['t41-2', 't41-4', 't41-13'],
  sum: ['开槽直杆的最大正应力', '$σ_{max}$ = −66.7 MPa（压应力，在开槽截面）'],
  variants: [{
    phn: ['读题', '求轴力', '找危险截面', '求应力'],
    ph: [0, 1, 2, 3],
    kst: { 1: ['t41-2'], 2: ['t41-4'] },
    qz: { 2: ['最大正应力发生在哪个截面？', ['1-1（未开槽处）', '2-2（开槽处）'], 1, '各截面轴力相同，面积越小应力越大。'] },
    svg() {
      const y = 100, x1 = 110, x2 = 470, H = 80;
      let s = rect(x1, x2, y, H) + `<rect x="220" y="${y - 16}" width="140" height="32" rx="16" class="hole"/>` + axl(x1 - 20, x2 + 20, y);
      s += ld(x1, y, 20, 'F', { tip: 1, len: 56, bh: H }) + ld(x2, y, -20, 'F', { len: 56, bh: H });
      s += cut(170, y, H, '1') + cut(290, y, H, '2');
      const sy = 250;
      s += D.g(`<rect x="150" y="${sy - 40}" width="64" height="80" style="${SEC}"/>` + D.note(182, sy - 50, '1-1') + D.dim(150, sy + 54, 214, sy + 54, 'b', { off: 12 }) + D.dim(232, sy + 40, 232, sy - 40, 'h', { off: -10 }), { s: 2 });
      s += D.g(`<rect x="320" y="${sy - 40}" width="64" height="24" style="${SEC}"/><rect x="320" y="${sy + 16}" width="64" height="24" style="${SEC}"/>` + D.note(352, sy - 50, '2-2') + D.dim(320, sy + 54, 384, sy + 54, 'b', { off: 12 }) + D.dim(402, sy + 40, 402, sy - 40, 'h', { off: -10 }) + D.dim(306, sy + 16, 306, sy - 16, 'h₀', { off: 12 }), { s: 2 });
      s += D.note(182, sy + 96, 'σ = −40 MPa', { s: 3, c: 'r' }) + D.note(352, sy + 96, 'σ = −66.7 MPa', { s: 3, c: 'r' });
      return s;
    },
    steps: [
      ['读题', '杆两端受一对压力 F = 20 kN，中部开有通槽。横截面为矩形 b × h，开槽处被挖去 $b×h_0$。'],
      ['求轴力', '杆只在两端受力，截面法得各截面轴力相同：$$F_N=-F=-20 #t{kN}$$（压力）'],
      ['找危险截面', '$σ=#frac{F_N}{A}$，轴力相同时面积越小应力越大。$$A_1=bh=500 #t{mm}^2$$$$A_2=(h-h_0)b=(25-10)*20=300 #t{mm}^2$$开槽截面 2-2 为危险截面。'],
      ['求最大正应力', '$$σ_{max}=#frac{F_N}{A_2}=-#frac{20*10^3}{300}=-66.7 #t{MPa}$$负号表示压应力。轴力用 N、面积用 mm²，结果直接是 MPa。']
    ]
  }],
  write: [['解：（1）轴力：$F_N=-F=-20$ kN。'], ['（2）开槽截面面积最小：'], '$A_2=(h-h_0)b=(25-10)*20=300 #t{mm}^2$', '$σ_{max}=#frac{F_N}{A_2}=-#frac{20*10^3}{300} #t{MPa}=-66.7 #t{MPa}$', ['答：最大正应力为 66.7 MPa，压应力，在开槽截面上。']],
  rd: ['两端受压，轴力为负。', '轴力处处相等，危险截面由面积决定。', '槽贯穿 b 方向，挖去 $h_0×b$。', 'N/mm² 即 MPa。'],
  ans: '$σ_{max}$ = −66.7 MPa（压应力），在开槽截面 2-2 上。', pit: ['压杆的轴力和应力要带负号，或写明“压”。', '开槽处还有应力集中，这里按平均应力计算。']
});

/* ================= 例 4-1-3 阶梯杆的变形 ================= */
reg({
  id: 'e41-3', nav: '例3', short: '阶梯杆总变形', no: '例 4-1-3',
  tag: '任务一 · 例 4-1-3 · 图 4-1-16', title: '阶梯杆，求整个杆的变形量',
  orig: '图 4-1-16a 所示阶梯杆，已知横截面面积 $A_{AB}=A_{BC}$ = 500 mm²，$A_{CD}$ = 300 mm²，弹性模量 E = 200 GPa，试求整个杆的变形量 $Δl_{AD}$。',
  given: '$A_{AB}=A_{BC}$ = 500 mm²，$A_{CD}$ = 300 mm²，E = 200 GPa；各段长 100 mm；B 处 20 kN 向右，D 端 10 kN 向左', ask: '$Δl_{AD}$',
  kp: ['t41-3', 't41-7'],
  sum: ['阶梯杆的总变形', '$Δl_{AD}$ = −0.0167 mm（缩短）'],
  variants: [{
    phn: ['读题', '求轴力', '画轴力图', '分段求变形', '求总变形'],
    ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t41-2'], 3: ['t41-7'] },
    qz: { 3: ['CD 段和 BC 段轴力相同，变形是否相同？', ['不同，面积不同', '相同'], 0, '$Δl=#frac{F_Nl}{EA}$，CD 段面积小，变形大。'] },
    svg() {
      const y = 70, A = 80, B = 230, C = 380, Dx = 530;
      let s = D.wall(A, y - 36, y + 36, 1) + rect(A, C, y, 44) + rect(C, Dx, y, 26) + axl(A - 10, Dx + 20, y) + ld(B, y, 20, '20 kN', { bh: 44 }) + ld(Dx, y, -10, '10 kN', { bh: 26 });
      s += D.txt(A + 12, y - 30, 'A') + D.txt(B - 14, y - 30, 'B') + D.txt(C, y - 30, 'C') + D.txt(Dx - 14, y - 22, 'D') + D.dim(A, 120, B, 120, '100', { off: 12 }) + D.dim(B, 120, C, 120, '100', { off: 12 }) + D.dim(C, 120, Dx, 120, '100', { off: 12 });
      s += nDia([[A, B, 10], [B, C, -10], [C, Dx, -10]], 230, 3, { s: 2 });
      s += D.note((A + B) / 2, 300, 'Δl = 0.01 mm', { s: 3, c: 'r' }) + D.note((B + C) / 2, 300, 'Δl = −0.01 mm', { s: 3, c: 'r' }) + D.note((C + Dx) / 2, 300, 'Δl = −0.0167 mm', { s: 3, c: 'r' });
      return s;
    },
    steps: [
      ['读题', 'A 端固定。B 处作用 20 kN 向右，D 端作用 10 kN 向左。AB、BC 段面积 500 mm²，CD 段 300 mm²，各段长 100 mm。'],
      ['求轴力', '从右端取右段，免求约束力：$$F_{NCD}=F_{NBC}=-10 #t{kN}$$$$F_{NAB}=20-10=10 #t{kN}$$'],
      ['画轴力图', 'AB 段受拉，BC、CD 段受压，B 处突变 20 kN。'],
      ['分段求变形', '$Δl=#frac{F_Nl}{EA}$，E = 200×10³ MPa：$$Δl_{AB}=#frac{10*10^3*100}{200*10^3*500}=0.01 #t{mm}$$$$Δl_{BC}=-0.01 #t{mm}，Δl_{CD}=#frac{-10*10^3*100}{200*10^3*300}=-0.0167 #t{mm}$$'],
      ['求总变形', '各段变形代数相加：$$Δl_{AD}=0.01-0.01-0.0167=-0.0167 #t{mm}$$负值表示整个杆缩短 0.0167 mm。']
    ]
  }],
  write: [['解：（1）轴力：$F_{NAB}$ = 10 kN，$F_{NBC}=F_{NCD}$ = −10 kN。'], ['（2）各段变形：'], '$Δl_{AB}=#frac{F_{NAB}l_{AB}}{EA_{AB}}=#frac{10*10^3*100}{200*10^3*500} #t{mm}=0.01 #t{mm}$', '$Δl_{BC}=#frac{-10*10^3*100}{200*10^3*500} #t{mm}=-0.01 #t{mm}$', '$Δl_{CD}=#frac{-10*10^3*100}{200*10^3*300} #t{mm}=-0.0167 #t{mm}$', '$Δl_{AD}=Δl_{AB}+Δl_{BC}+Δl_{CD}=-0.0167 #t{mm}$', ['答：杆缩短 0.0167 mm。']],
  rd: ['取右段求轴力。', '', 'N、mm、MPa 配套，结果单位为 mm。', '轴力为负，变形为负。', 'CD 段面积 300 mm²。', '变形是代数量，带符号相加。'],
  ans: '$Δl_{AD}$ = −0.0167 mm，杆缩短 0.0167 mm。', pit: ['变形是代数量，受压段取负号。', 'E = 200 GPa = 200×10³ MPa。']
});

/* ================= 例 4-1-4 空心圆截面杆的强度校核 ================= */
reg({
  id: 'e41-4', nav: '例4', short: '空心杆强度校核', no: '例 4-1-4',
  tag: '任务一 · 例 4-1-4 · 图 4-1-27', title: '空心圆截面杆受拉，校核强度',
  orig: '图 4-1-27 所示空心圆截面杆，外径 D = 20 mm，内径 d = 15 mm，承受轴向载荷 F = 20 kN 作用，材料的屈服极限 $σ_s$ = 235 MPa，安全因数 $n_s$ = 1.5，试校核杆的强度。',
  given: 'D = 20 mm，d = 15 mm，F = 20 kN，$σ_s$ = 235 MPa，$n_s$ = 1.5', ask: '校核强度',
  kp: ['t41-4', 't41-8', 't41-11'],
  sum: ['空心杆强度校核', 'σ = 145.5 MPa < [σ] = 156.7 MPa，强度足够'],
  variants: [{
    phn: ['读题', '求轴力', '许用应力', '强度校核'],
    ph: [0, 1, 2, 3],
    kst: { 2: ['t41-11'], 3: ['t41-4'] },
    qz: { 2: ['塑性材料的极限应力取什么？', ['屈服极限 $σ_s$', '强度极限 $σ_b$'], 0, '塑性材料达到 $σ_s$ 就产生显著塑性变形。'] },
    svg() {
      const y = 80;
      let s = rect(100, 400, y, 40) + D.ln(100, y - 15, 400, y - 15, 'dsh') + D.ln(100, y + 15, 400, y + 15, 'dsh') + axl(80, 420, y) + ld(100, y, -1, 'F', { tip: 0, len: 56, bh: 40 }) + ld(400, y, 1, 'F', { tip: 0, len: 56, bh: 40 });
      s += ring(560, y, 40, 30) + D.dim(520, y + 58, 600, y + 58, 'D', { off: 12 }) + D.dim(530, y, 590, y, 'd', { off: -10 });
      s += D.note(250, 150, '[σ] = 156.7 MPa', { s: 2, c: 'r' }) + D.note(250, 175, 'σ = 145.5 MPa', { s: 3, c: 'r' });
      return s;
    },
    steps: [
      ['读题', '空心圆管两端受拉力 F = 20 kN，材料为塑性材料，已知屈服极限和安全因数。'],
      ['求轴力', '杆只在两端受力：$$F_N=F=20 #t{kN}$$'],
      ['许用应力', '塑性材料以 $σ_s$ 为极限应力：$$[σ]=#frac{σ_s}{n_s}=#frac{235}{1.5}=156.7 #t{MPa}$$'],
      ['校核强度', '$$σ=#frac{F_N}{A}=#frac{4F}{π(D^2-d^2)}=#frac{4*20*10^3}{π(20^2-15^2)}=145.5 #t{MPa}$$145.5 MPa < 156.7 MPa，强度足够。']
    ]
  }],
  write: ['$F_N=F=20 #t{kN}$', '$[σ]=#frac{σ_s}{n_s}=#frac{235}{1.5} #t{MPa}=156.7 #t{MPa}$', '$σ=#frac{4F}{π(D^2-d^2)}=#frac{4*20*10^3}{π(20^2-15^2)} #t{MPa}=145.5 #t{MPa}<[σ]$', ['答：杆的强度足够。']],
  rd: ['截面法。', '塑性材料取 $σ_s$；脆性材料取 $σ_b$。', '空心圆面积 $#frac{π}{4}(D^2-d^2)$。'],
  ans: 'σ = 145.5 MPa < [σ] = 156.7 MPa，强度足够。', pit: ['塑性材料用 $σ_s$，脆性材料用 $σ_b$ 求许用应力。']
});

/* ================= 例 4-1-5 简易悬臂吊车 ================= */
const svg5 = () => {
  const A = [80, 60], C = [80, 200], B = [80 + 140 / Math.tan(30 * RAD), 200];
  let s = D.g(D.fixed(...A, 90) + D.fixed(...C, 90), { dk: 1, du: 2 }) + D.g(D.rod([A, B]) + D.rod([C, B]), { dk: 1, du: 2 }) + D.pin(...A) + D.pin(...C) + D.pin(...B);
  s += D.txt(A[0] + 14, A[1] - 10, 'A') + D.txt(C[0] + 10, C[1] + 24, 'C') + D.txt(B[0] + 16, B[1] - 12, 'B') + D.note(200, 118, '1') + D.note(200, 192, '2');
  s += D.g(D.arc(...B, 50, 150, 180, '30°', { lo: 16 }), { dk: 1, du: 2 }) + D.af(...B, 64, 270, { g: 6, l: 'F_G', lp: [B[0] + 22, B[1] + 66] });
  s += D.af(...B, 74, 150, { c: 'u', s: 1, g: 8, l: 'F_{N1}', lp: pol(...B, 96, 140) }) + D.ai(...B, 70, 0, { c: 'u', s: 1, g: 8, l: 'F_{N2}', lp: [B[0] - 60, B[1] + 24] });
  return s;
};
const T5 = ['悬臂吊车：AB 为圆截面钢杆，$A_1$ = 600 mm²，$[σ_+]$ = 160 MPa；BC 为木杆，$A_2$ = 10×10³ mm²，$[σ_-]$ = 7 MPa。AB 与水平杆 BC 成 30°。', '取节点 B，AB、BC 为二力杆，设 AB 受拉、BC 受压：$$ΣF_y=0：F_{N1}sin30°-F_G=0 ⇒ F_{N1}=2F_G$$$$ΣF_x=0：F_{N2}-F_{N1}cos30°=0 ⇒ F_{N2}=#sqrt{3}F_G$$'];
reg({
  id: 'e41-5', nav: '例5', short: '悬臂吊车三类计算', no: '例 4-1-5',
  tag: '任务一 · 例 4-1-5 · 图 4-1-28', title: '简易悬臂吊车：校核强度、求许可载荷、设计截面',
  orig: '简易悬臂吊车如图 4-1-28 所示，AB 为圆截面钢杆，面积 $A_1$ = 600 mm²，许用拉应力 $[σ_+]$ = 160 MPa；BC 为圆截面木杆，面积 $A_2$ = 10×10³ mm²，许用压应力 $[σ_-]$ = 7 MPa，若起吊重量 $F_G$ = 45 kN，问此结构是否安全。若不安全，如何使结构安全（确定许可载荷，或重新设计 BC 杆的截面面积）？',
  given: '$A_1$ = 600 mm²，$[σ_+]$ = 160 MPa；$A_2$ = 10×10³ mm²，$[σ_-]$ = 7 MPa；$F_G$ = 45 kN；AB 与 BC 夹角 30°', ask: '（1）校核强度；（2）许可载荷；（3）BC 杆所需面积',
  kp: ['t41-11', 't41-4', 't41-2'],
  sum: ['悬臂吊车', '$σ_{BC}$ = 7.8 MPa > 7 MPa，不安全；许可载荷 40.4 kN；BC 杆面积至少 11.1×10³ mm²'],
  variants: [{
    label: '校核强度',
    phn: ['读题', '求轴力', '校核 AB', '校核 BC'], ph: [0, 1, 2, 3],
    kst: { 1: ['t41-2'], 2: ['t41-11'] },
    qz: { 3: ['结构是否安全？', ['安全', '不安全'], 1, '只要有一根杆强度不足，结构就不安全。'] },
    svg: svg5,
    steps: [['读题', T5[0]], ['求两杆轴力', T5[1] + '代入 $F_G$ = 45 kN：$F_{N1}$ = 90 kN，$F_{N2}$ = 77.9 kN。'],
      ['校核 AB 杆', '$$σ_{AB}=#frac{F_{N1}}{A_1}=#frac{90*10^3}{600}=150 #t{MPa}<[σ_+]$$'],
      ['校核 BC 杆', '$$σ_{BC}=#frac{F_{N2}}{A_2}=#frac{77.9*10^3}{10*10^3}=7.8 #t{MPa}>[σ_-]$$BC 杆强度不足，结构不安全。']],
    write: ['$ΣF_y=0：F_{N1}sin30°-F_G=0，F_{N1}=2F_G=90 #t{kN}$', '$ΣF_x=0：F_{N2}-F_{N1}cos30°=0，F_{N2}=#sqrt{3}F_G=77.9 #t{kN}$', '$σ_{AB}=#frac{90*10^3}{600} #t{MPa}=150 #t{MPa}<[σ_+]=160 #t{MPa}$', '$σ_{BC}=#frac{77.9*10^3}{10*10^3} #t{MPa}=7.8 #t{MPa}>[σ_-]=7 #t{MPa}$', ['答：BC 杆强度不足，结构不安全。']],
    ans: '$σ_{AB}$ = 150 MPa < 160 MPa；$σ_{BC}$ = 7.8 MPa > 7 MPa，结构不安全。'
  }, {
    label: '许可载荷',
    phn: ['读题', '求轴力', 'AB 的许可载荷', 'BC 的许可载荷', '取最小值'], ph: [0, 1, 2, 3, 4],
    kst: { 2: ['t41-11'] },
    qz: { 4: ['许可载荷取哪个值？', ['48 kN', '40.4 kN'], 1, '两根杆都要满足强度条件，取较小值。'] },
    svg: svg5,
    steps: [['读题', T5[0] + '求吊车的最大起吊重量。'], ['用 $F_G$ 表示轴力', T5[1]],
      ['AB 杆', '$$F_{N1}=2F_G≤[σ_+]A_1 ⇒ F_G≤#frac{160*600}{2}=48 #t{kN}$$'],
      ['BC 杆', '$$F_{N2}=#sqrt{3}F_G≤[σ_-]A_2 ⇒ F_G≤#frac{7*10*10^3}{#sqrt{3}}=40.4 #t{kN}$$'],
      ['取最小值', '$$[F_G]=40.4 #t{kN}$$']],
    write: ['$AB 杆：2F_G≤[σ_+]A_1，F_G≤#frac{160*600}{2} #t{N}=48 #t{kN}$', '$BC 杆：#sqrt{3}F_G≤[σ_-]A_2，F_G≤#frac{7*10*10^3}{#sqrt{3}} #t{N}=40.4 #t{kN}$', ['答：许可载荷 $[F_G]$ = 40.4 kN。']],
    ans: '许可载荷 $[F_G]$ = 40.4 kN。'
  }, {
    label: '设计截面',
    phn: ['读题', '求轴力', '设计截面'], ph: [0, 1, 2],
    kst: { 2: ['t41-11'] },
    svg: svg5,
    steps: [['读题', T5[0] + '$F_G$ = 45 kN 不变，求 BC 杆所需的最小面积。'], ['BC 杆的轴力', T5[1] + '$F_{N2}$ = 77.9 kN。'],
      ['设计截面', '$$A_2≥#frac{F_{N2}}{[σ_-]}=#frac{77.9*10^3}{7}=11.1*10^3 #t{mm}^2$$']],
    write: ['$F_{N2}=#sqrt{3}F_G=77.9 #t{kN}$', '$A_2≥#frac{F_{N2}}{[σ_-]}=#frac{77.9*10^3}{7} #t{mm}^2=11.1*10^3 #t{mm}^2$', ['答：BC 杆面积至少为 11.1×10³ mm²。']],
    ans: 'BC 杆截面面积至少 11.1×10³ mm²。'
  }],
  pit: ['钢杆受拉、木杆受压，许用应力分别用 $[σ_+]$、$[σ_-]$。', '求结构的许可载荷时，取各杆算出的最小值。']
});

/* ================= 例 4-1-6 两端固定杆 ================= */
reg({
  id: 'e41-6', nav: '例6', short: '两端固定杆约束力', no: '例 4-1-6',
  tag: '任务一 · 例 4-1-6 · 图 4-1-29', title: '两端固定的等截面直杆，求两端约束力',
  orig: '图 4-1-29 所示 AB 杆两端固定，在截面 C 处承受轴向载荷 F 的作用。设抗拉（压）刚度 EA 为常数，试求杆件两端的约束力。',
  given: 'AC = $l_1$，CB = $l_2$，EA 为常数，F 作用于 C，向右', ask: '$F_A$、$F_B$',
  kp: ['t41-12', 't41-7'],
  sum: ['两端固定杆的约束力', '$F_A=#frac{Fl_2}{l_1+l_2}$，$F_B=#frac{Fl_1}{l_1+l_2}$'],
  variants: [{
    phn: ['读题', '平衡方程', '变形协调', '物理方程', '联立求解'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t41-12'], 3: ['t41-7'] },
    qz: { 2: ['变形协调条件是什么？', ['$Δl_{AC}+Δl_{CB}=0$', '$Δl_{AC}=Δl_{CB}$'], 0, '两端固定，杆的总长不变。'] },
    params: { r: { label: '<i>l</i><sub>1</sub>/(<i>l</i><sub>1</sub> + <i>l</i><sub>2</sub>)', min: 0.2, max: 0.8, step: 0.05, val: 0.4, fmt: v => v.toFixed(2) } },
    readout: P => `$F_A$ = <b>${fx(1 - P.r, 2)}F</b>，$F_B$ = <b>${fx(P.r, 2)}F</b>`,
    svg(P) {
      const y = 80, h = 40, A = 80, B = 480, C = A + (B - A) * P.r;
      let s = D.g(D.wall(A, y - 44, y + 44, 1) + D.wall(B, y - 44, y + 44, -1), { dk: 1 }) + rect(A, B, y, h) + axl(A - 10, B + 10, y) + ld(C, y, 1, 'F', { tip: 0, len: 50, bh: h });
      s += D.txt(A + 12, y + 40, 'A') + D.txt(B - 12, y + 40, 'B') + D.txt(C, y + 40, 'C') + D.dim(A, 20, C, 20, 'l₁', { off: -10 }) + D.dim(C, 20, B, 20, 'l₂', { off: -10 });
      s += ld(A, y, -1, 'F_A', { tip: 0, c: 'u', s: 1, len: 50, ly: y + 30 }) + ld(B, y, -1, 'F_B', { c: 'u', s: 1, len: 50, ly: y + 30 });
      s += nDia([[A, C, (1 - P.r) * 50, SB('F', 'A')], [C, B, -P.r * 50, SB('F', 'B')]], 230, 1.2, { s: 4 });
      return s;
    },
    steps: [
      ['读题', '杆两端固定，C 处受轴向力 F。两端各有一个轴向约束力，共线力系只有一个平衡方程。'],
      ['平衡方程', '设 $F_A$、$F_B$ 均向左：$$ΣF_x=0：F-F_A-F_B=0$$两个未知力、一个方程，为一次超静定。'],
      ['变形协调方程', 'AC 段伸长，CB 段缩短，两端固定使杆总长不变：$$Δl_{AC}+Δl_{CB}=0$$'],
      ['胡克定律', 'AC 段 $F_{N1}=F_A$，CB 段 $F_{N2}=-F_B$：$$Δl_{AC}=#frac{F_Al_1}{EA}，Δl_{CB}=-#frac{F_Bl_2}{EA}$$代入得补充方程 $F_Al_1-F_Bl_2=0$。'],
      ['联立求解', '$$F_A=#frac{Fl_2}{l_1+l_2}，F_B=#frac{Fl_1}{l_1+l_2}$$均为正，方向与假设相同。载荷离哪端近，哪端约束力大。']
    ]
  }],
  write: ['$ΣF_x=0：F-F_A-F_B=0$', '$Δl_{AC}+Δl_{CB}=0$', '$#frac{F_Al_1}{EA}-#frac{F_Bl_2}{EA}=0$', '$F_A=#frac{Fl_2}{l_1+l_2}，F_B=#frac{Fl_1}{l_1+l_2}$'],
  rd: ['平衡方程只有一个，不够解两个未知力。', '变形协调：总变形为零。', '物理方程：用胡克定律把变形写成力。', '联立平衡方程和补充方程。'],
  ans: '$F_A=#frac{Fl_2}{l_1+l_2}$，$F_B=#frac{Fl_1}{l_1+l_2}$。', pit: ['CB 段受压，轴力为 $-F_B$，变形带负号。']
});

/* ================= 思考与练习 1～8 ================= */
reg({
  id: 'h41-1', nav: '1', short: '拉压杆截面上的应力', think: 1,
  tag: 'P240 · 第 1 题 · 思考题', title: '轴向拉、压杆件横截面上、斜截面上分别有什么应力？如何分布？',
  orig: '轴向拉、压杆件横截面上、斜截面上分别有什么应力？是如何分布的？', given: '', ask: '回答',
  kp: ['t41-4', 't41-5'],
  sum: ['拉压杆截面上的应力', '横截面只有均布正应力；斜截面有均布的正应力和切应力'],
  variants: [{
    kst: { 0: ['t41-4', 't41-5'] },
    qz: { 0: ['横截面上有没有切应力？', ['没有，只有正应力', '有'], 0, ''] },
    steps: [['解答', '横截面上只有正应力，均匀分布，$σ=#frac{F_N}{A}$。<br>斜截面上既有正应力又有切应力，也均匀分布：$$σ_α=σcos^2α，τ_α=#frac{σ}{2}sin2α$$横截面上正应力最大；与轴线成 45° 的斜截面上切应力最大，为 σ/2。']]
  }],
  write: [['答：横截面上只有正应力，均匀分布，$σ=F_N/A$。斜截面上有正应力 $σ_α=σcos^2α$ 和切应力 $τ_α=#frac{σ}{2}sin2α$，均匀分布；$σ_{max}=σ$ 在横截面上，$τ_{max}=σ/2$ 在 45° 斜截面上。']],
  ans: '横截面：只有均布正应力 $σ=F_N/A$；斜截面：均布的 $σ_α=σcos^2α$、$τ_α=#frac{σ}{2}sin2α$。', pit: []
});
reg({
  id: 'h41-2', nav: '2', short: '低碳钢拉压的阶段', think: 1,
  tag: 'P240 · 第 2 题 · 思考题', title: '低碳钢拉、压过程的阶段，σp、σe、σs、σb 的含义，冷作硬化',
  orig: '低碳钢在拉、压过程中分别表现为几个阶段？$σ_p$、$σ_e$、$σ_s$、$σ_b$ 各表示什么？如何测定？冷作硬化现象有何特点？', given: '', ask: '回答',
  kp: ['t41-8', 't41-9', 't41-10'],
  sum: ['低碳钢拉压的阶段', '拉伸四阶段：弹性、屈服、强化、缩颈；压缩测不出强度极限'],
  variants: [{
    kst: { 0: ['t41-8'], 1: ['t41-10'], 2: ['t41-9'] },
    qz: { 0: ['低碳钢拉伸分几个阶段？', ['3 个', '4 个', '5 个'], 1, ''] },
    svg() {
      const ox = 130, oy = 250, W = 360, H = 210, X = e => ox + e / 0.9 * W, Y = v => oy - v * H;
      let s = sAxes(ox, oy, W + 20, H + 30) + `<path d="${pth(sgSteel, 0, EE, X, Y, 200)}" style="stroke:var(--res);stroke-width:2.2;fill:none"/>`;
      [[SP, 'p', EP], [sgSteel(EB), 'e', EB], [SS, 's', EC], [0.96, 'b', ED]].forEach(([v, sb, e], i) => { s += D.ln(ox - 14 - 26 * i, Y(v), X(e), Y(v), 'dsh') + lev(ox - 14 - 26 * i, oy, Y(v), 'σ', sb); });
      [['A', EP, 12, 10], ['B', EB, -14, -8], ['C', EC, 2, -12], ['D', ED, 0, -12], ['E', EE, 10, -6]].forEach(([t, e, dx, dy]) => { s += D.txt(X(e) + dx, Y(sgSteel(e)) + dy, t); });
      s += D.g(`<path d="${pth(e => e <= EC ? sgSteel(e) : 0.515 + (e - EC) * 1.4, EC, 0.6, X, Y)}" style="stroke:var(--unk);stroke-width:2;fill:none;stroke-dasharray:6 4"/>` + D.note(X(0.6) - 10, Y(1.075) - 2, '压缩', { a: 'end' }), { s: 1 });
      return s;
    },
    steps: [
      ['拉伸的四个阶段', '弹性阶段 OB、屈服阶段 BC、强化阶段 CD、缩颈阶段 DE。<br>$σ_p$ 比例极限：应力与应变成正比的最高应力；$σ_e$ 弹性极限：卸载后变形能全部消失的最高应力；$σ_s$ 屈服极限：屈服阶段的最低应力；$σ_b$ 强度极限：曲线最高点的应力。'],
      ['压缩', '压缩时只有弹性、屈服两个阶段与拉伸重合，$σ_p$、$σ_s$、E 与拉伸相同；之后越压越扁，不断裂，测不出强度极限。'],
      ['测定与冷作硬化', '用标准试样做拉伸试验，记录 F-Δl 曲线，各特征点载荷除以原面积 A 得相应应力。<br>冷作硬化：拉过屈服后卸载再加载，比例极限提高，塑性降低，退火可消除。']
    ]
  }],
  write: [['答：拉伸分弹性、屈服、强化、缩颈四个阶段；压缩时弹性、屈服阶段与拉伸相同，之后越压越扁，测不出强度极限。'], ['$σ_p$ 为比例极限，$σ_e$ 为弹性极限，$σ_s$ 为屈服极限，$σ_b$ 为强度极限，由拉伸试验的 σ-ε 曲线确定（特征点载荷除以原面积）。'], ['冷作硬化：拉过屈服极限后卸载再加载，比例极限提高，塑性降低。']],
  ans: '拉伸四个阶段：弹性、屈服、强化、缩颈；$σ_p$、$σ_e$、$σ_s$、$σ_b$ 分别为比例、弹性、屈服、强度极限；冷作硬化使比例极限提高、塑性降低。', pit: ['$σ_s$ 取屈服阶段的最低应力。']
});
reg({
  id: 'h41-3', nav: '3', short: '强度条件与三类计算', think: 1,
  tag: 'P240 · 第 3 题 · 思考题', title: '什么是强度条件？杆件强度与哪些量有关？如何做三类强度计算？',
  orig: '什么是强度条件？杆件的强度与哪些量有关系？如何用来校核强度、设计截面和计算许可载荷？', given: '', ask: '回答',
  kp: ['t41-11'],
  sum: ['强度条件', '$σ_{max}=#frac{F_{Nmax}}{A}≤[σ]$；与轴力、截面面积、材料有关'],
  variants: [{
    kst: { 0: ['t41-11'] },
    qz: { 0: ['强度条件是哪个式子？', ['$σ_{max}≤[σ]$', '$Δl≤[Δl]$'], 0, ''] },
    steps: [['解答', '强度条件：杆内最大工作应力不超过许用应力，$$σ_{max}=#frac{F_{Nmax}}{A}≤[σ]$$强度与轴力 $F_N$、横截面面积 A 和材料的许用应力 [σ] 有关。<br>校核强度：算 $σ_{max}$ 与 [σ] 比较；设计截面：$A≥#frac{F_{Nmax}}{[σ]}$；许可载荷：$F_{Nmax}≤[σ]A$，再由轴力与载荷的关系求载荷。']]
  }],
  write: [['答：强度条件 $σ_{max}=#frac{F_{Nmax}}{A}≤[σ]$。强度与轴力、截面面积、材料的许用应力有关。校核：$σ_{max}≤[σ]$；设计截面：$A≥F_{Nmax}/[σ]$；许可载荷：$F_{Nmax}≤[σ]A$。']],
  ans: '$σ_{max}=F_{Nmax}/A≤[σ]$；与轴力、截面面积、材料有关；三类计算分别用 $σ_{max}≤[σ]$、$A≥F_{Nmax}/[σ]$、$F_{Nmax}≤[σ]A$。', pit: []
});
reg({
  id: 'h41-4', nav: '4', short: '胡克定律的形式', think: 1,
  tag: 'P240 · 第 4 题 · 思考题', title: '胡克定律有几种表达形式？应用条件？纵向、横向变形怎样算？',
  orig: '胡克定律有几种表达形式？其应用条件是什么？如何计算杆件的纵向变形和横向变形？', given: '', ask: '回答',
  kp: ['t41-7', 't41-6'],
  sum: ['胡克定律', '$σ=Eε$ 或 $Δl=#frac{F_Nl}{EA}$；应力不超过比例极限'],
  variants: [{
    kst: { 0: ['t41-7', 't41-6'] },
    qz: { 0: ['胡克定律的应用条件是？', ['应力不超过比例极限', '应力不超过强度极限'], 0, ''] },
    steps: [['解答', '两种形式：$σ=Eε$；$Δl=#frac{F_Nl}{EA}$。应用条件：应力不超过比例极限 $σ_p$。<br>纵向变形 $Δl=#frac{F_Nl}{EA}$，分段时代数相加；横向变形先求 $ε′=-με$，再 $Δd=ε′d$。']]
  }],
  write: [['答：$σ=Eε$ 和 $Δl=#frac{F_Nl}{EA}$ 两种，应力不超过比例极限时适用。纵向变形 $Δl=#frac{F_Nl}{EA}$；横向线应变 $ε′=-με$，横向变形 $Δd=ε′d$。']],
  ans: '$σ=Eε$、$Δl=#frac{F_Nl}{EA}$；应力不超过比例极限；$Δl=#frac{F_Nl}{EA}$，$Δd=-μεd$。', pit: []
});
reg({
  id: 'h41-5', nav: '5', short: '应力相同则应变相同？', think: 1,
  tag: 'P240 · 第 5 题 · 判断题', title: '轴力和横截面积相同，正应力一定相同，线应变也一定相同？',
  orig: '受轴向拉、压的杆件，只要轴力和横截面积相同，则横截面上的正应力一定相同，线应变也一定相同，这种说法对不对？为什么？', given: '', ask: '判断并说明理由',
  kp: ['t41-4', 't41-7'],
  sum: ['应力相同则应变相同？', '不对：正应力相同，线应变与材料的 E 有关'],
  variants: [{
    kst: { 0: ['t41-7'] },
    qz: { 0: ['这种说法对不对？', ['对', '不对'], 1, ''] },
    steps: [['解答', '不对。$σ=#frac{F_N}{A}$ 与材料无关，正应力一定相同；而 $ε=#frac{σ}{E}$，材料不同 E 不同，线应变不一定相同。']]
  }],
  write: [['答：不对。正应力 $σ=F_N/A$ 与材料无关，一定相同；线应变 $ε=σ/E$ 与弹性模量有关，材料不同时不同。']],
  ans: '不对。正应力相同，线应变还与材料的 E 有关。', pit: []
});
const H6 = [['内力与应力', '内力是截面上分布内力的合力，单位 N；应力是内力在截面上某点的分布集度，单位 Pa（MPa）。'],
  ['变形与应变', '变形是尺寸的绝对改变量，如 Δl，有长度单位；应变是单位长度的变形，如 $ε=Δl/l$，量纲为一。'],
  ['强度与刚度', '强度是构件抵抗破坏（断裂或显著塑性变形）的能力；刚度是构件抵抗变形的能力。'],
  ['工作载荷与许可载荷', '工作载荷是构件实际承受的载荷；许可载荷是按强度条件求得的构件能承受的最大载荷，$F_{Nmax}≤[σ]A$。']];
reg({
  id: 'h41-6', nav: '6', short: '四组概念的区别', think: 1,
  tag: 'P240 · 第 6 题 · 思考题', title: '内力与应力、变形与应变、强度与刚度、工作载荷与许可载荷的区别',
  orig: '指出下列概念的区别：（1）内力与应力；（2）变形与应变；（3）强度与刚度；（4）工作载荷与许可载荷。', given: '', ask: '说明区别',
  kp: ['t41-2', 't41-4', 't41-6', 't41-11'],
  sum: ['四组概念的区别', '内力是合力、应力是集度；变形是绝对量、应变是相对量；强度抗破坏、刚度抗变形；工作载荷是实际值、许可载荷是允许的最大值'],
  variants: H6.map(([t, x], i) => ({ label: `(${i + 1})`, kst: { 0: [['t41-4', 't41-6', 't41-11', 't41-11'][i]] }, qz: i === 0 ? { 0: ['应力的单位是什么？', ['N', 'MPa'], 1, ''] } : undefined, steps: [[t, x]] })),
  write: H6.map(([t, x], i) => [`（${i + 1}）${t}：${x}`]),
  ans: '内力是合力，应力是分布集度；变形是绝对量，应变是相对量；强度是抵抗破坏的能力，刚度是抵抗变形的能力；工作载荷是实际载荷，许可载荷是强度允许的最大载荷。', pit: []
});
reg({
  id: 'h41-7', nav: '7', short: '不同材料的两根杆', think: 1,
  tag: 'P240 · 第 7 题 · 思考题', title: '两根不同材料的等截面杆受相同拉力，比较应力、强度、变形',
  orig: '两根不同材料的等截面杆，承受相同的轴向拉力，它们的横截面和长度都相等。试说明：（1）横截面上的应力是否相等？（2）强度是否相同？（3）纵向变形是否相同？为什么？', given: '', ask: '回答（1）（2）（3）',
  kp: ['t41-4', 't41-7', 't41-11'],
  sum: ['不同材料的两根杆', '应力相等；强度不同；纵向变形不同'],
  variants: [{
    kst: { 0: ['t41-4', 't41-11'] },
    qz: { 0: ['两杆横截面上的应力是否相等？', ['相等', '不相等'], 0, ''] },
    steps: [['解答', '（1）相等，$σ=#frac{F_N}{A}$ 与材料无关。<br>（2）不同，材料的极限应力和许用应力不同。<br>（3）不同，$Δl=#frac{F_Nl}{EA}$，弹性模量 E 不同。']]
  }],
  write: [['答：（1）相等，$σ=F_N/A$ 与材料无关；（2）不同，两种材料的许用应力不同；（3）不同，$Δl=F_Nl/(EA)$，E 不同。']],
  ans: '（1）应力相等；（2）强度不同；（3）纵向变形不同。', pit: []
});
reg({
  id: 'h41-8', nav: '8', short: '钢杆与铝杆的应变', think: 1,
  tag: 'P240 · 第 8 题 · 思考题', title: '钢杆与铝杆：应力相同时谁应变大？应变相同时谁应力大？',
  orig: '若有两根拉杆，一为钢质（E = 200 GPa），一为铝质（E = 70 GPa），试比较：在应力相同的情况下，哪种材料的应变大？在相同应变的情况下，哪种材料的应力大？', given: '$E_钢$ = 200 GPa，$E_铝$ = 70 GPa', ask: '比较应变、应力',
  kp: ['t41-7'],
  sum: ['钢杆与铝杆', '应力相同铝的应变大（2.86 倍）；应变相同钢的应力大（2.86 倍）'],
  variants: [{
    kst: { 0: ['t41-7'] },
    qz: { 0: ['应力相同时，哪种材料的应变大？', ['钢', '铝'], 1, ''] },
    params: { s: { label: '应力 σ', min: 20, max: 140, step: 5, val: 70, fmt: v => v + ' MPa' } },
    readout: P => `钢 ε = ${fx(P.s / 200, 3)}×10⁻³，铝 ε = <b>${fx(P.s / 70, 3)}×10⁻³</b>`,
    svg(P) {
      const ox = 60, oy = 220, X = e => ox + e * 1e3 * 120, Y = v => oy - v * 1.2;
      let s = sAxes(ox, oy, 300, 190) + D.ln(ox, oy, X(150 / 200e3), Y(150), 'ln') + D.ln(ox, oy, X(150 / 70e3), Y(150), 'ln');
      s += D.note(X(150 / 200e3) + 6, Y(150) - 2, '钢 E = 200 GPa', { a: 'start' }) + D.note(X(150 / 70e3) + 6, Y(150) + 14, '铝 E = 70 GPa', { a: 'start' });
      s += D.ln(ox, Y(P.s), X(P.s / 70e3), Y(P.s), 'dsh') + `<circle cx="${f(X(P.s / 200e3))}" cy="${f(Y(P.s))}" r="5" class="kdot"/><circle cx="${f(X(P.s / 70e3))}" cy="${f(Y(P.s))}" r="5" class="kdot"/>`;
      return s;
    },
    steps: [['解答', '由胡克定律 $ε=#frac{σ}{E}$：应力相同时，E 小的铝应变大，是钢的 $#frac{200}{70}=2.86$ 倍。<br>由 $σ=Eε$：应变相同时，E 大的钢应力大，是铝的 2.86 倍。']]
  }],
  write: [['答：由 $ε=σ/E$，应力相同时铝的应变大，为钢的 2.86 倍；由 $σ=Eε$，应变相同时钢的应力大，为铝的 2.86 倍。']],
  ans: '应力相同时铝的应变大；应变相同时钢的应力大（均为 2.86 倍）。', pit: []
});

/* ================= 第 9 题 各杆轴力图 ================= */
const P9 = {
  a: { wall: 1, L: [[60, 0], [215, -20, '20 kN'], [370, -20, '20 kN'], [520, 30, '30 kN']], cuts: [[450, '1'], [300, '2'], [130, '3']], N: [-10, 10, 30], sc: 2.4,
    tx: ['左端固定。截面 1-1、2-2 都取右段，截面 3-3 也取右段（免求固定端约束力）。', '$$F_{N1}=30 #t{kN}$$$$F_{N2}=30-20=10 #t{kN}$$$$F_{N3}=30-20-20=-10 #t{kN}$$'], ans: '$F_{N1}$ = 30 kN，$F_{N2}$ = 10 kN，$F_{N3}$ = −10 kN' },
  b: { wall: 0, L: [[60, 5, '5 kN', 1], [230, -15, '15 kN'], [380, 20, '20 kN', 0], [520, -10, '10 kN']], cuts: [[130, '1'], [310, '2'], [450, '3']], N: [-5, 10, -10], sc: 3,
    tx: ['杆两端自由，校核平衡：5 − 15 + 20 − 10 = 0。截面 1-1、2-2 取左段，3-3 取右段。', '$$F_{N1}=-5 #t{kN}$$$$F_{N2}=-5+15=10 #t{kN}$$$$F_{N3}=-10 #t{kN}$$'], ans: '$F_{N1}$ = −5 kN，$F_{N2}$ = 10 kN，$F_{N3}$ = −10 kN' },
  c: { wall: 1, step: 1, L: [[60, 0], [260, -2, '2F'], [450, 1, 'F']], cuts: [[350, '1'], [160, '2']], N: [-1, 1], sc: 30,
    tx: ['左端固定的阶梯杆，台阶处受 2F 向左，右端受 F 向右。两个截面都取右段。', '$$F_{N1}=F$$$$F_{N2}=F-2F=-F$$'], ans: '$F_{N1}=F$，$F_{N2}=-F$' },
  d: { wall: 0, L: [[120, 1, 'F', 1], [300, -2, '2F'], [480, 1, 'F', 0]], cuts: [[210, '1'], [390, '2']], N: [-1, 1], sc: 30,
    tx: ['两端各受 F，中点受 2F 向左，F − 2F + F = 0。截面 1-1 取左段，2-2 取右段。', '$$F_{N1}=-F$$$$F_{N2}=F$$'], ans: '$F_{N1}=-F$，$F_{N2}=F$' }
};
function p9svg(k) {
  const g = P9[k], y = 70, x0 = g.L[0][0], x1 = g.L[g.L.length - 1][0];
  let s = g.wall ? D.wall(x0, y - 36, y + 36, 1) : '';
  s += g.step ? rect(x0, g.L[1][0], y, 44) + rect(g.L[1][0], x1, y, 26) : rect(x0, x1, y, 36);
  s += axl(x0 - 10, x1 + 14, y);
  g.L.forEach(([x, F, l, tip]) => { if (F) s += ld(x, y, F, l, { tip, bh: g.step ? 44 : 36 }); });
  g.cuts.forEach(([x, n]) => { s += cut(x, y, g.step ? 44 : 36, n); });
  const xs = g.L.map(p => p[0]), segs = [];
  for (let i = 0; i < xs.length - 1; i++) segs.push([xs[i], xs[i + 1]]);
  const unit = k === 'c' || k === 'd' ? 'F' : 'kN';
  const lab = N => unit === 'F' ? (Math.abs(N) === 1 ? 'F' : Math.abs(N) + 'F') : Math.abs(N) + ' kN';
  const Ns = segs.map(([a, b]) => { const c = g.cuts.find(([x]) => x > a && x < b); return c ? g.NC[c[1]] : 0; });
  s += nDia(segs.map(([a, b], i) => [a, b, Ns[i], Ns[i] ? lab(Ns[i]) : '']), 230, g.sc, { s: 2 });
  return s;
}
// 截面号 → 轴力
P9.a.NC = { 1: 30, 2: 10, 3: -10 }; P9.b.NC = { 1: -5, 2: 10, 3: -10 }; P9.c.NC = { 1: 1, 2: -1 }; P9.d.NC = { 1: -1, 2: 1 };
reg({
  id: 'h41-9', nav: '9', short: '各杆轴力图',
  tag: 'P240 · 第 9 题 · 图 4-1-33', title: '求各杆指定截面的轴力，并画轴力图',
  orig: '试求图 4-1-33 中各杆指定截面的轴力，并画出各杆的轴力图。', given: '见图 4-1-33 a～d', ask: '指定截面的轴力，轴力图',
  kp: ['t41-2', 't41-3'],
  sum: ['各杆指定截面的轴力', 'a）30、10、−10 kN；b）−5、10、−10 kN；c）F、−F；d）−F、F'],
  variants: ['a', 'b', 'c', 'd'].map(k => ({
    label: k, phn: ['读题', '截面法求轴力', '画轴力图'], ph: [0, 1, 2],
    kst: { 1: ['t41-2'], 2: ['t41-3'] },
    qz: k === 'a' ? { 1: ['截面 3-3 取哪一段计算最简单？', ['左段（要先求固定端约束力）', '右段'], 1, '右段上的载荷都已知，不用求约束力。'] } : k === 'b' ? { 1: ['截面 1-1 的轴力是拉力还是压力？', ['拉力', '压力'], 1, '左段只有 5 kN 指向杆内。'] } : undefined,
    svg: () => p9svg(k),
    steps: [['读题', P9[k].tx[0]], ['截面法求轴力', '轴力均按拉力假设。' + P9[k].tx[1]], ['画轴力图', '以集中力作用点为界分段，正值在 x 轴上方，负值在下方。']],
    ans: P9[k].ans + '。'
  })),
  write: ['$a）F_{N1}=30 #t{kN}，F_{N2}=10 #t{kN}，F_{N3}=-10 #t{kN}$', '$b）F_{N1}=-5 #t{kN}，F_{N2}=10 #t{kN}，F_{N3}=-10 #t{kN}$', '$c）F_{N1}=F，F_{N2}=-F$', '$d）F_{N1}=-F，F_{N2}=F$', ['轴力图见图。']],
  ans: 'a）30 kN、10 kN、−10 kN；b）−5 kN、10 kN、−10 kN；c）F、−F；d）−F、F。', pit: ['截面上的轴力按拉力假设，负值为压力。', '取外力少的一段计算，固定端一侧可以不求约束力。']
});

/* ================= 第 10 题 圆钢杆的应力与应变 ================= */
reg({
  id: 'h41-10', nav: '10', short: '钢杆应力与应变',
  tag: 'P240 · 第 10 题', title: '圆截面钢杆受拉伸长，求正应力和纵向线应变',
  orig: '圆截面钢杆长 l = 3 m，直径 d = 25 mm，两端受到 F = 100 kN 的轴向拉力作用时伸长 Δl = 2.5 mm。试计算钢杆横截面上的正应力 σ 和纵向线应变 ε。',
  given: 'l = 3 m，d = 25 mm，F = 100 kN，Δl = 2.5 mm', ask: 'σ、ε',
  kp: ['t41-4', 't41-6'],
  sum: ['钢杆的 σ 和 ε', 'σ = 203.7 MPa，ε = 8.33×10⁻⁴'],
  variants: [{
    phn: ['读题', '求轴力', '求应力', '求应变'], ph: [0, 1, 2, 3],
    kst: { 2: ['t41-4'], 3: ['t41-6'] },
    svg() {
      const y = 70;
      let s = rect(100, 400, y, 36) + axl(80, 440, y) + ld(100, y, -1, 'F', { tip: 0, len: 56 }) + ld(422, y, 1, 'F', { tip: 0, len: 56 }) + D.dim(100, 120, 400, 120, 'l = 3 m', { off: 12 }) + D.dim(150, y + 18, 150, y - 18, 'd', { off: -10 });
      s += `<rect x="400" y="${y - 18}" width="22" height="36" class="dsh"/>` + D.dim(400, 30, 422, 30, 'Δl', { off: -10 });
      return s;
    },
    steps: [
      ['读题', '圆钢杆两端受拉，已测得伸长量。l = 3 m = 3000 mm。'],
      ['求轴力', '$$F_N=F=100 #t{kN}$$'],
      ['求正应力', '$$A=#frac{π}{4}d^2=#frac{π}{4}*25^2=490.9 #t{mm}^2$$$$σ=#frac{F_N}{A}=#frac{100*10^3}{490.9}=203.7 #t{MPa}$$'],
      ['求线应变', '$$ε=#frac{Δl}{l}=#frac{2.5}{3000}=8.33*10^{-4}$$']
    ]
  }],
  write: ['$F_N=F=100 #t{kN}，A=#frac{π}{4}*25^2=490.9 #t{mm}^2$', '$σ=#frac{F_N}{A}=#frac{100*10^3}{490.9} #t{MPa}=203.7 #t{MPa}$', '$ε=#frac{Δl}{l}=#frac{2.5}{3000}=8.33*10^{-4}$'],
  rd: ['圆截面面积。', 'N/mm² = MPa。', 'l 换算成 mm，与 Δl 单位一致。'],
  ans: 'σ = 203.7 MPa，ε = 8.33×10⁻⁴。', pit: ['求 ε 时 l 与 Δl 用同一单位。']
});

/* ================= 第 11 题 零件的最大正应力 ================= */
reg({
  id: 'h41-11', nav: '11', short: '带孔零件最大应力',
  tag: 'P240 · 第 11 题 · 图 4-1-34', title: '零件受拉力 F = 40 kN，求最大正应力',
  orig: '如图 4-1-34 所示零件受力 F = 40 kN，其尺寸如图所示。试求最大正应力。',
  given: 'F = 40 kN；上部宽 50 mm、厚 20 mm，孔径 φ22；下部叉口每侧宽 15 mm，端部 φ50，孔径 φ22', ask: '$σ_{max}$',
  kp: ['t41-4', 't41-13'],
  sum: ['零件的最大正应力', '$σ_{max}$ = 71.43 MPa（上部销孔截面）'],
  variants: [{
    phn: ['读题', '求轴力', '比较截面面积', '求最大应力'], ph: [0, 1, 2, 3],
    kst: { 2: ['t41-4'], 3: ['t41-13'] },
    qz: { 2: ['哪个截面最危险？', ['上部销孔截面', '叉口销孔截面', '中部实心截面'], 0, '三个截面轴力相同，上部销孔截面净面积最小。'] },
    svg() {
      let s = `<path d="M80,120 A50,50 0 0 1 180,120 L180,260 L150,260 L150,320 L110,320 L110,260 L80,260 Z" class="body"/><circle cx="130" cy="120" r="22" class="hole"/>`;
      s += `<rect x="80" y="260" width="30" height="80" class="body"/><rect x="150" y="260" width="30" height="80" class="body"/><rect x="110" y="275" width="40" height="55" class="body"/><rect x="62" y="296" width="136" height="20" class="body"/>`;
      s += D.af(130, 70, 50, 90, { g: 0, l: 'F', lp: [146, 32] }) + D.af(130, 330, 40, 270, { g: 0, l: 'F', lp: [118, 372] });
      s += D.dim(80, 410, 180, 410, '50', { off: 12 }) + D.dim(80, 388, 110, 388, '15', { off: -8 }) + D.dim(150, 388, 180, 388, '15', { off: -8 });
      s += `<rect x="260" y="70" width="40" height="200" class="body"/><circle cx="280" cy="300" r="50" class="body"/><circle cx="280" cy="300" r="22" style="${SEC}"/>`;
      s += D.ln(260, 98, 300, 98, 'dsh') + D.ln(260, 142, 300, 142, 'dsh') + D.dim(260, 50, 300, 50, '20', { off: -10 }) + D.dim(230, 410, 330, 410, 'φ50', { off: 12 }) + D.note(320, 270, 'φ22', { a: 'start' }) + D.note(150, 96, 'φ22', { a: 'start' });
      s += D.g(D.ln(66, 120, 194, 120, 'cut') + D.note(60, 124, '1', { a: 'end' }), { s: 2 });
      s += D.g(`<rect x="400" y="90" width="42" height="60" style="${SEC}"/><rect x="508" y="90" width="42" height="60" style="${SEC}"/>` + D.dim(400, 170, 550, 170, '50', { off: 12 }) + D.dim(442, 70, 508, 70, '22', { off: -8 }) + D.dim(570, 150, 570, 90, '20', { off: -10 }) + D.note(475, 124, '孔') + D.note(475, 215, 'A = (50 − 22) × 20 = 560 mm²', { c: 'r' }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '左为主视图，右为侧视图。上部板宽 50 mm、厚 20 mm，开 φ22 销孔；下部为叉口，两侧板各宽 15 mm，端部为 φ50 圆头，开 φ22 孔。上下销孔各受拉力 F。'],
      ['求轴力', '零件两端受一对拉力，各横截面轴力相同：$$F_N=F=40 #t{kN}$$'],
      ['比较截面面积', '上部销孔截面 1-1：$$A_1=(50-22)*20=560 #t{mm}^2$$叉口销孔截面：$A_2=2*15*(50-22)=840$ mm²<br>中部实心截面：$A_3=50*20=1000$ mm²'],
      ['求最大应力', '面积最小的截面 1-1 应力最大：$$σ_{max}=#frac{F_N}{A_1}=#frac{40*10^3}{560}=71.43 #t{MPa}$$']
    ]
  }],
  write: ['$F_N=F=40 #t{kN}$', '$A_1=(50-22)*20=560 #t{mm}^2，A_2=2*15*(50-22)=840 #t{mm}^2，A_3=50*20=1000 #t{mm}^2$', '$σ_{max}=#frac{F_N}{A_1}=#frac{40*10^3}{560} #t{MPa}=71.43 #t{MPa}$'],
  rd: ['各截面轴力都等于 F。', '销孔截面要扣除孔径；叉口有两侧板。', '取面积最小的截面。'],
  ans: '$σ_{max}$ = 71.43 MPa，在上部销孔截面上。', pit: ['开孔截面的面积要扣掉孔，按净面积算。', '孔边实际有应力集中，这里求的是截面平均应力。']
});

/* ================= 第 12 题 厂房立柱 ================= */
reg({
  id: 'h41-12', nav: '12', short: '厂房立柱应力变形',
  tag: 'P240 · 第 12 题 · 图 4-1-35', title: '厂房立柱：轴力图、各段应力、最大正应力和纵向变形',
  orig: '厂房立柱如图 4-1-35 所示，它受到屋顶作用的载荷 $F_1$ = 120 kN，吊车作用的载荷 $F_2$ = 100 kN，其弹性模量 E = 18 GPa，$l_1$ = 3 m，$l_2$ = 7 m，横截面面积 $A_1$ = 400 cm²，$A_2$ = 600 cm²，试画出其轴力图，并求各段横截面上的应力、最大正应力及纵向变形。',
  given: '$F_1$ = 120 kN，两个 $F_2$ 各 100 kN；E = 18 GPa；$l_1$ = 3 m，$l_2$ = 7 m；$A_1$ = 400 cm²，$A_2$ = 600 cm²', ask: '轴力图；$σ_1$、$σ_2$、$σ_{max}$；Δl',
  kp: ['t41-3', 't41-4', 't41-5', 't41-7'],
  sum: ['厂房立柱', '$σ_1$ = −3 MPa，$σ_2$ = −5.33 MPa，$τ_{max}$ = 2.67 MPa，Δl = −2.574 mm'],
  variants: [{
    phn: ['读题', '求轴力', '画轴力图', '求应力', '求变形'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t41-2'], 2: ['t41-3'], 3: ['t41-4', 't41-5'], 4: ['t41-7'] },
    qz: { 1: ['下段的轴力是多少？', ['−220 kN', '−320 kN'], 1, '两个 $F_2$ 都作用在下段顶面，下段受 $F_1+2F_2$。'] },
    svg() {
      const cx = 150, y0 = 60, y1 = 150, y2 = 360;
      let s = `<rect x="${cx - 20}" y="${y0}" width="40" height="${y1 - y0}" class="body"/><rect x="${cx - 40}" y="${y1}" width="80" height="${y2 - y1}" class="body"/>` + D.hatch(cx - 70, y2, cx + 70, y2, -1);
      s += D.ai(cx, y0, 46, 270, { g: 0, l: 'F_1', lp: [cx + 22, y0 - 26] }) + D.ai(cx - 30, y1, 40, 270, { g: 0, l: 'F_2', lp: [cx - 52, y1 - 26] }) + D.ai(cx + 30, y1, 40, 270, { g: 0, l: 'F_2', lp: [cx + 52, y1 - 26] });
      s += D.dim(60, y0, 60, y1, 'l₁', { off: -10 }) + D.dim(60, y1, 60, y2, 'l₂', { off: -10 }) + D.note(cx, 112, 'A₁') + D.note(cx, 260, 'A₂');
      s += nDiaV([[y0, y1, -120, '120 kN'], [y1, y2, -320, '320 kN']], 420, 0.32, { s: 2 });
      s += D.note(470, 112, 'σ₁ = −3 MPa', { s: 3, c: 'r', a: 'start' }) + D.note(470, 260, 'σ₂ = −5.33 MPa', { s: 3, c: 'r', a: 'start' });
      return s;
    },
    steps: [
      ['读题', '立柱顶部受屋顶载荷 $F_1$，台阶处受两个吊车载荷 $F_2$，均向下。上段面积 $A_1$ = 4×10⁴ mm²，下段 $A_2$ = 6×10⁴ mm²。'],
      ['求轴力', '从上往下取上段：$$F_{N1}=-F_1=-120 #t{kN}$$$$F_{N2}=-(F_1+2F_2)=-320 #t{kN}$$两段都受压。'],
      ['画轴力图', '两段轴力均为负，台阶处突变 $2F_2$ = 200 kN。'],
      ['求应力', '$$σ_1=#frac{-120*10^3}{4*10^4}=-3 #t{MPa}，σ_2=#frac{-320*10^3}{6*10^4}=-5.33 #t{MPa}$$最大正应力在下段，为 5.33 MPa（压）；最大切应力在 45° 斜截面上，$τ_{max}=#frac{|σ_2|}{2}=2.67$ MPa。'],
      ['求纵向变形', 'E = 18×10³ MPa：$$Δl_1=#frac{-120*10^3*3000}{18*10^3*4*10^4}=-0.5 #t{mm}$$$$Δl_2=#frac{-320*10^3*7000}{18*10^3*6*10^4}=-2.074 #t{mm}$$$$Δl=-2.574 #t{mm}$$']
    ]
  }],
  write: ['$F_{N1}=-F_1=-120 #t{kN}，F_{N2}=-(F_1+2F_2)=-320 #t{kN}$', '$σ_1=#frac{F_{N1}}{A_1}=#frac{-120*10^3}{4*10^4} #t{MPa}=-3 #t{MPa}$', '$σ_2=#frac{F_{N2}}{A_2}=#frac{-320*10^3}{6*10^4} #t{MPa}=-5.33 #t{MPa}$', '$|σ|_{max}=5.33 #t{MPa}（压），τ_{max}=#frac{|σ|_{max}}{2}=2.67 #t{MPa}$', '$Δl=#frac{F_{N1}l_1}{EA_1}+#frac{F_{N2}l_2}{EA_2}=-0.5-2.074=-2.574 #t{mm}$', ['答：立柱缩短 2.574 mm。']],
  rd: ['两个 $F_2$ 都要算上。', '400 cm² = 4×10⁴ mm²。', '600 cm² = 6×10⁴ mm²。', '最大切应力在与轴线成 45° 的斜截面上。', 'E = 18 GPa = 18×10³ MPa，长度用 mm。'],
  ans: '$σ_1$ = −3 MPa，$σ_2$ = −5.33 MPa，最大正应力 5.33 MPa（压），$τ_{max}$ = 2.67 MPa，Δl = −2.574 mm（缩短）。', pit: ['cm² 换算成 mm² 乘 100。', '下段轴力包括两个 $F_2$。']
});

/* ================= 第 13 题 阶梯杆总变形 ================= */
reg({
  id: 'h41-13', nav: '13', short: '阶梯直杆总变形',
  tag: 'P241 · 第 13 题 · 图 4-1-36', title: '阶梯直杆受三个轴向力，求总变形量',
  orig: '阶梯直杆受力如图 4-1-36 所示。已知 AD 段横截面面积为 $A_{AD}$ = 1000 mm²，DB 段横截面面积为 $A_{DB}$ = 500 mm²，材料的弹性模量 E = 200 GPa。求该杆的总变形量 $Δl_{AB}$。',
  given: '$A_{AD}$ = 1000 mm²，$A_{DB}$ = 500 mm²，E = 200 GPa；AC = 300 mm，CD = 200 mm，DB = 500 mm；A 端 50 kN 向右，C 处 80 kN 向左，B 端 30 kN 向右', ask: '$Δl_{AB}$',
  kp: ['t41-3', 't41-7'],
  sum: ['阶梯直杆的总变形', '$Δl_{AB}$ = 0.105 mm（伸长）'],
  variants: [{
    phn: ['读题', '求轴力', '画轴力图', '分段求变形', '求总变形'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t41-2'], 2: ['t41-3'], 3: ['t41-7'] },
    qz: { 3: ['计算变形要分几段？', ['2 段', '3 段'], 1, '轴力在 C 处变，面积在 D 处变，分 AC、CD、DB 三段。'] },
    svg() {
      const y = 70, A = 60, C = 210, Dx = 310, B = 560;
      let s = rect(A, Dx, y, 48) + rect(Dx, B, y, 28) + D.ln(C, y - 24, C, y + 24, 'ln') + axl(A - 10, B + 14, y);
      s += ld(A, y, 50, '50 kN', { tip: 1, len: 50, bh: 48 }) + ld(C, y, -80, '80 kN', { tip: 0, bh: 48 }) + ld(B, y, 30, '30 kN', { bh: 28 });
      s += D.txt(A + 12, y + 44, 'A') + D.txt(C, y + 44, 'C') + D.txt(Dx, y + 44, 'D') + D.txt(B - 10, y + 34, 'B');
      s += D.dim(A, 140, C, 140, '300', { off: 12 }) + D.dim(C, 140, Dx, 140, '200', { off: 12 }) + D.dim(Dx, 140, B, 140, '500', { off: 12 });
      s += nDia([[A, C, -50], [C, Dx, 30], [Dx, B, 30]], 260, 1.4, { s: 2 });
      s += D.note((A + C) / 2, 376, 'Δl = −0.075 mm', { s: 3, c: 'r' }) + D.note((C + Dx) / 2, 376, '0.03 mm', { s: 3, c: 'r' }) + D.note((Dx + B) / 2, 376, 'Δl = 0.15 mm', { s: 3, c: 'r' });
      return s;
    },
    steps: [
      ['读题', '杆不固定，校核平衡：50 − 80 + 30 = 0。轴力在 C 处变化，面积在 D 处变化，分 AC、CD、DB 三段。'],
      ['求轴力', '$$F_{NAC}=-50 #t{kN}（取左段）$$$$F_{NCD}=F_{NDB}=30 #t{kN}（取右段）$$'],
      ['画轴力图', 'AC 段受压，CD、DB 段受拉，C 处突变 80 kN。'],
      ['分段求变形', '$$Δl_{AC}=#frac{-50*10^3*300}{200*10^3*1000}=-0.075 #t{mm}$$同样 $Δl_{CD}=0.03$ mm，$$Δl_{DB}=#frac{30*10^3*500}{200*10^3*500}=0.15 #t{mm}$$'],
      ['求总变形', '$$Δl_{AB}=-0.075+0.03+0.15=0.105 #t{mm}$$正值，杆伸长。']
    ]
  }],
  write: ['$F_{NAC}=-50 #t{kN}，F_{NCD}=F_{NDB}=30 #t{kN}$', '$Δl_{AC}=#frac{-50*10^3*300}{200*10^3*1000} #t{mm}=-0.075 #t{mm}$', '$Δl_{CD}=#frac{30*10^3*200}{200*10^3*1000} #t{mm}=0.03 #t{mm}$', '$Δl_{DB}=#frac{30*10^3*500}{200*10^3*500} #t{mm}=0.15 #t{mm}$', '$Δl_{AB}=-0.075+0.03+0.15=0.105 #t{mm}$', ['答：杆伸长 0.105 mm。']],
  rd: ['C 处有集中力，轴力分两段。', 'AC 段受压，取负号。', 'CD 段面积仍是 1000 mm²。', 'DB 段面积 500 mm²。', '代数相加。'],
  ans: '$Δl_{AB}$ = 0.105 mm（伸长）。', pit: ['轴力变化点和截面变化点都要分段。']
});

/* ================= 第 14 题 铸铁管受压 ================= */
reg({
  id: 'h41-14', nav: '14', short: '铸铁管受压校核',
  tag: 'P241 · 第 14 题', title: '灰口铸铁管作受压杆，校核强度',
  orig: '用一根灰口铸铁管作为受压杆件。已知材料的许用压应力为 [σ] = 200 MPa，轴向压力 F = 1000 kN，管的外径 D = 130 mm，内径 d = 100 mm。试校核其强度。',
  given: '[σ] = 200 MPa，F = 1000 kN（压），D = 130 mm，d = 100 mm', ask: '校核强度',
  kp: ['t41-11', 't41-10', 't41-4'],
  sum: ['铸铁管强度校核', '|σ| = 184.5 MPa < 200 MPa，强度足够'],
  variants: [{
    phn: ['读题', '求轴力', '求应力', '强度校核'], ph: [0, 1, 2, 3],
    kst: { 0: ['t41-10'], 3: ['t41-11'] },
    qz: { 0: ['铸铁适合做受压构件吗？', ['适合，抗压强度远高于抗拉强度', '不适合'], 0, '铸铁抗压强度比抗拉强度高 4～5 倍。'] },
    svg() {
      const y = 80;
      let s = rect(100, 400, y, 52) + D.ln(100, y - 20, 400, y - 20, 'dsh') + D.ln(100, y + 20, 400, y + 20, 'dsh') + axl(80, 420, y) + ld(100, y, 1, 'F', { tip: 1, len: 56, bh: 52 }) + ld(400, y, -1, 'F', { len: 56, bh: 52 });
      s += ring(540, y, 52, 40) + D.dim(488, y + 72, 592, y + 72, 'D', { off: 12 }) + D.dim(500, y, 580, y, 'd', { off: -10 });
      return s;
    },
    steps: [
      ['读题', '灰口铸铁为脆性材料，用作受压构件。管两端受轴向压力 F = 1000 kN。'],
      ['求轴力', '$$F_N=-F=-1000 #t{kN}$$'],
      ['求应力', '$$A=#frac{π}{4}(D^2-d^2)=#frac{π}{4}(130^2-100^2)=5419 #t{mm}^2$$$$σ=#frac{F_N}{A}=#frac{-1000*10^3}{5419}=-184.5 #t{MPa}$$'],
      ['强度校核', '|σ| = 184.5 MPa < [σ] = 200 MPa，强度足够。']
    ]
  }],
  write: ['$A=#frac{π}{4}(D^2-d^2)=#frac{π}{4}(130^2-100^2)=5419 #t{mm}^2$', '$|σ|=#frac{F}{A}=#frac{1000*10^3}{5419} #t{MPa}=184.5 #t{MPa}<[σ]=200 #t{MPa}$', ['答：强度足够。']],
  rd: ['空心圆截面。', '压杆用许用压应力比较绝对值。'],
  ans: '|σ| = 184.5 MPa < [σ] = 200 MPa，强度足够。', pit: ['1000 kN = 1000×10³ N。']
});

/* ================= 第 15 题 绳索吊重 ================= */
reg({
  id: 'h41-15', nav: '15', short: '绳索吊重校核',
  tag: 'P241 · 第 15 题 · 图 4-1-37', title: '绳索吊重物，校核 α = 45° 和 60° 时绳索的强度',
  orig: '用绳索吊起重物如图 4-1-37 所示。已知 F = 20 kN，绳索横截面面积 A = 12.6 cm²，许用应力 [σ] = 10 MPa。试校核 α = 45° 和 α = 60° 两种情况下绳索的强度。',
  given: 'F = 20 kN，A = 12.6 cm² = 1260 mm²，[σ] = 10 MPa', ask: 'α = 45°、60° 时校核绳索强度',
  kp: ['t41-11', 't41-4'],
  sum: ['绳索强度', 'α = 45°：σ = 11.2 MPa > [σ]，不足；α = 60°：σ = 9.16 MPa < [σ]，足够'],
  variants: [{
    phn: ['读题', '求绳拉力', '校核强度'], ph: [0, 1, 2, 2],
    kst: { 1: ['t41-2'], 2: ['t41-11'] },
    qz: { 3: ['α 增大，绳的拉力怎样变化？', ['增大', '减小'], 1, '$F_T=#frac{F}{2sinα}$，α 越大 sinα 越大，拉力越小。'] },
    params: { a: { label: '绳与水平线夹角 α', min: 30, max: 60, step: 1, val: 45, fmt: v => v + '°' } },
    set: { 2: { a: 45 }, 3: { a: 60 } },
    readout: P => { const T = 20 / (2 * Math.sin(P.a * RAD)), sg = T * 1000 / 1260; return `$F_T$ = ${fx(T, 2)} kN，σ = <b>${fx(sg, 2)} MPa</b> ${sg > 10 ? '> [σ]，强度不足' : '≤ [σ]，强度足够'}`; },
    svg(P) {
      const y = 220, w = 120, cx = 260, top = [cx, y - w * Math.tan(P.a * RAD)], L = [cx - w, y], R = [cx + w, y];
      let s = `<path d="M${cx - 130},${y} L${cx + 130},${y} L${cx + 100},${y + 60} L${cx - 100},${y + 60} Z" class="body"/><rect x="${cx - 136}" y="${y - 6}" width="272" height="10" class="body"/>`;
      s += D.ln(...L, ...top, 'rope') + D.ln(...R, ...top, 'rope') + D.pin(...top, { r: 4 }) + D.af(...top, 50, 90, { g: 4, l: 'F', lp: [top[0] + 16, top[1] - 40] }) + D.af(cx, y + 30, 46, 270, { g: 0, l: 'G', lp: [cx + 16, y + 86] });
      s += D.arc(...L, 36, 0, P.a, 'α', { lo: 12 }) + D.arc(...R, 36, 180 - P.a, 180, 'α', { lo: 12 });
      s += D.af(...top, 60, 180 + P.a, { c: 'u', s: 1, g: 6, l: 'F_T', lp: pol(...top, 82, 180 + P.a - 12) }) + D.af(...top, 60, 360 - P.a, { c: 'u', s: 1, g: 6, l: 'F_T', lp: pol(...top, 82, 360 - P.a + 12) });
      return s;
    },
    steps: [
      ['读题', '吊钩处受竖直向上的拉力 F，两段绳索对称，与水平线夹角为 α。A = 12.6 cm² = 1260 mm²。'],
      ['求绳的拉力', '取吊钩处节点，两段绳拉力相等：$$ΣF_y=0：F-2F_Tsinα=0 ⇒ F_T=#frac{F}{2sinα}$$'],
      ['α = 45°', '$$F_T=#frac{20}{2sin45°}=14.14 #t{kN}$$$$σ=#frac{14.14*10^3}{1260}=11.2 #t{MPa}>[σ]$$强度不足。'],
      ['α = 60°', '$$F_T=#frac{20}{2sin60°}=11.55 #t{kN}$$$$σ=#frac{11.55*10^3}{1260}=9.16 #t{MPa}<[σ]$$强度足够。']
    ]
  }],
  write: ['$ΣF_y=0：F-2F_Tsinα=0，F_T=#frac{F}{2sinα}$', '$α=45°：F_T=14.14 #t{kN}，σ=#frac{14.14*10^3}{1260} #t{MPa}=11.2 #t{MPa}>[σ]，强度不足$', '$α=60°：F_T=11.55 #t{kN}，σ=#frac{11.55*10^3}{1260} #t{MPa}=9.16 #t{MPa}<[σ]，强度足够$'],
  rd: ['两段绳对称，拉力相等。', '12.6 cm² = 1260 mm²。', ''],
  ans: 'α = 45° 时 σ = 11.2 MPa > [σ]，强度不足；α = 60° 时 σ = 9.16 MPa < [σ]，强度足够。', pit: ['α 是绳与水平线的夹角，竖直分量用 sinα。']
});

/* ================= 第 16 题 悬臂吊车设计 BC 杆直径 ================= */
reg({
  id: 'h41-16', nav: '16', short: '设计拉杆直径',
  tag: 'P241 · 第 16 题 · 图 4-1-38', title: '悬臂吊车，按图示位置设计杆 BC 的直径',
  orig: '悬臂吊车如图 4-1-38 所示。最大起重载荷 G = 20 kN，杆 BC 为 Q235A 圆钢，许用应力为 [σ] = 120 MPa。试按图示位置设计杆 BC 的直径 d。',
  given: 'G = 20 kN，作用于距 A 点 3 m 的 B 处；BC 与水平梁成 20°；[σ] = 120 MPa', ask: '杆 BC 的直径 d',
  kp: ['t41-11'],
  sum: ['拉杆 BC 的直径', 'd ≥ 24.9 mm，取 d = 25 mm'],
  variants: [{
    phn: ['读题', '求轴力', '设计截面'], ph: [0, 1, 2, 2],
    kst: { 2: ['t41-11'] },
    qz: { 1: ['取哪个物体、列什么方程最快求出 $F_{BC}$？', ['取梁 AB，对 A 取矩', '取节点 B，列投影方程'], 0, 'A 处约束力有两个分量，对 A 取矩可同时消去。'] },
    svg() {
      const A = [100, 220], B = [400, 220], C = [100, 220 - 300 * Math.tan(20 * RAD)];
      let s = D.wall(60, 50, 270, 1) + `<rect x="64" y="${C[1] - 16}" width="20" height="${230 - C[1] + 30}" class="body"/>` + `<rect x="${A[0]}" y="${A[1] - 4}" width="340" height="24" class="body"/>`;
      s += D.rod([C, B], { dk: 1 }) + D.pin(...C) + D.pin(...A) + D.pin(...B) + D.txt(C[0] + 16, C[1] - 6, 'C') + D.txt(A[0] - 2, A[1] - 14, 'A') + D.txt(B[0] + 16, B[1] - 12, 'B');
      s += D.arc(...B, 50, 160, 180, '20°', { lo: 16 }) + D.af(...B, 70, 270, { g: 24, l: 'G', lp: [B[0] + 16, B[1] + 104] }) + D.dim(A[0], 300, B[0], 300, '3 m', { off: 12 });
      s += D.af(...B, 70, 160, { c: 'u', s: 1, g: 8, l: 'F_{BC}', lp: pol(...B, 96, 150) });
      return s;
    },
    steps: [
      ['读图', '横梁 AB 在 A 处铰接于立柱，B 处由拉杆 BC 吊住，BC 与梁成 20°。小车在 B 处，载荷 G 距 A 为 3 m。'],
      ['求 BC 杆轴力', 'BC 为二力杆，受拉。取梁 AB 对 A 取矩：$$ΣM_A=0：F_{BC}sin20°*3-G*3=0$$$$F_{BC}=#frac{G}{sin20°}=58.48 #t{kN}$$'],
      ['所需面积', '$$A≥#frac{F_{BC}}{[σ]}=#frac{58.48*10^3}{120}=487.3 #t{mm}^2$$'],
      ['求直径', '$$d≥#sqrt{#frac{4A}{π}}=#sqrt{#frac{4*487.3}{π}}=24.9 #t{mm}$$取 d = 25 mm。']
    ]
  }],
  write: ['$ΣM_A=0：F_{BC}sin20°*3-G*3=0，F_{BC}=#frac{20}{sin20°}=58.48 #t{kN}$', '$A≥#frac{F_{BC}}{[σ]}=#frac{58.48*10^3}{120}=487.3 #t{mm}^2$', '$d≥#sqrt{#frac{4A}{π}}=24.9 #t{mm}，取 d=25 #t{mm}$'],
  rd: ['$F_{BC}$ 的竖直分量 $F_{BC}sin20°$ 对 A 的力臂为 3 m。', '设计截面公式。', '直径取整到 mm。'],
  ans: 'd ≥ 24.9 mm，取 d = 25 mm。', pit: ['设计出的直径向上取整，不能四舍五入取小。']
});

/* ================= 第 17 题 两杆吊重 ================= */
reg({
  id: 'h41-17', nav: '17', short: '两杆吊重最大重量',
  tag: 'P241 · 第 17 题 · 图 4-1-39', title: 'AC、BC 两杆铰接于 C 吊重物，求最大重量',
  orig: '如图 4-1-39 所示，AC 和 BC 两杆铰接于 C，吊重物 G。已知杆 BC 许用应力 $[σ_1]$ = 160 MPa，杆 AC 许用应力 $[σ_2]$ = 100 MPa，两杆截面积均为 A = 2 cm²。求所吊重物的最大重量。',
  given: '$[σ_1]$ = 160 MPa（BC），$[σ_2]$ = 100 MPa（AC），A = 2 cm² = 200 mm²；AC 与铅直线成 45°，BC 与铅直线成 35°', ask: '$G_{max}$',
  kp: ['t41-11', 't41-2'],
  sum: ['两杆吊重的最大重量', '$G_{max}$ = 34.3 kN（由 AC 杆控制）'],
  variants: [{
    phn: ['读题', '求轴力', 'BC 杆', 'AC 杆', '取最小值'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t41-2'], 2: ['t41-11'] },
    qz: { 4: ['最大重量取哪个？', ['44.57 kN', '34.34 kN'], 1, '两杆都要安全，取较小值。'] },
    svg() {
      const C = [250, 260], A = pol(...C, 160, 135), B = pol(...C, 260, 55);
      let s = D.hatch(A[0] - 40, A[1], A[0], A[1], -1) + D.hatch(A[0], A[1] - 40, A[0], A[1], -1) + D.hatch(B[0], B[1], B[0] + 50, B[1], 1) + D.hatch(B[0], B[1] - 40, B[0], B[1], -1);
      s += D.rod([A, C], { dk: 1 }) + D.rod([B, C], { dk: 1 }) + D.pin(...A) + D.pin(...B) + D.pin(...C) + D.ln(C[0], C[1], C[0], C[1] - 150, 'dsh');
      s += D.arc(...C, 50, 90, 135, '45°', { lo: 16 }) + D.arc(...C, 50, 55, 90, '35°', { lo: 16 }) + D.af(...C, 60, 270, { g: 6, l: 'G', lp: [C[0] + 16, C[1] + 76] });
      s += D.txt(A[0] - 4, A[1] + 24, 'A') + D.txt(B[0] + 4, B[1] + 24, 'B') + D.txt(C[0] + 16, C[1] + 18, 'C');
      s += D.af(...C, 70, 135, { c: 'u', s: 1, g: 10, l: 'F_{AC}', lp: pol(...C, 96, 122) }) + D.af(...C, 70, 55, { c: 'u', s: 1, g: 10, l: 'F_{BC}', lp: pol(...C, 96, 66) });
      return s;
    },
    steps: [
      ['读题', 'AC 与铅直线成 45°，BC 与铅直线成 35°，两杆铰接于 C 吊重物 G。两杆均受拉，面积都是 200 mm²。'],
      ['求两杆轴力', '取节点 C：$$ΣF_x=0：F_{BC}sin35°-F_{AC}sin45°=0$$$$ΣF_y=0：F_{AC}cos45°+F_{BC}cos35°-G=0$$解得 $F_{AC}=#frac{Gsin35°}{sin80°}=0.5824G$，$F_{BC}=#frac{Gsin45°}{sin80°}=0.7180G$'],
      ['BC 杆的许可重量', '$$0.7180G≤[σ_1]A=160*200=32 #t{kN} ⇒ G≤44.57 #t{kN}$$'],
      ['AC 杆的许可重量', '$$0.5824G≤[σ_2]A=100*200=20 #t{kN} ⇒ G≤34.34 #t{kN}$$'],
      ['取最小值', '$$G_{max}=34.3 #t{kN}$$']
    ]
  }],
  write: ['$ΣF_x=0：F_{BC}sin35°-F_{AC}sin45°=0$', '$ΣF_y=0：F_{AC}cos45°+F_{BC}cos35°-G=0$', '$F_{AC}=0.5824G，F_{BC}=0.7180G$', '$BC：G≤#frac{160*200}{0.7180} #t{N}=44.57 #t{kN}$', '$AC：G≤#frac{100*200}{0.5824} #t{N}=34.34 #t{kN}$', ['答：所吊重物的最大重量为 34.3 kN。']],
  rd: ['两杆与铅直线的夹角，水平分量用 sin。', '', '两式联立，分母 sin80° = sin(45° + 35°)。', '杆 BC 的许用应力为 $[σ_1]$。', '杆 AC 的许用应力为 $[σ_2]$。', '取小值。'],
  ans: '$G_{max}$ = 34.3 kN（由 AC 杆控制）。', pit: ['题目把 $[σ_1]$ 给 BC、$[σ_2]$ 给 AC，不要对调。']
});

/* ================= 第 18 题 三角架许用载荷 ================= */
reg({
  id: 'h41-18', nav: '18', short: '三角架许用载荷',
  tag: 'P242 · 第 18 题 · 图 4-1-40', title: '三角架结构，求许用载荷 [G]',
  orig: '三角架结构如图 4-1-40 所示。已知杆 AB 为钢杆，其横截面面积 $A_1$ = 600 mm²，许用应力 $[σ_1]$ = 140 MPa；杆 BC 为木杆，横截面面积 $A_2$ = 3×10⁴ mm²，许用应力 $[σ_2]$ = 3.5 MPa，试求许用载荷 [G]。',
  given: 'AB 钢杆：$A_1$ = 600 mm²，$[σ_1]$ = 140 MPa；BC 木杆：$A_2$ = 3×10⁴ mm²，$[σ_2]$ = 3.5 MPa；AB = 3 m（水平），AC = 4 m（铅直）', ask: '[G]',
  kp: ['t41-11', 't41-2'],
  sum: ['三角架的许用载荷', '[G] = 84 kN（由木杆 BC 控制）'],
  variants: [{
    phn: ['读题', '求轴力', 'AB 杆', 'BC 杆', '取最小值'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t41-2'], 2: ['t41-11'] },
    qz: { 1: ['BC 杆受拉还是受压？', ['受拉', '受压'], 1, 'BC 撑在 B 点下方，承受压力，木杆适合受压。'] },
    svg() {
      const A = [100, 60], B = [340, 60], C = [100, 380];
      let s = D.wall(90, 30, 410, 1) + D.rod([A, B], { dk: 1 }) + D.rod([C, B], { dk: 1 }) + D.pin(...A) + D.pin(...B) + D.pin(...C) + D.txt(A[0] + 14, A[1] + 24, 'A') + D.txt(B[0] + 14, B[1] - 10, 'B') + D.txt(C[0] + 16, C[1] + 6, 'C');
      s += D.ln(B[0], B[1], B[0], 140, 'rope') + `<rect x="${B[0] - 18}" y="140" width="36" height="40" class="body"/>` + D.af(B[0], 180, 46, 270, { g: 0, l: 'G', lp: [B[0] + 16, 236] });
      s += D.dim(A[0], 28, B[0], 28, '3 m', { off: -10 }) + D.dim(54, A[1], 54, C[1], '4 m', { off: 12 });
      s += D.af(...B, 70, 180, { c: 'u', s: 1, g: 8, l: 'F_{AB}', lp: [B[0] - 60, B[1] - 14] }) + D.ai(...B, 70, angOf([B[0] - C[0], B[1] - C[1]]), { c: 'u', s: 1, g: 8, l: 'F_{BC}', lp: [B[0] - 84, B[1] + 96] });
      return s;
    },
    steps: [
      ['读题', 'AB 水平长 3 m，AC 铅直长 4 m，BC 长 5 m。重物挂在 B 点。AB 为钢杆，BC 为木杆。'],
      ['求两杆轴力', '取节点 B，AB 受拉、BC 受压，$sinθ=#frac{4}{5}$、$cosθ=#frac{3}{5}$（θ 为 BC 与水平线的夹角）：$$ΣF_y=0：F_{BC}*#frac{4}{5}-G=0 ⇒ F_{BC}=1.25G$$$$ΣF_x=0：F_{BC}*#frac{3}{5}-F_{AB}=0 ⇒ F_{AB}=0.75G$$'],
      ['AB 杆', '$$0.75G≤[σ_1]A_1=140*600=84 #t{kN} ⇒ G≤112 #t{kN}$$'],
      ['BC 杆', '$$1.25G≤[σ_2]A_2=3.5*3*10^4=105 #t{kN} ⇒ G≤84 #t{kN}$$'],
      ['取最小值', '$$[G]=84 #t{kN}$$']
    ]
  }],
  write: ['$ΣF_y=0：#frac{4}{5}F_{BC}-G=0，F_{BC}=1.25G$', '$ΣF_x=0：#frac{3}{5}F_{BC}-F_{AB}=0，F_{AB}=0.75G$', '$AB：0.75G≤140*600 #t{N}，G≤112 #t{kN}$', '$BC：1.25G≤3.5*3*10^4 #t{N}，G≤84 #t{kN}$', ['答：[G] = 84 kN。']],
  rd: ['BC 长 5 m，构成 3-4-5 直角三角形。', '', '钢杆受拉。', '木杆受压。', '取小值。'],
  ans: '[G] = 84 kN（由木杆 BC 控制）。', pit: ['两杆的许用应力不同，要分别计算再取小值。']
});

/* ================= 第 19 题 两端固定杆受两个力 ================= */
reg({
  id: 'h41-19', nav: '19', short: '两端固定杆超静定',
  tag: 'P242 · 第 19 题 · 图 4-1-41', title: '两端固定的等截面直杆受 F 和 2F，求两端约束力',
  orig: '两端固定的等截面直杆受力如图 4-1-41 所示，求两端的支座约束力。',
  given: '杆分三段，各长 a；距 A 为 a 处受 F，距 A 为 2a 处受 2F，均向右；EA 为常数', ask: '$F_A$、$F_B$',
  kp: ['t41-12', 't41-7', 't41-3'],
  sum: ['两端固定杆的约束力', '$F_A=#frac{4}{3}F$，$F_B=#frac{5}{3}F$（均向左）'],
  variants: [{
    phn: ['读题', '平衡方程', '分段轴力', '变形协调', '求解'], ph: [0, 1, 2, 3, 4, 4],
    kst: { 1: ['t41-12'], 3: ['t41-7'] },
    qz: { 3: ['变形协调方程是什么？', ['$Δl_{AC}+Δl_{CD}+Δl_{DB}=0$', '$Δl_{AC}=Δl_{DB}$'], 0, '两端固定，杆总长不变。'] },
    svg() {
      const y = 90, h = 40, A = 80, C = 230, Dx = 380, B = 530;
      let s = D.g(D.wall(A, y - 44, y + 44, 1) + D.wall(B, y - 44, y + 44, -1), { dk: 1 }) + rect(A, B, y, h) + D.ln(C, y - 20, C, y + 20, 'ln') + D.ln(Dx, y - 20, Dx, y + 20, 'ln') + axl(A - 10, B + 10, y);
      s += ld(C, y, 1, 'F', { tip: 0, len: 50, bh: h }) + ld(Dx, y, 2, '2F', { tip: 0, len: 60, bh: h });
      s += D.txt(A + 12, y + 40, 'A') + D.txt(C, y + 40, 'C') + D.txt(Dx, y + 40, 'D') + D.txt(B - 12, y + 40, 'B') + D.dim(A, 28, C, 28, 'a', { off: -10 }) + D.dim(C, 28, Dx, 28, 'a', { off: -10 }) + D.dim(Dx, 28, B, 28, 'a', { off: -10 });
      s += ld(A, y, -1, 'F_A', { tip: 0, c: 'u', s: 1, len: 50, ly: y + 30 }) + ld(B, y, -1, 'F_B', { c: 'u', s: 1, len: 50, ly: y + 30 });
      s += nDia([[A, C, 4 / 3, '4F/3'], [C, Dx, 1 / 3, 'F/3'], [Dx, B, -5 / 3, '5F/3']], 250, 36, { s: 4 });
      return s;
    },
    steps: [
      ['读题', '杆两端固定，C、D 两处分别受 F、2F，向右。两端各一个约束力，平衡方程只有一个，为一次超静定。'],
      ['平衡方程', '设 $F_A$、$F_B$ 都向左：$$ΣF_x=0：F+2F-F_A-F_B=0$$'],
      ['分段轴力', '从左取左段，轴力按拉力假设：$$F_{NAC}=F_A，F_{NCD}=F_A-F，F_{NDB}=F_A-3F$$'],
      ['变形协调', '杆总长不变，三段变形之和为零：$$#frac{a}{EA}[F_A+(F_A-F)+(F_A-3F)]=0$$'],
      ['求解', '$$3F_A-4F=0 ⇒ F_A=#frac{4}{3}F$$$$F_B=3F-F_A=#frac{5}{3}F$$均为正，都向左。'],
      ['轴力图', 'AC 段 4F/3（拉），CD 段 F/3（拉），DB 段 −5F/3（压）。']
    ]
  }],
  write: ['$ΣF_x=0：3F-F_A-F_B=0$', '$F_{NAC}=F_A，F_{NCD}=F_A-F，F_{NDB}=F_A-3F$', '$Δl_{AC}+Δl_{CD}+Δl_{DB}=#frac{a}{EA}(3F_A-4F)=0$', '$F_A=#frac{4}{3}F，F_B=#frac{5}{3}F$'],
  rd: ['两个未知力，一个方程。', '取左段，左段上有 $F_A$ 和已过的载荷。', '各段长 a、EA 相同，可约去。', ''],
  ans: '$F_A=#frac{4}{3}F$，$F_B=#frac{5}{3}F$，均向左。', pit: ['轴力用 $F_A$ 表示后再代入协调方程，每段的符号要一致。']
});
})();
