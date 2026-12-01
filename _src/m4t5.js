/* ================= 模块四 任务五 应力状态与强度理论：知识点、例题、作业 ================= */
(() => {
taskDesc('t45', '受力构件内一点处各方位截面上的应力情况称为该点的应力状态。用解析法或应力圆求主应力和主平面，再按材料的破坏形式选用强度理论进行强度计算。');

/* ---------- 局部绘图工具 ---------- */
const RD = Math.PI / 180;
const COL = { k: 'known', r: 'res', u: 'unk', g: 'geo', ax: 'axis' };
// 数值格式：一位小数，整数不带小数，负号用 −
const fm = (v, d = 1) => { const r = +(+v).toFixed(d); return (r < 0 ? '−' : '') + Math.abs(r).toFixed(d); };
const fz = v => { const r = Math.round(v * 10) / 10; return (r < 0 ? '−' : '') + (Number.isInteger(r) ? Math.abs(r) : Math.abs(r).toFixed(1)); };
// 标签：σ_x → σ 加下标
const sl = t => String(t).replace(/([A-Za-zστεμαθφ][′']?)_\{([^}]*)\}|([A-Za-zστεμαθφ][′']?)_([A-Za-z0-9′'αβθφ]+)/g, (m, a, b, c, d) => `${a || c}<tspan class="sb" dy="5">${b || d}</tspan><tspan dy="-5">​</tspan>`);
const tl = (x, y, t, o = {}) => `<text x="${f(x)}" y="${f(y)}" class="lb" text-anchor="${o.a || 'middle'}"${o.c ? ` style="fill:var(--${COL[o.c]})"` : ''}${at(o)}>${sl(t)}</text>`;
const vt = (x, y, t, o = {}) => `<text x="${f(x)}" y="${f(y)}" class="nt" text-anchor="${o.a || 'middle'}" style="fill:var(--${COL[o.c || 'k']});font-size:14px${o.b ? ';font-weight:600' : ''}"${at(o)}>${t}</text>`;
const P2 = (cx, cy, th, a, b) => [cx + a * Math.cos(th * RD) - b * Math.sin(th * RD), cy - (a * Math.sin(th * RD) + b * Math.cos(th * RD))];
const dot = (p, o = {}) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${o.r || 4}" class="kdot"${o.c ? ` style="fill:var(--${COL[o.c]})"` : ''}${at(o)}/>`;
const sline = (p, q, c, o = {}) => `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" style="stroke:var(--${COL[c]});stroke-width:${o.w || 1.8}${o.d ? ';stroke-dasharray:6 4' : ''}"${at(o)}/>`;
// 斜截面应力公式（教材符号：τ 以使单元体顺时针转为正，α 逆时针为正）
const sa = (S, a) => { const c = (S.x + S.y) / 2, d = (S.x - S.y) / 2, r = 2 * a * RD; return [c + d * Math.cos(r) - S.t * Math.sin(r), d * Math.sin(r) + S.t * Math.cos(r)]; };
const prin = S => { const c = (S.x + S.y) / 2, R = Math.hypot((S.x - S.y) / 2, S.t); return { c, R, s1: c + R, s2: c - R, a0: Math.atan2(-2 * S.t, S.x - S.y) / 2 / RD }; };

// 单元体：中心 (cx,cy)，半边长 h，转角 th（数学角），S = {x: σx, y: σy, t: τx}
// o.c 颜色，o.lab = {x, y, t} 标签（字符串）或省略用数值，o.nolab 不标
function elem(cx, cy, h, th, S, o = {}) {
  const c = o.c || 'k', L = o.L || 32, sh = o.sh || h * 1.3, off = o.off || 8, lab = o.lab || {};
  const cn = [[h, h], [-h, h], [-h, -h], [h, -h]].map(([a, b]) => P2(cx, cy, th, a, b));
  let s = `<polygon points="${cn.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" class="body"/>`;
  const ar = { c, h: 10, w: 4.5 };
  for (let k = 0; k < 4; k++) {
    const ph = th + 90 * k, mid = pol(cx, cy, h, ph), sg = k % 2 ? S.y : S.x, ta = (k % 2 ? -1 : 1) * S.t;
    if (Math.abs(sg) > 0.05) s += sg > 0 ? D.af(...mid, L, ph, Object.assign({ g: 3 }, ar)) : D.ai(...mid, L, ph + 180, Object.assign({ g: 3 }, ar));
    if (Math.abs(ta) > 0.05) { const u = ph + (ta > 0 ? -90 : 90), b = pol(...mid, off, ph); s += D.arrow(...pol(...b, sh / 2, u + 180), ...pol(...b, sh / 2, u), ar); }
  }
  if (!o.nolab) {
    const tv = (k, v) => (lab[k] != null ? lab[k] : fz(Math.abs(v)));
    if (Math.abs(S.x) > 0.05 && lab.x !== '') s += tl(...pol(...pol(cx, cy, h + L + 16, th), 13, th + (S.t < -0.05 ? -90 : 90)).map((v, i) => v + (i ? 6 : 0)), tv('x', S.x), { c });
    if (Math.abs(S.y) > 0.05 && lab.y !== '') s += tl(...pol(...pol(cx, cy, h + L + 12, th + 90), 16, th).map((v, i) => v + (i ? 6 : 0)), tv('y', S.y), { c, a: 'start' });
    if (Math.abs(S.t) > 0.05 && lab.t !== '') { const u = th + (S.t > 0 ? -90 : 90), e = pol(...pol(cx, cy, h + off, th), sh / 2 + 2, u); s += tl(...pol(...e, 16, th).map((v, i) => v + (i ? 6 : 0)), tv('t', S.t), { c, a: 'start' }); }
  }
  return D.g(s, o.at || {});
}
// 截面线：未转动的单元体中心 (cx,cy)，截面外法线与 x 轴夹角 al
function cut(cx, cy, h, al, o = {}) {
  const d = al + 90, t = h / Math.max(Math.abs(Math.cos(d * RD)), Math.abs(Math.sin(d * RD)));
  const p1 = pol(cx, cy, t, d), p2 = pol(cx, cy, t, d + 180);
  let s = `<line x1="${f(p1[0])}" y1="${f(p1[1])}" x2="${f(p2[0])}" y2="${f(p2[1])}" class="frm" style="stroke-width:2.2"/>`;
  for (let i = 1; i < 8; i++) { const q = pol(...p2, 2 * t * i / 8, d); s += D.ln(...q, ...pol(...q, 8, al + 180 - 35), 'ht'); }
  const nb = pol(cx, cy, t * 0.5, d);
  s += D.af(...nb, h * 0.6 + 34, al, { c: 'g', h: 9, w: 4 }) + tl(...pol(...pol(...nb, h * 0.6 + 34, al), 14, al - 90).map((v, i) => v + (i ? 6 : 0)), 'n', { c: 'g' });
  return D.g(s, o);
}
// 截面上的应力 σα、τα（画在截面中点）
function cutS(cx, cy, al, sg, ta, o = {}) {
  let s = '';
  const L = 46;
  if (Math.abs(sg) > 0.05) s += sg > 0 ? D.af(cx, cy, L, al, { c: 'r', g: 2 }) : D.ai(cx, cy, L, al + 180, { c: 'r', g: 2 });
  if (Math.abs(ta) > 0.05) s += D.af(cx, cy, 40, al + (ta > 0 ? -90 : 90), { c: 'r', g: 2 });
  s += tl(...pol(...pol(cx, cy, L + 16, al), 14, al - 90).map((v, i) => v + (i ? 6 : 0)), 'σ_α', { c: 'r' });
  if (Math.abs(ta) > 0.05) s += tl(...pol(...pol(cx, cy, 56, al + (ta > 0 ? -90 : 90)), 12, al + 180).map((v, i) => v + (i ? 6 : 0)), 'τ_α', { c: 'r' });
  return D.g(s, o);
}
// 应力圆坐标系：原点屏幕 (ox,oy)，比例 k（像素/MPa）
function mohrAx(ox, oy, k, c, R, o = {}) {
  const X = v => ox + k * v;
  const xl = Math.min(X(0), X(c - R)) - 26, xr = Math.max(X(0), X(c + R)) + 30;
  let s = D.arrow(xl, oy, xr, oy, { c: 'ax', h: 9, w: 4 }) + D.arrow(X(0), oy + k * R + 20, X(0), oy - k * R - 28, { c: 'ax', h: 9, w: 4 });
  s += tl(xr + 2, oy + 20, 'σ', { c: 'ax' }) + tl(X(0) + 13, oy - k * R - 28, 'τ', { c: 'ax' }) + (o.noO ? '' : D.txt(X(0) - (c - R < -1 && c + R > 1 ? 10 : (c > 0 ? 12 : -12)), oy + 20, 'O'));
  return D.g(s, o);
}
const mpt = (ox, oy, k, s, t) => [ox + k * s, oy - k * t];
// 应力圆比例：直径约 dmax 像素，并保证原点在图内
const mk = (c, R, dmax = 230, wmax = 300) => Math.min(dmax / 2 / R, wmax / (Math.max(0, c + R) - Math.min(0, c - R) || 1));
// 圆及圆心
function mcirc(ox, oy, k, c, R, o = {}) {
  const C = [ox + k * c, oy];
  return D.g(`<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${f(k * R)}" class="ln"/>` + dot(C, { r: 3.5 }) + (Math.abs(c) * k > 18 ? D.txt(C[0], oy + 20, 'C') : ''), o);
}
// 比较条：vals = [[标签, 数值, 颜色]]，lim 许用应力
function gauge(x0, y0, W, vals, lim, vmax, o = {}) {
  const k = W / vmax; let s = '';
  vals.forEach(([t, v, c], i) => {
    const y = y0 + i * 36, w = Math.max(0, Math.min(v, vmax)) * k;
    s += `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="20" style="fill:var(--${COL[c || 'r']});opacity:.8"/>` + tl(x0 - 8, y + 16, t, { a: 'end' }) + vt(x0 + W + 12, y + 15, fm(v) + ' MPa', { a: 'start', c: c || 'r', b: 1 });
  });
  const xl = x0 + lim * k, n = vals.length;
  s += `<line x1="${f(xl)}" y1="${f(y0 - 12)}" x2="${f(xl)}" y2="${f(y0 + n * 36 - 8)}" class="dsh h"/>` + tl(xl, y0 - 18, '[σ]');
  return D.g(s, o);
}
// 斜轴测立方体：x 向右，y 向上，z 指向读者；o0 为后下左角的屏幕位置，边长 a
const c3 = (o0, a) => (x, y, z) => [o0[0] + x * a - z * a * 0.42, o0[1] - y * a + z * a * 0.32];
function cube(pr, o = {}) {
  const P = (...q) => pr(...q).map(f).join(',');
  return `<polygon points="${P(0, 0, 1)} ${P(1, 0, 1)} ${P(1, 1, 1)} ${P(0, 1, 1)}" class="body"/><polygon points="${P(0, 1, 1)} ${P(1, 1, 1)} ${P(1, 1, 0)} ${P(0, 1, 0)}" class="body"/><polygon points="${P(1, 0, 1)} ${P(1, 0, 0)} ${P(1, 1, 0)} ${P(1, 1, 1)}" class="body"/>`;
}
// 立方体上的箭头：起点、终点为局部坐标
const a3 = (pr, p, q, o = {}) => D.arrow(...pr(...p), ...pr(...q), Object.assign({ c: 'k', h: 10, w: 4.5 }, o));

/* ---------- 知识点 ---------- */
kp({
  id: 't45-1', task: 't45', title: '一点的应力状态与单元体',
  sum: '受力构件内某点处各个不同方位截面上的应力情况，称为该点的应力状态。围绕该点截取的微小正六面体称为单元体，各面应力均匀，相对平行面上应力相同。',
  how: '各面应力已知的单元体称为原始单元体。沿横截面、纵截面截取：横截面上的应力按基本变形公式算，纵截面上的切应力由切应力互等定理确定。',
  w(el) {
    stepW(el, '0 0 620 250', ['轴向拉伸', '圆轴扭转', '横力弯曲', '弯扭组合'], k => {
      const y = 110, x0 = 80, x1 = 290;
      let s = '';
      if (k === 1 || k === 3) s += `<rect x="${x0}" y="${y - 32}" width="${x1 - x0}" height="64" class="body"/><ellipse cx="${x1}" cy="${y}" rx="12" ry="32" class="body"/>`;
      else s += `<rect x="${x0}" y="${y - 26}" width="${x1 - x0}" height="52" class="body"/>`;
      if (k === 0) s += D.af(x1, y, 50, 0, { g: 4, l: 'F', lp: [x1 + 62, y - 10] }) + D.af(x0, y, 50, 180, { g: 4, l: 'F', lp: [x0 - 62, y - 10] });
      if (k === 1 || k === 3) s += D.couple(x0 - 4, y, 40, false, 'T', { c: 'k', a1: 120, a2: 240, lp: [x0 - 30, y - 46] }) + D.couple(x1 + 4, y, 40, true, '', { c: 'k', a1: 60, a2: -60 });
      if (k === 2) s += D.ai((x0 + x1) / 2, y - 26, 44, 270, { g: 0, l: 'F', lp: [(x0 + x1) / 2 + 16, y - 56] }) + D.fixed(x0 + 10, y + 26) + D.roller(x1 - 10, y + 26);
      if (k === 3) s += D.ai(x1 - 40, y - 32, 44, 270, { g: 0, l: 'F', lp: [x1 - 24, y - 62] });
      const px = k === 2 ? 130 : 170, py = k === 0 ? y : y - (k === 2 ? 26 : 32);
      s += `<rect x="${px - 6}" y="${py - (k === 0 ? 6 : 0)}" width="12" height="12" class="body" style="stroke:var(--hl);stroke-width:2"/>` + D.txt(px, py + (k === 0 ? 30 : 34), k === 2 ? 'B' : k === 0 ? 'A' : k === 1 ? 'C' : 'D');
      s += D.ln(px + 8, py + 4, k === 0 || k === 2 ? x1 - 6 : x1 + 14, 110, 'dsh') + D.ln(x1 + 70, 110, 446, 110, 'dsh');
      const St = [{ x: 1, y: 0, t: 0 }, { x: 0, y: 0, t: 1 }, { x: -1, y: 0, t: 0 }, { x: 1, y: 0, t: 1 }][k];
      const lab = [{ x: 'σ' }, { t: 'τ' }, { x: 'σ' }, { x: 'σ', t: 'τ' }][k];
      s += elem(520, 110, 38, 0, St, { lab, L: 28 });
      return [s, ['左右两面是横截面，$σ=#frac{F}{A}$；其余四个面与轴线平行，没有应力。', '左右两面是横截面，$τ=#frac{T}{W_P}$；由切应力互等定理，上下两面有等值的切应力。', '上边缘点 B 在横截面上只有压应力 $σ=#frac{M}{W_z}$，切应力为零。', '表面点 D 的横截面上同时有弯曲正应力 σ 和扭转切应力 τ。'][k]];
    });
  }
});
kp({
  id: 't45-2', task: 't45', title: '主平面、主应力与应力状态分类',
  sum: '切应力为零的平面称为主平面，主平面上的正应力称为主应力，按代数值排列 $σ_1≥σ_2≥σ_3$。三个面都是主平面的单元体称为主单元体。',
  how: '按不为零的主应力个数分类：一个为单向应力状态，两个为二向（平面）应力状态，三个为三向应力状态。二向、三向称为复杂应力状态。',
  w(el) {
    sliderW(el, '0 0 600 330', [
      { k: 'a', label: 'x 面上的主应力', min: -100, max: 100, step: 10, val: 60, fmt: v => v + ' MPa' },
      { k: 'b', label: 'y 面上的主应力', min: -100, max: 100, step: 10, val: 0, fmt: v => v + ' MPa' },
      { k: 'c', label: 'z 面上的主应力', min: -100, max: 100, step: 10, val: 0, fmt: v => v + ' MPa' }
    ], P => {
      const pr = c3([250, 230], 100);
      let s = cube(pr);
      const ar = (v, p, d, l, lo) => { if (!v) return ''; const q = p.map((x, i) => x + d[i] * 0.55), out = v > 0; return a3(pr, out ? p : q, out ? q : p) + (l ? tl(...pr(...q).map((u, i) => u + lo[i]), l + ' = ' + v) : ''); };
      s += ar(P.a, [1, 0.5, 0.5], [1, 0, 0], 'σ_x', [10, -12]) + ar(P.a, [0, 0.5, 0.5], [-1, 0, 0]) + ar(P.b, [0.5, 1, 0.5], [0, 1, 0], 'σ_y', [12, -4]) + ar(P.b, [0.5, 0, 0.5], [0, -1, 0]) + ar(P.c, [0.5, 0.5, 1], [0, 0, 1], 'σ_z', [-8, 22]);
      const L = [P.a, P.b, P.c].sort((x, y) => y - x), n = L.filter(v => v).length;
      return [s, `$σ_1$ = ${L[0]} MPa，$σ_2$ = ${L[1]} MPa，$σ_3$ = ${L[2]} MPa<br>不为零的主应力 ${n} 个：<b>${['零应力', '单向应力状态', '二向应力状态', '三向应力状态'][n]}</b>`];
    });
  }
});
kp({
  id: 't45-3', task: 't45', title: '斜截面上的应力（解析法）',
  sum: '$$σ_α=#frac{σ_x+σ_y}{2}+#frac{σ_x-σ_y}{2}cos2α-τ_xsin2α$$$$τ_α=#frac{σ_x-σ_y}{2}sin2α+τ_xcos2α$$',
  how: '正应力拉为正、压为负；切应力绕单元体内一点顺时针转为正（截面外法线顺时针转 90° 的方向）；α 由 x 轴逆时针转到外法线 n 为正。代入时都用代数值。',
  w(el) {
    sliderW(el, '0 0 560 290', [
      { k: 'x', label: 'σx', min: -100, max: 100, step: 10, val: 60, fmt: v => v + ' MPa' },
      { k: 'y', label: 'σy', min: -100, max: 100, step: 10, val: -20, fmt: v => v + ' MPa' },
      { k: 't', label: 'τx', min: -60, max: 60, step: 10, val: 30, fmt: v => v + ' MPa' },
      { k: 'a', label: '截面方位角 α', min: -90, max: 90, step: 5, val: 30, fmt: v => v + '°' }
    ], P => {
      const S = { x: P.x, y: P.y, t: P.t }, [sg, ta] = sa(S, P.a), cx = 200, cy = 145, h = 62;
      let s = elem(cx, cy, h, 0, S, { lab: { x: 'σ_x', y: 'σ_y', t: 'τ_x' } }) + cut(cx, cy, h, P.a);
      if (P.a) s += D.arc(cx, cy, 26, 0, P.a, 'α', { lo: 12 });
      s += cutS(cx, cy, P.a, sg, ta);
      return [s, `$σ_α$ = ${fm((P.x + P.y) / 2)} + ${fm((P.x - P.y) / 2)}×cos${2 * P.a}° − (${P.t})×sin${2 * P.a}° = <b>${fm(sg)} MPa</b><br>$τ_α$ = ${fm((P.x - P.y) / 2)}×sin${2 * P.a}° + (${P.t})×cos${2 * P.a}° = <b>${fm(ta)} MPa</b>`];
    });
  }
});
kp({
  id: 't45-4', task: 't45', title: '主应力与主平面（解析法）',
  sum: '$$σ′、σ″=#frac{σ_x+σ_y}{2}±#sqrt{(#frac{σ_x-σ_y}{2})^2+τ_x^2}$$$$tan2α_0=-#frac{2τ_x}{σ_x-σ_y}$$',
  how: '$tan2α_0$ 给出相互垂直的两个主平面。把 $α_0$ 代回 $σ_α$ 公式判断哪个面上是 σ′；最大正应力在 $τ_x$、$τ_y$ 共同指向的象限内。σ′、σ″ 与第三个主应力（无应力面上为零）一起按代数值排序。',
  w(el) {
    sliderW(el, '0 0 580 280', [
      { k: 'x', label: 'σx', min: -100, max: 100, step: 10, val: -70, fmt: v => v + ' MPa' },
      { k: 'y', label: 'σy', min: -100, max: 100, step: 10, val: 0, fmt: v => v + ' MPa' },
      { k: 't', label: 'τx', min: -60, max: 60, step: 10, val: 50, fmt: v => v + ' MPa' }
    ], P => {
      const S = { x: P.x, y: P.y, t: P.t }, q = prin(S);
      let s = elem(130, 140, 50, 0, S, { L: 30 }) + D.note(130, 270, '原始单元体');
      s += D.ln(400, 140, 520, 140, 'dsh') + elem(400, 140, 50, q.a0, { x: q.s1, y: q.s2, t: 0 }, { c: 'r', L: 30, lab: { x: 'σ′', y: 'σ″' } }) + D.arc(400, 140, 24, 0, q.a0, 'α_0', { lo: 13, c: 'r' }) + D.note(400, 270, '主单元体');
      return [s, `$σ′$ = ${fm(q.c)} + ${fm(q.R)} = <b>${fm(q.s1)} MPa</b>，$σ″$ = ${fm(q.c)} − ${fm(q.R)} = <b>${fm(q.s2)} MPa</b><br>σ′ 所在主平面 $α_0$ = <b>${fm(q.a0)}°</b>（${q.a0 >= 0 ? '由 x 轴逆时针转' : '由 x 轴顺时针转'}），σ″ 所在主平面与之垂直`];
    });
  }
});
kp({
  id: 't45-5', task: 't45', title: '极值切应力',
  sum: '$$τ_{max}、τ_{min}=±#sqrt{(#frac{σ_x-σ_y}{2})^2+τ_x^2}=±#frac{σ′-σ″}{2}$$',
  how: '极值切应力所在截面与主平面成 45°，面上的正应力都等于 $#frac{σ_x+σ_y}{2}$。这是单元体平面内的极值；考虑第三个主应力后，一点处的最大切应力用 $#frac{σ_1-σ_3}{2}$。',
  w(el) {
    sliderW(el, '0 0 580 280', [
      { k: 'x', label: 'σx', min: -100, max: 100, step: 10, val: 50, fmt: v => v + ' MPa' },
      { k: 'y', label: 'σy', min: -100, max: 100, step: 10, val: 0, fmt: v => v + ' MPa' },
      { k: 't', label: 'τx', min: -60, max: 60, step: 10, val: 20, fmt: v => v + ' MPa' }
    ], P => {
      const S = { x: P.x, y: P.y, t: P.t }, q = prin(S), a1 = q.a0 + 45;
      let s = elem(130, 140, 50, q.a0, { x: q.s1, y: q.s2, t: 0 }, { c: 'r', L: 30, lab: { x: 'σ′', y: 'σ″' } }) + D.note(130, 270, '主单元体');
      s += elem(410, 140, 50, a1, { x: q.c, y: q.c, t: -q.R }, { c: 'r', L: 30, lab: { x: '', y: 'σ', t: 'τ_{max}' } }) + D.note(410, 270, '与主平面成 45°');
      return [s, `$τ_{max}=#frac{σ′-σ″}{2}$ = <b>${fm(q.R)} MPa</b>，所在截面的方位角 ${fm(a1 > 90 ? a1 - 180 : a1)}°<br>该截面上 σ = $#frac{σ_x+σ_y}{2}$ = ${fm(q.c)} MPa`];
    });
  }
});
kp({
  id: 't45-6', task: 't45', title: '应力圆（图解法）',
  sum: '以 σ 为横轴、τ 为纵轴，圆心 $(#frac{σ_x+σ_y}{2}, 0)$，半径 $#sqrt{(#frac{σ_x-σ_y}{2})^2+τ_x^2}$ 的圆称为应力圆（莫尔圆）。圆上一点的坐标代表单元体一个截面上的应力。',
  how: '画法：定出 $D(σ_x, τ_x)$、$E(σ_y, τ_y)$，DE 与 σ 轴交于圆心 C，以 CD 为半径作圆。点面对应、转向相同、夹角两倍：截面由 x 面转 α，圆上由 D 点同向转 2α。圆与 σ 轴的交点 A、B 即两个主应力。',
  w(el) {
    sliderW(el, '0 0 620 300', [
      { k: 'x', label: 'σx', min: -100, max: 100, step: 10, val: -70, fmt: v => v + ' MPa' },
      { k: 'y', label: 'σy', min: -100, max: 100, step: 10, val: 0, fmt: v => v + ' MPa' },
      { k: 't', label: 'τx', min: -60, max: 60, step: 10, val: 50, fmt: v => v + ' MPa' },
      { k: 'a', label: '单元体转角 α', min: -90, max: 90, step: 1, val: 0, fmt: v => v + '°' }
    ], P => {
      const S = { x: P.x, y: P.y, t: P.t }, q = prin(S), [sg, ta] = sa(S, P.a), [sg2] = sa(S, P.a + 90);
      let s = elem(120, 150, 46, P.a, { x: sg, y: sg2, t: ta }, { c: 'r', L: 28, lab: { x: 'σ_α', y: '', t: 'τ_α' } });
      s += D.ln(120, 150, 220, 150, 'dsh') + (P.a ? D.arc(120, 150, 22, 0, P.a, 'α', { lo: 10 }) : '');
      const R = q.R || 1, k = mk(q.c, R, 220, 280), ox = 430 - k * q.c, oy = 150;
      s += mohrAx(ox, oy, k, q.c, R) + mcirc(ox, oy, k, q.c, R);
      const Dp = mpt(ox, oy, k, S.x, S.t), Ep = mpt(ox, oy, k, S.y, -S.t), H = mpt(ox, oy, k, sg, ta), C = [ox + k * q.c, oy];
      s += sline(Dp, Ep, 'g', { w: 1.2, d: 1 }) + sline(C, H, 'r') + dot(Dp) + dot(Ep) + dot(H, { r: 5, c: 'r' });
      const lp = (p, d = 16) => { const a = Math.atan2(-(p[1] - oy), p[0] - C[0]); return [p[0] + Math.cos(a) * d, p[1] - Math.sin(a) * d + 5]; };
      const far = p => Math.hypot(p[0] - H[0], p[1] - H[1]) > 24;
      s += (far(Dp) ? D.txt(...lp(Dp), 'D') : '') + (far(Ep) ? D.txt(...lp(Ep), 'E') : '') + tl(...lp(H, 18), 'H', { c: 'r' });
      if (P.a) { const a0 = Math.atan2(S.t, (S.x - S.y) / 2) / RD; s += D.arc(...C, 30, a0, a0 + 2 * P.a, '2α', { lo: 14, c: 'r' }); }
      return [s, `D 点 = x 面 (${P.x}, ${P.t})，E 点 = y 面 (${P.y}, ${-P.t})；圆心 ${fm(q.c)}，半径 ${fm(q.R)} MPa<br>α = ${P.a}°：H 点 ($σ_α$, $τ_α$) = <b>(${fm(sg)}, ${fm(ta)})</b> MPa`];
    });
  }
});
kp({
  id: 't45-7', task: 't45', title: '三向应力状态与最大切应力',
  sum: '三个主应力两两确定三个应力圆，任意斜截面的应力点落在三个圆所围的区域内。$σ_{max}=σ_1$，$σ_{min}=σ_3$，$τ_{max}=#frac{σ_1-σ_3}{2}$。',
  how: '$τ_{max}$ 位于与 $σ_1$、$σ_3$ 均成 45° 的斜截面上，与 $σ_2$ 平行。此式也适用于二向和单向应力状态，σ 为零的主应力也要参加排序。',
  w(el) {
    sliderW(el, '0 0 600 300', [
      { k: 'a', label: '主应力 1', min: -100, max: 100, step: 10, val: 80, fmt: v => v + ' MPa' },
      { k: 'b', label: '主应力 2', min: -100, max: 100, step: 10, val: 20, fmt: v => v + ' MPa' },
      { k: 'c', label: '主应力 3', min: -100, max: 100, step: 10, val: -40, fmt: v => v + ' MPa' }
    ], P => {
      const L = [P.a, P.b, P.c].sort((x, y) => y - x), [s1, s2, s3] = L, Rv = (s1 - s3) / 2, R = Math.max(Rv, 30), c = (s1 + s3) / 2;
      const k = Math.min(1.2, 105 / R), ox = 300 - k * c, oy = 160;
      let s = mohrAx(ox, oy, k, c, R, { noO: 1 });
      const cir = (a, b, st) => `<circle cx="${f(ox + k * (a + b) / 2)}" cy="${oy}" r="${f(Math.abs(a - b) / 2 * k)}" class="ln"${st ? ` style="${st}"` : ''}/>`;
      s += cir(s1, s3, 'fill:color-mix(in srgb,var(--res) 12%,transparent)') + cir(s1, s2, 'fill:var(--card)') + cir(s2, s3, 'fill:var(--card)');
      const G = []; [[s1, '1'], [s2, '2'], [s3, '3']].forEach(([v, n]) => { const g = G.find(q => Math.abs(q[0] - v) * k < 30); if (g) g[1].push(n); else G.push([v, [n]]); });
      G.forEach(([v, ns], i) => { s += dot([ox + k * v, oy]) + tl(ox + k * v - (i === 1 ? 12 : 0), oy + (i === 1 ? -10 : 24), ns.map(n => 'σ_' + n).join('=')); });
      const T = [ox + k * c, oy - k * Rv];
      s += sline([ox + k * c, oy], T, 'r', { d: 1 }) + dot(T, { c: 'r' }) + (k * Rv > 26 ? tl(T[0] + 8, T[1] + 24, 'τ_{max}', { c: 'r', a: 'start' }) : '');
      return [s, `$σ_1$ = ${s1}，$σ_2$ = ${s2}，$σ_3$ = ${s3} MPa<br>$σ_{max}$ = ${s1} MPa，$τ_{max}=#frac{σ_1-σ_3}{2}$ = <b>${fm((s1 - s3) / 2)} MPa</b>`];
    });
  }
});
kp({
  id: 't45-8', task: 't45', title: '广义胡克定律',
  sum: '$$ε_1=#frac{1}{E}[σ_1-μ(σ_2+σ_3)]$$$$ε_2=#frac{1}{E}[σ_2-μ(σ_3+σ_1)]$$$$ε_3=#frac{1}{E}[σ_3-μ(σ_1+σ_2)]$$',
  how: '适用于各向同性材料、线弹性、小变形。主应力用代数值，ε 为正表示伸长。切应力不影响线应变，非主单元体上把下标 1、2、3 换成 x、y、z 即可。',
  w(el) {
    sliderW(el, '0 0 560 300', [
      { k: 'a', label: 'σ1', min: -100, max: 200, step: 10, val: 100, fmt: v => v + ' MPa' },
      { k: 'b', label: 'σ2', min: -100, max: 200, step: 10, val: 0, fmt: v => v + ' MPa' },
      { k: 'c', label: 'σ3', min: -100, max: 200, step: 10, val: 0, fmt: v => v + ' MPa' }
    ], P => {
      const E = 200e3, mu = 0.3, e = [P.a - mu * (P.b + P.c), P.b - mu * (P.c + P.a), P.c - mu * (P.a + P.b)].map(v => v / E);
      const cx = 170, cy = 155, h = 60, g = 380, w = h * (1 + e[0] * g), hh = h * (1 + e[1] * g);
      let s = `<rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" class="dsh"/><rect x="${f(cx - w)}" y="${f(cy - hh)}" width="${f(2 * w)}" height="${f(2 * hh)}" style="fill:color-mix(in srgb,var(--res) 10%,transparent);stroke:var(--res);stroke-width:1.6"/>`;
      if (P.a) s += P.a > 0 ? D.af(cx + w, cy, 36, 0, { g: 3 }) + D.af(cx - w, cy, 36, 180, { g: 3 }) : D.ai(cx + w, cy, 36, 180, { g: 3 }) + D.ai(cx - w, cy, 36, 0, { g: 3 });
      if (P.b) s += P.b > 0 ? D.af(cx, cy - hh, 36, 90, { g: 3 }) + D.af(cx, cy + hh, 36, 270, { g: 3 }) : D.ai(cx, cy - hh, 36, 270, { g: 3 }) + D.ai(cx, cy + hh, 36, 90, { g: 3 });
      s += (P.a ? tl(cx + w + 58, cy + 6, 'σ_1') : '') + (P.b ? tl(cx + 24, cy - hh - 22, 'σ_2', { a: 'start' }) : '') + D.note(cx, cy + 4, P.c ? 'σ₃ 垂直纸面' : '');
      s += vt(420, 90, `ε₁ = ${fm(e[0] * 1e6, 0)}×10⁻⁶`, { c: 'r', b: 1 }) + vt(420, 130, `ε₂ = ${fm(e[1] * 1e6, 0)}×10⁻⁶`, { c: 'r', b: 1 }) + vt(420, 170, `ε₃ = ${fm(e[2] * 1e6, 0)}×10⁻⁶`, { c: 'r', b: 1 });
      return [s, `E = 200 GPa，μ = 0.3。$ε_1$ = [${P.a} − 0.3×(${P.b} + ${P.c})] / E = <b>${fm(e[0] * 1e6, 0)}×10⁻⁶</b>${e[0] > 0 ? '（伸长）' : e[0] < 0 ? '（缩短）' : ''}；虚线为原形，变形放大显示。`];
    });
  }
});
kp({
  id: 't45-9', task: 't45', title: '强度理论与两类破坏形式',
  sum: '常温静载下材料破坏主要有脆性断裂和塑性屈服两种形式。关于材料破坏原因的假说称为强度理论：断裂类有第一、第二强度理论，屈服类有第三、第四强度理论。',
  how: '脆性材料宜用第一或第二强度理论；塑性材料宜用第三或第四强度理论。三向拉伸且三个拉应力相近时用第一强度理论；三向压缩且三个压应力相近时用第三或第四强度理论。',
  w(el) {
    stepW(el, '0 0 560 220', ['铸铁拉伸', '低碳钢拉伸', '三向等值拉伸', '三向等值压缩'], k => {
      let s = '';
      if (k < 2) {
        const y = 100;
        s += `<rect x="80" y="${y - 24}" width="300" height="48" class="body"/>` + D.af(380, y, 50, 0, { g: 4, l: 'F', lp: [444, y - 10] }) + D.af(80, y, 50, 180, { g: 4, l: 'F', lp: [16, y - 10] });
        if (k === 0) s += `<path d="M228,${y - 24} L234,${y - 8} L226,${y + 6} L232,${y + 24}" style="fill:none;stroke:var(--known);stroke-width:2.4"/>`;
        else for (let i = 0; i < 6; i++) s += sline([150 + i * 30, y + 24], [198 + i * 30, y - 24], 'k', { w: 1.4 });
        s += D.note(230, y + 60, k ? '与轴线约成 45° 的滑移线，与最大切应力有关' : '沿横截面断裂，与最大拉应力有关');
      } else {
        const pr = c3([200, 170], 100), v = k === 2 ? 1 : -1;
        s += cube(pr);
        [[[1, .5, .5], [1, 0, 0]], [[.5, 1, .5], [0, 1, 0]], [[.5, .5, 1], [0, 0, 1]]].forEach(([p, d]) => { const q = p.map((x, i) => x + d[i] * 0.45); s += v > 0 ? a3(pr, p, q) : a3(pr, q, p); });
        s += tl(400, 60, 'σ_1=σ_2=σ_3' + (v > 0 ? '>0' : '<0'));
      }
      return [s, ['脆性断裂：不出现显著塑性变形就突然断裂。宜用第一或第二强度理论。', '塑性屈服：出现屈服或显著塑性变形。宜用第三或第四强度理论。', '三向拉应力相近时，塑性材料也发生脆性断裂，宜用第一强度理论。', '三向压应力相近时，脆性材料也发生塑性屈服，宜用第三或第四强度理论。'][k]];
    });
  }
});
// 主应力三滑块（第一、二、三强度理论共用）
const sl3 = (v1, v2, v3) => [
  { k: 'a', label: 'σ1', min: -100, max: 150, step: 5, val: v1, fmt: v => v + ' MPa' },
  { k: 'b', label: 'σ2', min: -100, max: 150, step: 5, val: v2, fmt: v => v + ' MPa' },
  { k: 'c', label: 'σ3', min: -100, max: 150, step: 5, val: v3, fmt: v => v + ' MPa' }];
const srt = P => [P.a, P.b, P.c].sort((x, y) => y - x);
// 主单元体（平面投影：σ1 水平，σ3 竖直，σ2 垂直纸面）
const pel = (cx, cy, s1, s3) => elem(cx, cy, 42, 0, { x: s1, y: s3, t: 0 }, { L: 28, lab: { x: 'σ_1', y: 'σ_3' } });
kp({
  id: 't45-10', task: 't45', title: '第一强度理论（最大拉应力理论）',
  sum: '最大拉应力是引起脆性断裂的主要原因。强度条件 $σ_{xd1}=σ_1≤[σ]$。',
  how: '适用于脆性材料的断裂。没有考虑 $σ_2$、$σ_3$ 的影响；没有拉应力的压缩应力状态不能用。',
  w(el) {
    sliderW(el, '0 0 580 230', sl3(25, 0, -20), P => {
      const [s1, s2, s3] = srt(P);
      let s = pel(110, 115, s1, s3) + gauge(320, 80, 160, [['σ_{xd1}', s1, s1 > 30 ? 'k' : 'r']], 30, 150);
      return [s, `铸铁 [σ] = 30 MPa。$σ_{xd1}=σ_1$ = <b>${s1} MPa</b> ${s1 <= 0 ? '：无拉应力，第一强度理论不适用' : s1 <= 30 ? '≤ [σ]，满足强度条件' : '> [σ]，不满足'}`];
    });
  }
});
kp({
  id: 't45-11', task: 't45', title: '第二强度理论（最大伸长线应变理论）',
  sum: '最大伸长线应变是引起脆性断裂的主要原因。强度条件 $σ_{xd2}=σ_1-μ(σ_2+σ_3)≤[σ]$。',
  how: '由广义胡克定律 $ε_1=#frac{1}{E}[σ_1-μ(σ_2+σ_3)]$ 与单向拉伸断裂时的 $#frac{σ_b}{E}$ 比较得到。对塑性材料不适用，目前应用较少。',
  w(el) {
    sliderW(el, '0 0 580 230', sl3(30, 20, 15).concat([{ k: 'm', label: 'μ', min: 0.1, max: 0.5, step: 0.05, val: 0.3, fmt: v => v.toFixed(2) }]), P => {
      const [s1, s2, s3] = srt(P), x1 = s1, x2 = s1 - P.m * (s2 + s3);
      let s = pel(110, 115, s1, s3) + gauge(320, 60, 160, [['σ_{xd1}', x1, 'g'], ['σ_{xd2}', x2, x2 > 30 ? 'k' : 'r']], 30, 150);
      return [s, `$σ_{xd2}$ = ${s1} − ${P.m.toFixed(2)}×(${s2} + ${s3}) = <b>${fm(x2)} MPa</b>。$σ_2$、$σ_3$ 为拉应力时 $σ_{xd2}$ 小于 $σ_{xd1}$。`];
    });
  }
});
kp({
  id: 't45-12', task: 't45', title: '第三强度理论（最大切应力理论）',
  sum: '最大切应力是引起塑性屈服的主要原因。强度条件 $σ_{xd3}=σ_1-σ_3≤[σ]$。',
  how: '由 $τ_{max}=#frac{σ_1-σ_3}{2}$ 与单向拉伸屈服时的 $#frac{σ_s}{2}$ 比较得到。能解释三向等值压缩不破坏；没有考虑 $σ_2$ 的影响。',
  w(el) {
    sliderW(el, '0 0 620 260', sl3(140, 100, 40), P => {
      const [s1, s2, s3] = srt(P), x3 = s1 - s3, c = (s1 + s3) / 2, R = Math.max(x3 / 2, 0.5), k = 0.9, ox = 380 - k * c, oy = 150;
      let s = pel(90, 130, s1, s3) + mohrAx(ox, oy, k, c, R) + `<circle cx="${f(ox + k * c)}" cy="${oy}" r="${f(k * R)}" class="ln"/>`;
      s += sline([ox + k * c, oy], [ox + k * c, oy - k * R], 'r', { d: 1 }) + (k * R > 34 ? tl(ox + k * c + 8, oy - k * R + 24, 'τ_{max}', { c: 'r', a: 'start' }) : '');
      return [s, `钢 [σ] = 120 MPa。$σ_{xd3}=σ_1-σ_3$ = ${s1} − (${s3}) = <b>${fm(x3)} MPa</b>，${x3 <= 120 ? '≤ [σ]，安全' : '> [σ]，不安全'}`];
    });
  }
});
kp({
  id: 't45-13', task: 't45', title: '第四强度理论（最大畸变能密度理论）',
  sum: '畸变能密度是引起塑性屈服的主要原因。强度条件 $$σ_{xd4}=#sqrt{#frac{1}{2}[(σ_1-σ_2)^2+(σ_2-σ_3)^2+(σ_3-σ_1)^2]}≤[σ]$$',
  how: '塑性材料在二向应力状态下比第三强度理论更符合试验结果，工程上广泛应用。σ、τ 组合的单元体：$σ_{xd3}=#sqrt{σ^2+4τ^2}$，$σ_{xd4}=#sqrt{σ^2+3τ^2}$。',
  w(el) {
    sliderW(el, '0 0 600 230', [
      { k: 's', label: '正应力 σ', min: 0, max: 120, step: 5, val: 80, fmt: v => v + ' MPa' },
      { k: 't', label: '切应力 τ', min: 0, max: 60, step: 5, val: 40, fmt: v => v + ' MPa' }
    ], P => {
      const x3 = Math.hypot(P.s, 2 * P.t), x4 = Math.sqrt(P.s * P.s + 3 * P.t * P.t);
      let s = elem(110, 115, 42, 0, { x: P.s, y: 0, t: P.t }, { L: 28, lab: { x: 'σ', t: 'τ' } }) + gauge(330, 60, 150, [['σ_{xd3}', x3, x3 > 150 ? 'k' : 'r'], ['σ_{xd4}', x4, x4 > 150 ? 'k' : 'r']], 150, 180);
      return [s, `[σ] = 150 MPa。$σ_{xd3}=#sqrt{σ^2+4τ^2}$ = <b>${fm(x3)} MPa</b>，$σ_{xd4}=#sqrt{σ^2+3τ^2}$ = <b>${fm(x4)} MPa</b>。第四强度理论的结果较小。`];
    });
  }
});


/* ---------- 题目用的图 ---------- */
const pn = v => (v < 0 ? `(${fz(v)})` : fz(v));
const ang = v => (v < 0 ? `(${fz(v)}°)` : `${fz(v)}°`);
// 应力圆整图：圆、D(x 面)、E(y 面)，可加 H 点（转 α）
function mohrFig(S, o = {}) {
  const q = prin(S), R = q.R, lo = Math.min(0, q.c - R), hi = Math.max(0, q.c + R);
  const k = mk(q.c, R, o.d || 220, o.w || 240), ox = (o.cx || 480) - k * (lo + hi) / 2, oy = o.cy || 190;
  const M = (a, b) => mpt(ox, oy, k, a, b), C = [ox + k * q.c, oy];
  const lp = (p, d = 17) => { const a = Math.atan2(-(p[1] - oy), p[0] - C[0]); return [p[0] + Math.cos(a) * d, p[1] - Math.sin(a) * d + 6]; };
  let s = mohrAx(ox, oy, k, q.c, R) + mcirc(ox, oy, k, q.c, R);
  const Dp = M(S.x, S.t), Ep = M(S.y, -S.t);
  s += sline(Dp, Ep, 'g', { w: 1.2, d: 1 }) + dot(Dp) + dot(Ep) + D.txt(...lp(Dp), o.dn || 'D') + D.txt(...lp(Ep), o.en || 'E');
  if (o.ab) { const A = M(q.s1, 0), B = M(q.s2, 0); s += D.g(dot(A, { c: 'r' }) + dot(B, { c: 'r' }) + tl(A[0] + 10, oy - 8, o.ab[0], { c: 'r', a: 'start' }) + tl(B[0] - 10, oy - 8, o.ab[1], { c: 'r', a: 'end' }), o.abs || {}); }
  if (o.al != null && Math.abs(o.al) > 0.3) {
    const [sg, ta] = sa(S, o.al), H = M(sg, ta), a0 = Math.atan2(S.t, (S.x - S.y) / 2) / RD, nr = o.ab && [q.s1, q.s2].some(v => Math.hypot(M(v, 0)[0] - H[0], oy - H[1]) < 16);
    s += D.g(sline(C, H, 'r') + dot(H, { r: 5, c: 'r' }) + (nr ? '' : tl(...lp(H, 19), o.hn || 'H', { c: 'r' })) + D.arc(...C, 26, a0, a0 + 2 * o.al, '2α', { lo: 13, c: 'r' }), o.hs || {});
  }
  return D.g(s, o.at || {});
}
// 截面题图：单元体 + 截面 + 结果 + 应力圆
function secSvg(S, al) {
  const cx = 150, cy = 190, h = 58, [sg, ta] = sa(S, al);
  let s = elem(cx, cy, h, 0, S, { L: 30 }) + cut(cx, cy, h, al) + D.g(D.ln(cx, cy, cx + h, cy, 'dsh') + D.arc(cx, cy, 22, 0, al, 'α', { lo: 10 }), { u: 1 });
  s += cutS(cx, cy, al, sg, ta, { s: 1 });
  s += mohrFig(S, { al, at: { s: 3 }, cx: 480 });
  return s;
}
// 截面题的一个小题
function secVar(S, al, o) {
  const [sg, ta] = sa(S, al), q = prin(S);
  return {
    label: o.label, phn: ['读图', '解析法', '图解法'], ph: [0, 1, 1, 2], kst: { 0: ['t45-3'], 3: ['t45-6'] }, qz: o.qz,
    svg: () => secSvg(S, al),
    steps: [
      ['读图', o.read],
      ['求 $σ_α$', `$$σ_α=#frac{${pn(S.x)}+${pn(S.y)}}{2}+#frac{${pn(S.x)}-${pn(S.y)}}{2}cos${ang(2 * al)}-${pn(S.t)}sin${ang(2 * al)}=${fm(sg)} #t{MPa}$$${sg < 0 ? '负值为压应力。' : '正值为拉应力。'}`],
      ['求 $τ_α$', `$$τ_α=#frac{${pn(S.x)}-${pn(S.y)}}{2}sin${ang(2 * al)}+${pn(S.t)}cos${ang(2 * al)}=${fm(ta)} #t{MPa}$$${ta < 0 ? '负值表示该切应力使单元体逆时针转。' : '正值表示该切应力使单元体顺时针转。'}`],
      ['图解法核对', `D(${fz(S.x)}, ${fz(S.t)}) 代表 x 面，E(${fz(S.y)}, ${fz(-S.t)}) 代表 y 面，圆心 (${fm(q.c)}, 0)，半径 ${fm(q.R)} MPa。由 CD ${al > 0 ? '逆' : '顺'}时针转 ${Math.abs(2 * al)}° 得 H 点 (${fm(sg)}, ${fm(ta)})，与解析法相同。`]
    ],
    write: [[`解：$σ_x$ = ${fz(S.x)} MPa，$σ_y$ = ${fz(S.y)} MPa，$τ_x$ = ${fz(S.t)} MPa，α = ${fz(al)}°。`],
      `$σ_α=#frac{σ_x+σ_y}{2}+#frac{σ_x-σ_y}{2}cos2α-τ_xsin2α=${fm(sg)} #t{MPa}$`,
      `$τ_α=#frac{σ_x-σ_y}{2}sin2α+τ_xcos2α=${fm(ta)} #t{MPa}$`,
      [`图解法：作应力圆，由 D 点${al > 0 ? '逆' : '顺'}时针转 ${Math.abs(2 * al)}° 得 H 点，量得结果相同。`]],
    rd: ['τ 的正负看它使单元体顺时针还是逆时针转；α 看 x 轴转到外法线 n 的转向。', '2α 和各应力都按代数值代入。', '', '点面对应、转向相同、夹角两倍。'],
    ans: `$σ_α$ = ${fm(sg)} MPa，$τ_α$ = ${fm(ta)} MPa`
  };
}
// 主应力题图：原始单元体 + 主单元体
function prSvg(S, ps = 3) {
  const q = prin(S);
  let s = elem(140, 180, 52, 0, S, { L: 30 }) + D.note(140, 320, '原始单元体');
  s += D.g(D.ln(430, 180, 520, 180, 'dsh') + elem(430, 180, 52, q.a0, { x: q.s1, y: q.s2, t: 0 }, { c: 'r', L: 30 }) + D.arc(430, 180, 24, 0, q.a0, 'α_0', { lo: 14, c: 'r' }) + D.note(430, 320, '主单元体'), { s: ps });
  return s;
}
function prVar(S, o) {
  const q = prin(S), L = [q.s1, q.s2, 0].sort((x, y) => y - x), b = q.a0 > 0 ? q.a0 - 90 : q.a0 + 90, lo = Math.min(q.a0, b), hi = Math.max(q.a0, b);
  const t3 = (L[0] - L[2]) / 2, tg = -2 * S.t / (S.x - S.y);
  return {
    label: o.label, phn: ['读图', '主应力', '主平面', '最大切应力'], ph: [0, 1, 2, 2, 3], kst: { 1: ['t45-4'], 4: ['t45-7'] }, qz: o.qz,
    svg: () => prSvg(S),
    steps: [
      ['读图', o.read],
      ['主应力', `$$σ′、σ″=#frac{${pn(S.x)}+${pn(S.y)}}{2}±#sqrt{(#frac{${pn(S.x)}-${pn(S.y)}}{2})^2+${pn(S.t)}^2}=${fm(q.c)}±${fm(q.R)}$$σ′ = ${fm(q.s1)} MPa，σ″ = ${fm(q.s2)} MPa。与前后面的零主应力一起排序：$σ_1$ = ${fm(L[0])} MPa，$σ_2$ = ${fm(L[1])} MPa，$σ_3$ = ${fm(L[2])} MPa。`],
      ['主平面方位', `$$tan2α_0=-#frac{2τ_x}{σ_x-σ_y}=-#frac{2*${pn(S.t)}}{${pn(S.x)}-${pn(S.y)}}=${fm(tg, 3)}$$两个主平面 $α_0$ = ${fm(lo, 2)}° 及 ${fm(hi, 2)}°。代入 $σ_α$ 公式，α = ${fm(q.a0, 2)}° 时 $σ_α$ = ${fm(q.s1)} MPa，即 σ′ 所在面。`],
      ['主单元体', `由 x 轴${q.a0 > 0 ? '逆' : '顺'}时针转 ${fm(Math.abs(q.a0), 2)}° 得 σ′ 所在主平面，再转 90° 得 σ″ 所在主平面。`],
      ['最大切应力', o.tau || `$$τ_{max}=#frac{σ_1-σ_3}{2}=#frac{${pn(+L[0].toFixed(1))}-${pn(+L[2].toFixed(1))}}{2}=${fm(t3)} #t{MPa}$$`]
    ],
    write: [[`解：$σ_x$ = ${fz(S.x)} MPa，$σ_y$ = ${fz(S.y)} MPa，$τ_x$ = ${fz(S.t)} MPa。`],
      `$σ′、σ″=#frac{σ_x+σ_y}{2}±#sqrt{(#frac{σ_x-σ_y}{2})^2+τ_x^2}=${fm(q.c)}±${fm(q.R)}$`,
      [`$σ_1$ = ${fm(L[0])} MPa，$σ_2$ = ${fm(L[1])} MPa，$σ_3$ = ${fm(L[2])} MPa`],
      `$tan2α_0=-#frac{2τ_x}{σ_x-σ_y}=${fm(tg, 3)}，α_0=${fm(lo, 2)}° 及 ${fm(hi, 2)}°$`,
      [`σ′ 在 α = ${fm(q.a0, 2)}° 的主平面上，主单元体见图。`],
      o.tauW || `$τ_{max}=#frac{σ_1-σ_3}{2}=${fm(t3)} #t{MPa}$`],
    rd: ['', '根号前后两个值分别是 σ′、σ″。', '无应力的前后面也是主平面，主应力为零，要参加排序。', '', '用 $σ_α$ 公式判断 σ′ 在哪个面上。'],
    ans: o.ans || `$σ_1$ = ${fm(L[0])} MPa，$σ_2$ = ${fm(L[1])} MPa，$σ_3$ = ${fm(L[2])} MPa；$α_0$ = ${fm(lo, 2)}° 及 ${fm(hi, 2)}°；$τ_{max}$ = ${fm(t3)} MPa`
  };
}
// 相当应力题的一个小题（二向单元体）
function eqVar(S, o) {
  const q = prin(S), L = [q.s1, q.s2, 0].sort((x, y) => y - x), [s1, s2, s3] = L;
  const x3 = s1 - s3, x4 = Math.sqrt(((s1 - s2) ** 2 + (s2 - s3) ** 2 + (s3 - s1) ** 2) / 2);
  return {
    label: o.label, phn: ['读图', '主应力', '相当应力'], ph: [0, 1, 2, 2], kst: { 1: ['t45-4'], 2: ['t45-10', 't45-12'], 3: ['t45-13'] },
    svg: () => elem(150, 170, 55, 0, S, { L: 32 }) + D.g(bars(370, 110, 120, [['σ_{xd1}', s1], ['σ_{xd3}', x3], ['σ_{xd4}', x4]], x3 * 1.05), { s: 2 }),
    steps: [
      ['读图', o.read],
      ['主应力', `$$σ′、σ″=${fm(q.c)}±#sqrt{${pn(+((S.x - S.y) / 2).toFixed(1))}^2+${pn(S.t)}^2}=${fm(q.c)}±${fm(q.R)}$$$σ_1$ = ${fm(s1)} MPa，$σ_2$ = ${fm(s2)} MPa，$σ_3$ = ${fm(s3)} MPa。`],
      ['第一、第三强度理论', `$$σ_{xd1}=σ_1=${fm(s1)} #t{MPa}$$$$σ_{xd3}=σ_1-σ_3=${fm(x3)} #t{MPa}$$`],
      ['第四强度理论', `$$σ_{xd4}=#sqrt{#frac{1}{2}[(σ_1-σ_2)^2+(σ_2-σ_3)^2+(σ_3-σ_1)^2]}=${fm(x4)} #t{MPa}$$`]
    ],
    write: [[`解：$σ_1$ = ${fm(s1)} MPa，$σ_2$ = ${fm(s2)} MPa，$σ_3$ = ${fm(s3)} MPa`], `$σ_{xd1}=σ_1=${fm(s1)} #t{MPa}$`, `$σ_{xd3}=σ_1-σ_3=${fm(x3)} #t{MPa}$`, `$σ_{xd4}=#sqrt{#frac{1}{2}[(σ_1-σ_2)^2+(σ_2-σ_3)^2+(σ_3-σ_1)^2]}=${fm(x4)} #t{MPa}$`],
    rd: ['先求主应力并按代数值排序，零主应力也算。'],
    ans: `$σ_{xd1}$ = ${fm(s1)} MPa，$σ_{xd3}$ = ${fm(x3)} MPa，$σ_{xd4}$ = ${fm(x4)} MPa`
  };
}
// 无许用应力线的条形图
function bars(x0, y0, W, vals, vmax) {
  const k = W / vmax; let s = '';
  vals.forEach(([t, v], i) => { const y = y0 + i * 36, w = Math.max(0, v) * k; s += `<rect x="${f(x0)}" y="${f(y)}" width="${f(w)}" height="20" style="fill:var(--res);opacity:.8"/>` + tl(x0 - 8, y + 16, t, { a: 'end' }) + vt(x0 + W + 12, y + 15, fm(v) + ' MPa', { a: 'start', c: 'r', b: 1 }); });
  return s;
}
// 已知主应力的强度校核
function ckVar(L, lim, th, o) {
  const [s1, s2, s3] = L, mu = 0.3, q4 = Math.sqrt(((s1 - s2) ** 2 + (s2 - s3) ** 2 + (s3 - s1) ** 2) / 2), V = {
    1: ['σ_{xd1}', s1, `$$σ_{xd1}=σ_1=${s1} #t{MPa}$$`],
    2: ['σ_{xd2}', s1 - mu * (s2 + s3), `$$σ_{xd2}=σ_1-μ(σ_2+σ_3)=${s1}-0.3*(${s2}+${pn(s3)})=${fm(s1 - mu * (s2 + s3))} #t{MPa}$$`],
    3: ['σ_{xd3}', s1 - s3, `$$σ_{xd3}=σ_1-σ_3=${pn(s1)}-${pn(s3)}=${fm(s1 - s3)} #t{MPa}$$`],
    4: ['σ_{xd4}', q4, `$$σ_{xd4}=#sqrt{#frac{1}{2}[${pn(s1 - s2)}^2+${pn(s2 - s3)}^2+${pn(s3 - s1)}^2]}=${fm(q4)} #t{MPa}$$`]
  };
  const A = V[th[0]], B = V[th[1]], cmp = v => (Math.abs(v - lim) < 0.05 ? '=' : v < lim ? '<' : '>');
  return {
    label: o.label, phn: ['读题', '选强度理论', '计算', '结论'], ph: [0, 1, 2, 3], kst: o.kst,
    svg: () => (o.fig ? o.fig() : '') + D.g(gauge(o.gx || 150, o.gy || 90, 200, [[A[0], A[1], 'r'], [B[0], B[1], 'r']], lim, Math.max(lim, A[1], B[1]) * 1.15), { s: 2 }),
    steps: [
      ['读题', o.read],
      ['选强度理论', o.why],
      ['相当应力', A[2] + B[2]],
      ['结论', `$σ_{xd${th[0]}}$ = ${fm(A[1])} MPa ${cmp(A[1])} [σ]，$σ_{xd${th[1]}}$ = ${fm(B[1])} MPa ${cmp(B[1])} [σ] = ${lim} MPa，强度足够，安全。`]
    ],
    write: [[`解：${o.wr}`], A[2].replace(/\$\$/g, '$'), B[2].replace(/\$\$/g, '$'), [`$σ_{xd${th[0]}}$ ${cmp(A[1])} [σ]，$σ_{xd${th[1]}}$ ${cmp(B[1])} [σ]，安全。`]],
    rd: ['', '主应力按代数值代入，压应力带负号。'],
    ans: `$σ_{xd${th[0]}}$ = ${fm(A[1])} MPa，$σ_{xd${th[1]}}$ = ${fm(B[1])} MPa，均不超过 [σ]，安全`
  };
}

/* ---------- 任务实施 ---------- */
const S0 = { x: -70, y: 0, t: 50 };
reg({
  id: 'e45-0', nav: '实施', short: '主应力与主单元体', no: '任务实施',
  tag: '任务五 · 任务描述与实施 · 图 4-5-1、图 4-5-15',
  title: '用解析法和图解法求主应力和主平面，画出主单元体',
  orig: '从构件中取出一单元体，各截面的应力如图 4-5-1 所示（σx = −70 MPa，τx = 50 MPa），试用解析法和图解法确定主应力的大小和主平面的方位，并画出主单元体。',
  given: '$σ_x$ = −70 MPa，$σ_y$ = 0，$τ_x$ = 50 MPa', ask: '主应力、主平面方位，主单元体',
  kp: ['t45-2', 't45-4', 't45-6'],
  sum: ['主应力与主平面', '$σ_1$ = 26 MPa，$σ_2$ = 0，$σ_3$ = −96 MPa；σ1 所在主平面 $α_0$ = −62.5°'],
  variants: [{
    phn: ['读图', '解析法', '图解法', '主平面', '主单元体'], ph: [0, 1, 2, 3, 4],
    kst: { 0: ['t45-2'], 1: ['t45-4'], 2: ['t45-6'] },
    qz: { 3: ['α = 27.5° 的截面上是哪个主应力？', ['σ1 = 26 MPa', 'σ3 = −96 MPa'], 1, '代入 $σ_α$ 公式，α = 27.5° 时 $σ_α$ = −96 MPa，σ1 在 α = 27.5° − 90° = −62.5° 的截面上。'] },
    params: { a: { label: '单元体转角 α', min: -90, max: 90, step: 0.5, val: 0, fmt: v => v + '°' } },
    set: { 0: { a: 0 }, 1: { a: 0 }, 2: { a: 0 }, 3: { a: -62.5 }, 4: { a: -62.5 } },
    readout: P => { const [sg, ta] = sa(S0, P.a), [sg2] = sa(S0, P.a + 90); return `α = ${P.a}°：$σ_α$ = ${fm(sg)} MPa，$τ_α$ = ${fm(ta)} MPa，$σ_{α+90°}$ = ${fm(sg2)} MPa`; },
    tools: [jumpTool('回到 x 面', 'a', 0), jumpTool('转到 σ1 所在面', 'a', -62.5)],
    svg(P) {
      const a = P.a, [sg, ta] = sa(S0, a), [sg2] = sa(S0, a + 90);
      let s = elem(140, 190, 54, a, { x: sg, y: sg2, t: ta }, { c: Math.abs(a) > 0.1 ? 'r' : 'k', L: 30 }) + D.ln(140, 190, 250, 190, 'dsh') + (Math.abs(a) > 0.1 ? D.arc(140, 190, 22, 0, a, 'α', { lo: 10 }) : '');
      return s + mohrFig(S0, { al: a, at: { s: 2 }, cx: 480, ab: ['A', 'B'] });
    },
    steps: [
      ['读图', 'σx = −70 MPa（压），σy = 0。右面切应力向下，使单元体顺时针转，$τ_x$ = 50 MPa，$τ_y$ = −50 MPa。前后面无应力，是一个主平面，该面主应力为零。'],
      ['解析法求主应力', '$$σ′、σ″=#frac{-70+0}{2}±#sqrt{(#frac{-70-0}{2})^2+50^2}=-35±61.0$$σ′ = 26 MPa，σ″ = −96 MPa。与零主应力一起排序：$σ_1$ = 26 MPa，$σ_2$ = 0，$σ_3$ = −96 MPa。'],
      ['图解法：作应力圆', 'x 面对应 D(−70, 50)，y 面对应 E(0, −50)。DE 交 σ 轴于圆心 C(−35, 0)，半径 CD = 61 MPa。圆与 σ 轴交于 A、B：OA = 26 MPa，OB = 96 MPa（压），与解析法相同。'],
      ['主平面方位', '$$tan2α_0=-#frac{2τ_x}{σ_x-σ_y}=-#frac{2*50}{-70-0}=#frac{10}{7}$$$α_0$ = 27.5°，另一主平面 27.5° − 90° = −62.5°。α = −62.5° 时 $σ_α$ = 26 MPa，是 σ1 所在面。圆上半径 CD 顺时针转 ∠DCA = 125° 到 CA，与之对应。'],
      ['主单元体', '由 x 轴顺时针转 62.5° 得 σ1 = 26 MPa 所在主平面，再转 90° 得 σ3 = −96 MPa 所在主平面，两主平面上切应力为零。']
    ]
  }],
  write: [['解：（1）解析法。$σ_x$ = −70 MPa，$σ_y$ = 0，$τ_x$ = 50 MPa。'], '$σ′、σ″=#frac{σ_x+σ_y}{2}±#sqrt{(#frac{σ_x-σ_y}{2})^2+τ_x^2}=-35±61.0$', ['$σ_1$ = 26 MPa，$σ_2$ = 0，$σ_3$ = −96 MPa'], '$tan2α_0=-#frac{2τ_x}{σ_x-σ_y}=#frac{10}{7}，α_0=27.5°，α_0-90°=-62.5°$', ['σ1 所在主平面由 x 轴顺时针转 62.5°，σ3 所在主平面与之垂直。'], ['（2）图解法。由 D(−70, 50)、E(0, −50) 作应力圆，量得 OA = 26 MPa，OB = 96 MPa（压），∠DCA = 125°（顺时针），$α_0$ = −62.5°。']],
  rd: ['右面切应力向下使单元体顺时针转，$τ_x$ 取正。', '', '前后面的零主应力要参加排序，所以 −96 MPa 是 σ3。', 'tan2α0 给出的两个角相差 90°，代回 $σ_α$ 公式确定 σ1 在哪个面。', '', '圆上转 2α0，单元体上转 α0，转向相同。'],
  ans: '$σ_1$ = 26 MPa，$σ_2$ = 0，$σ_3$ = −96 MPa；σ1 所在主平面由 x 轴顺时针转 62.5°，σ3 所在主平面与之垂直。',
  pit: ['−96 MPa 是 σ3，不是 σ2：σ2 = 0。', 'α0 = 27.5° 的面上是 σ3，不是 σ1。']
});

/* ---------- 例 4-5-1 扭转破坏 ---------- */
reg({
  id: 'e45-1', nav: '例1', short: '扭转破坏分析', no: '例 4-5-1',
  tag: '任务五 · 例 4-5-1 · 图 4-5-9', title: '用图解法分析圆轴扭转时塑性材料和脆性材料的破坏现象',
  orig: '试用图解法分析圆轴扭转时塑性材料和脆性材料的破坏现象。',
  given: '圆轴受扭，表面最大切应力 $τ_x=#frac{T}{W_P}$', ask: '解释低碳钢和铸铁圆轴扭转破坏的原因',
  kp: ['t45-1', 't45-6', 't45-9'],
  sum: ['扭转破坏原因', '低碳钢沿横截面剪断（τmax）；铸铁沿 45° 螺旋面拉断（σ1 = τx）'],
  variants: [{
    phn: ['读题', '取单元体', '应力圆', '解释破坏'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t45-1'], 2: ['t45-6'], 3: ['t45-9'] },
    qz: { 4: ['铸铁圆轴扭转时沿什么面断裂？', ['横截面', '与轴线约成 45° 的螺旋面'], 1, '铸铁抗拉能力最弱，断裂面垂直于最大拉应力 σ1，σ1 与轴线成 45°。'] },
    svg() {
      let s = '<rect x="40" y="60" width="260" height="70" class="body"/><ellipse cx="300" cy="95" rx="12" ry="35" class="body"/>';
      s += D.couple(36, 95, 42, false, 'T', { c: 'k', a1: 120, a2: 240, lp: [8, 52] }) + D.couple(304, 95, 42, true, '', { c: 'k', a1: 60, a2: -60 });
      s += '<rect x="164" y="62" width="14" height="14" class="body" style="stroke:var(--hl);stroke-width:2"/>' + D.txt(171, 96, 'K');
      s += elem(110, 260, 44, 0, { x: 0, y: 0, t: 1 }, { L: 26, lab: { t: 'τ_x' }, at: { s: 1 } });
      s += D.g(elem(270, 260, 44, -45, { x: 1, y: -1, t: 0 }, { c: 'r', L: 26, lab: { x: 'σ_1', y: 'σ_3' } }) + D.ln(270, 260, 340, 260, 'dsh') + D.arc(270, 260, 20, 0, -45, '45°', { lo: 16, c: 'r' }), { s: 2 });
      const ox = 520, oy = 250, k = 70;
      s += D.g(mohrAx(ox, oy, k, 0, 1, { noO: 1 }) + mcirc(ox, oy, k, 0, 1) + D.txt(ox - 12, oy + 20, 'O') + dot([ox, oy - k]) + dot([ox, oy + k]) + dot([ox + k, oy], { c: 'r' }) + dot([ox - k, oy], { c: 'r' }) + tl(ox + 18, oy - k - 6, 'D_1', { a: 'start' }) + tl(ox + 18, oy + k + 18, 'D_2', { a: 'start' }) + tl(ox + k + 8, oy - 8, 'A_1', { a: 'start', c: 'r' }) + tl(ox - k - 8, oy - 8, 'A_2', { a: 'end', c: 'r' }), { s: 2 });
      s += D.g('<rect x="40" y="380" width="180" height="44" class="body"/>' + sline([128, 380], [128, 424], 'k', { w: 2.6 }) + D.note(130, 450, '低碳钢：沿横截面剪断'), { s: 3 });
      s += D.g('<rect x="300" y="380" width="180" height="44" class="body"/>' + `<path d="M366,424 L376,412 L382,404 L390,392 L400,380" style="fill:none;stroke:var(--known);stroke-width:2.6"/>` + D.note(390, 450, '铸铁：沿 45° 螺旋面拉断'), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '圆轴扭转时，最大切应力发生在外表面，$τ_x=#frac{T}{W_P}$。在表面 K 点取单元体，分析应力状态，再结合材料性能解释破坏现象。'],
      ['原始单元体', '左右两面是横截面，有切应力 $τ_x$；由切应力互等定理，上下两面有 $τ_y=-τ_x$；各面无正应力，称为纯剪切应力状态。'],
      ['应力圆', '由 $D_1(0, τ_x)$、$D_2(0, -τ_x)$ 以 $D_1D_2$ 为直径作圆，圆心在原点：$$σ_1=τ_x，σ_2=0，σ_3=-τ_x$$$D_1$ 顺时针转 90° 到 $A_1$，故 $α_0$ = −45°：σ1 作用在由 x 轴顺时针转 45° 的截面上。'],
      ['塑性材料', '低碳钢的抗剪强度低于抗拉强度。横截面上切应力最大，圆轴沿横截面剪断，是最大切应力引起的剪切破坏。'],
      ['脆性材料', '铸铁的抗拉强度低于抗剪强度。最大拉应力 $σ_1=τ_x$ 作用在与轴线成 45° 的螺旋面上，圆轴沿该螺旋面拉断，是最大拉应力引起的拉伸破坏。']
    ]
  }],
  write: [['解：（1）在圆轴表面 K 点取单元体，为纯剪切应力状态，$τ_x=#frac{T}{W_P}$。'], ['（2）由 $D_1(0, τ_x)$、$D_2(0, -τ_x)$ 作应力圆：$σ_1=τ_x$，$σ_2$ = 0，$σ_3=-τ_x$，$α_0$ = −45°。'], ['（3）低碳钢抗剪强度低，沿横截面（τmax 所在面）剪断；铸铁抗拉强度低，沿与轴线成 45° 的螺旋面（σ1 所在面的垂直方向）拉断。']],
  rd: ['横截面上 τ 最大，纵截面上的 τ 由切应力互等定理得到。', '纯剪切时 σ1 = τx、σ3 = −τx，主平面与横截面成 45°。', '哪种应力先达到材料的极限，就按哪种方式破坏。'],
  ans: '纯剪切应力状态，$σ_1=τ_x$，$σ_3=-τ_x$，主平面与轴线成 45°。低碳钢由最大切应力引起，沿横截面剪断；铸铁由最大拉应力引起，沿 45° 螺旋面拉断。',
  pit: ['铸铁的断裂面与 σ1 方向垂直，与轴线成 45°。']
});

/* ---------- 例 4-5-2 ---------- */
reg({
  id: 'e45-2', nav: '例2', short: '斜截面上的应力', no: '例 4-5-2',
  tag: '任务五 · 例 4-5-2 · 图 4-5-10', title: '用解析法和图解法求截面 m-m 上的应力',
  orig: '已知应力状态如图 4-5-10a 所示（σx = −100 MPa，σy = 50 MPa，τx = −60 MPa），试用解析法和图解法求截面 m-m 上的正应力 σm 与切应力 τm。',
  given: '$σ_x$ = −100 MPa，$σ_y$ = 50 MPa，$τ_x$ = −60 MPa，α = −30°', ask: '$σ_m$、$τ_m$',
  kp: ['t45-3', 't45-6'], sum: ['截面 m-m 上的应力', '$σ_m$ = −114.5 MPa，$τ_m$ = 35.0 MPa'],
  variants: [secVar({ x: -100, y: 50, t: -60 }, -30, {
    read: 'σx = −100 MPa（压），σy = 50 MPa。右面切应力向上，使单元体逆时针转，$τ_x$ = −60 MPa。截面 m-m 的外法线 n 由 x 轴顺时针转 30°，α = −30°。',
    qz: { 0: ['$τ_x$ 取正还是负？', ['+60 MPa', '−60 MPa'], 1, '右面（x 面）切应力向上，使单元体逆时针转，取负。'] }
  })],
  pit: ['α 由 x 轴顺时针转到外法线，取负值。', '$σ_m$ 是压应力，等于 −114.5 MPa。']
});

/* ---------- 例 4-5-3 ---------- */
reg({
  id: 'e45-3', nav: '例3', short: '已知两截面求主应力', no: '例 4-5-3',
  tag: '任务五 · 例 4-5-3 · 图 4-5-11', title: '已知 A 点两个截面上的应力，用应力圆求主应力、主平面及两截面的夹角',
  orig: '如图 4-5-11a 所示，已知点 A 在截面 AB 与 AC 上的应力（AB 面 σ = 60 MPa、τ = 22 MPa；AC 面 σ = 25 MPa、τ = 26 MPa），试利用应力圆求该点的主应力和主平面，并确定截面 AB 与 AC 间的夹角 θ。',
  given: 'AB 面：σ = 60 MPa，τ = 22 MPa；AC 面：σ = 25 MPa，τ = 26 MPa', ask: '主应力、主平面，夹角 θ',
  kp: ['t45-6', 't45-2'], sum: ['主应力及夹角 θ', '$σ_1$ ≈ 70 MPa，$σ_2$ ≈ 10 MPa，$σ_3$ = 0；$α_0$ = 23.7°（顺时针）；θ ≈ 144°'],
  variants: [{
    phn: ['读图', '作应力圆', '主应力', '主平面', '夹角'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t45-6'], 2: ['t45-2'] },
    qz: { 1: ['应力圆的圆心在哪里？', ['$D_1D_2$ 的中点', '$D_1D_2$ 的垂直平分线与 σ 轴的交点'], 1, '圆心在 σ 轴上，且到 $D_1$、$D_2$ 的距离相等。'] },
    svg() {
      const A = [170, 110], B = pol(...A, 150, -18), C = pol(...A, 150, 198);
      let s = D.hatch(...A, ...B, 1) + D.hatch(...A, ...C, -1) + `<line x1="${f(C[0])}" y1="${f(C[1])}" x2="${A[0]}" y2="${A[1]}" class="frm"/><line x1="${A[0]}" y1="${A[1]}" x2="${f(B[0])}" y2="${f(B[1])}" class="frm"/>`;
      s += D.txt(A[0], A[1] - 14, 'A') + D.txt(B[0] + 14, B[1] + 6, 'B') + D.txt(C[0] - 14, C[1] + 6, 'C') + D.arc(...A, 24, 198, 342, 'θ', { lo: 12 });
      const M1 = pol(...A, 92, -18), M2 = pol(...A, 92, 198), b1 = pol(...M1, 8, 72), b2 = pol(...M2, 8, 108);
      s += D.af(...M1, 46, 72, { g: 2 }) + vt(...pol(...M1, 62, 76), '60') + D.arrow(...pol(...b1, 22, 162), ...pol(...b1, 22, -18), { h: 10, w: 4.5 }) + vt(...pol(...b1, 36, -6), '22');
      s += D.af(...M2, 46, 108, { g: 2 }) + vt(...pol(...M2, 62, 104), '25') + D.arrow(...pol(...b2, 22, 198), ...pol(...b2, 22, 18), { h: 10, w: 4.5 }) + vt(...pol(...b2, 36, 186), '26');
      const c = 39.757, R = 29.896, k = 3.45, ox = 360, oy = 210, M = (a, b) => mpt(ox, oy, k, a, b), Cc = [ox + k * c, oy];
      s += mohrAx(ox, oy, k, c, R) + D.g(mcirc(ox, oy, k, c, R), { s: 1 });
      const P1 = M(60, 22), P2 = M(25, 26), mid = M(42.5, 24);
      s += dot(P1) + dot(P2) + tl(P1[0] + 10, P1[1] - 6, 'D_1', { a: 'start' }) + tl(P2[0] - 10, P2[1] - 6, 'D_2', { a: 'end' }) + sline(P1, P2, 'g', { w: 1.2 });
      s += D.g(sline(Cc, pol(...mid, 30, 83.5), 'g', { w: 1.2, d: 1 }) + sline(Cc, P1, 'g', { w: 1.2 }), { s: 1 });
      s += D.g(dot(M(69.65, 0), { c: 'r' }) + dot(M(9.86, 0), { c: 'r' }) + tl(M(69.65, 0)[0] + 10, oy + 22, 'A_1', { c: 'r', a: 'start' }) + tl(M(9.86, 0)[0] + 4, oy + 22, 'A_2', { c: 'r', a: 'start' }), { s: 2 });
      s += D.g(D.arc(...Cc, 30, 47.38, 0, '2α_0', { lo: 16, c: 'r' }), { s: 3, u: 4 });
      s += D.g(sline(Cc, P2, 'g', { w: 1.2 }) + D.arc(...Cc, 26, 47.38, 119.58, '2β', { lo: 14, c: 'r' }), { s: 4 });
      return s;
    },
    steps: [
      ['读图', 'AB 面上 σ = 60 MPa、τ = 22 MPa；AC 面上 σ = 25 MPa、τ = 26 MPa。两面上的切应力都使单元体顺时针转，取正。两点 $D_1(60, 22)$、$D_2(25, 26)$ 都在应力圆上。'],
      ['定圆心', '圆心 C 在 $D_1D_2$ 的垂直平分线与 σ 轴的交点，到两点距离相等：$$(60-σ_C)^2+22^2=(25-σ_C)^2+26^2$$$σ_C$ = 39.8 MPa，半径 $R=#sqrt{(60-39.8)^2+22^2}$ = 29.9 MPa。'],
      ['主应力', '$$σ_{A1}=σ_C+R=69.7≈70 #t{MPa}，σ_{A2}=σ_C-R=9.9≈10 #t{MPa}$$另一个主应力为零。排序：$σ_1$ = 70 MPa，$σ_2$ = 10 MPa，$σ_3$ = 0。'],
      ['主平面', '$$2α_0=arctan#frac{22}{60-39.8}=47.4°$$半径 $CD_1$ 顺时针转 47.4° 到 $CA_1$，所以 AB 面的外法线顺时针转 $α_0$ = 23.7°，即 σ1 所在主平面的外法线。'],
      ['夹角 θ', '$CD_2$ 与 σ 轴正向夹角 119.6°，$∠D_1CD_2=2β$ = 72.2°，两截面外法线的夹角 β = 36.1°。截面 AB 与 AC 的夹角 θ = 180° − β = 143.9° ≈ 144°。']
    ]
  }],
  write: [['解：由截面 AB、AC 上的应力定出 $D_1(60, 22)$、$D_2(25, 26)$。'], '$(60-σ_C)^2+22^2=(25-σ_C)^2+26^2，σ_C=39.8 #t{MPa}，R=29.9 #t{MPa}$', '$σ_1=σ_C+R≈70 #t{MPa}，σ_2=σ_C-R≈10 #t{MPa}，σ_3=0$', '$2α_0=47.4°（顺时针），α_0=23.7°$', '$2β=∠D_1CD_2=72.2°，β=36.1°，θ=180°-β≈144°$'],
  rd: ['应力圆上两点对应单元体上两个截面。', '圆心在 σ 轴上，到两点等距。', '', '圆上转向与单元体上转向相同，角度减半。', 'β 是两外法线的夹角，截面夹角为 180° − β。'],
  ans: '$σ_1$ ≈ 70 MPa，$σ_2$ ≈ 10 MPa，$σ_3$ = 0；AB 面外法线顺时针转 23.7° 为 σ1 所在主平面法线；θ ≈ 144°。',
  pit: ['θ 是两截面的夹角，不是外法线的夹角 β。']
});

/* ---------- 例 4-5-4 ---------- */
reg({
  id: 'e45-4', nav: '例4', short: '转轴上一点的强度条件', no: '例 4-5-4',
  tag: '任务五 · 例 4-5-4 · 图 4-5-14', title: '转轴边缘一点：用第三、第四强度理论建立强度条件',
  orig: '转轴边缘上某点处的应力状态如图 4-5-14 所示，试用第三和第四强度理论建立相应的强度条件。',
  given: '$σ_x=σ$，$σ_y$ = 0，$τ_x=τ$', ask: '第三、第四强度理论的强度条件',
  kp: ['t45-4', 't45-12', 't45-13'],
  sum: ['σ、τ 单元体的强度条件', '$σ_{xd3}=#sqrt{σ^2+4τ^2}≤[σ]$，$σ_{xd4}=#sqrt{σ^2+3τ^2}≤[σ]$'],
  variants: [{
    phn: ['读图', '主应力', '强度条件'], ph: [0, 1, 2, 2],
    kst: { 1: ['t45-4'], 2: ['t45-12'], 3: ['t45-13'] },
    params: { s: { label: '正应力 σ', min: 20, max: 120, step: 5, val: 80, fmt: v => v + ' MPa' }, t: { label: '切应力 τ', min: 10, max: 60, step: 5, val: 40, fmt: v => v + ' MPa' } },
    readout: P => { const q = prin({ x: P.s, y: 0, t: P.t }); return `$σ_1$ = ${fm(q.s1)} MPa，$σ_3$ = ${fm(q.s2)} MPa；$σ_{xd3}$ = ${fm(Math.hypot(P.s, 2 * P.t))} MPa，$σ_{xd4}$ = ${fm(Math.sqrt(P.s * P.s + 3 * P.t * P.t))} MPa`; },
    svg: P => elem(130, 180, 48, 0, { x: P.s, y: 0, t: P.t }, { L: 30, lab: { x: 'σ', t: 'τ' } }) + mohrFig({ x: P.s, y: 0, t: P.t }, { cx: 450, cy: 180, ab: ['σ_1', 'σ_3'], at: { s: 1 } }),
    steps: [
      ['读图', '转轴边缘点：x 面上有弯曲正应力 σ 和扭转切应力 τ，右面切应力向下，$τ_x=τ$；y 面上 $σ_y$ = 0，$τ_y=-τ$。'],
      ['主应力', '$$σ_1=#frac{σ}{2}+#sqrt{(#frac{σ}{2})^2+τ^2}，σ_2=0，σ_3=#frac{σ}{2}-#sqrt{(#frac{σ}{2})^2+τ^2}$$'],
      ['第三强度理论', '$$σ_{xd3}=σ_1-σ_3=#sqrt{σ^2+4τ^2}≤[σ]$$'],
      ['第四强度理论', '$$σ_{xd4}=#sqrt{#frac{1}{2}[(σ_1-σ_2)^2+(σ_2-σ_3)^2+(σ_3-σ_1)^2]}=#sqrt{σ^2+3τ^2}≤[σ]$$']
    ]
  }],
  write: ['$σ_1=#frac{σ}{2}+#sqrt{(#frac{σ}{2})^2+τ^2}，σ_2=0，σ_3=#frac{σ}{2}-#sqrt{(#frac{σ}{2})^2+τ^2}$', '$σ_{xd3}=σ_1-σ_3=#sqrt{σ^2+4τ^2}≤[σ]$', '$σ_{xd4}=#sqrt{σ^2+3τ^2}≤[σ]$'],
  rd: ['σ3 为负值，σ1 − σ3 等于两倍根号项。', '', '把三个主应力代入后化简得到。'],
  ans: '$σ_{xd3}=#sqrt{σ^2+4τ^2}≤[σ]$；$σ_{xd4}=#sqrt{σ^2+3τ^2}≤[σ]$',
  pit: ['这两个式子只适用于一个方向有 σ、同时有 τ 的单元体。']
});

/* ---------- 思考与练习 1～9 ---------- */
const thk = (n, short, title, kpl, q, a, w, sm) => reg({
  id: 'h45-' + n, nav: String(n), short, think: 1, tag: `P328 · 第 ${n} 题 · 思考题`, title, orig: title, given: '', ask: '回答', kp: kpl,
  sum: [short, sm], variants: [{ qz: { 0: q }, kst: { 0: kpl.slice(0, 2) }, steps: [['解答', a]] }], write: [[w]], ans: sm, pit: []
});
thk(1, '点的应力状态', '何谓点的应力状态？为什么要研究它？', ['t45-1'],
  ['研究一点的应力状态，主要为了确定什么？', ['该点哪个截面上正应力、切应力最大及其数值', '横截面上的应力分布规律'], 0, '强度破坏不总在横截面上发生，要找出最大正应力、最大切应力所在截面。'],
  '受力构件内某点处各个不同方位截面上的应力情况，称为该点的应力状态。<br>杆件的破坏不总在横截面上发生，如铸铁压缩、扭转沿约 45° 斜截面破坏。研究危险点的应力状态，是为了确定该点在哪个截面上有最大正应力、最大切应力及其数值，为复杂受力杆件的强度计算提供依据。',
  '答：受力构件内某点处各不同方位截面上的应力情况称为该点的应力状态。研究它是为了确定危险点的最大正应力、最大切应力及其所在截面，为复杂应力状态下的强度计算提供依据。', '各方位截面上的应力情况；为找出最大应力及其截面');
thk(3, '解析法与符号规定', '如何用解析法确定任一斜截面的应力？应力和方位角的正负号是怎样规定的？', ['t45-3'],
  ['τx 的正负号怎样规定？', ['使单元体顺时针转为正', '向上为正'], 0, '切应力以截面外法线顺时针转 90° 的方向为正，即对单元体内一点的矩为顺时针时为正。'],
  '由斜截面一侧的平衡得 $$σ_α=#frac{σ_x+σ_y}{2}+#frac{σ_x-σ_y}{2}cos2α-τ_xsin2α$$$$τ_α=#frac{σ_x-σ_y}{2}sin2α+τ_xcos2α$$拉应力为正；切应力以外法线顺时针转 90° 的方向为正；α 由 x 轴逆时针转到外法线为正。代数值代入。',
  '答：把 σx、σy、τx、α 的代数值代入 $σ_α$、$τ_α$ 公式。正应力拉正压负；切应力使单元体顺时针转为正；α 由 x 轴逆时针转到截面外法线为正。', '代入 σα、τα 公式；拉正压负，τ 顺时针为正，α 逆时针为正');
thk(4, '应力圆的画法与应用', '如何绘制应力圆？如何利用应力圆确定任一斜截面的应力？', ['t45-6'],
  ['单元体上截面转过 α，应力圆上对应点转过多少？', ['α，转向相反', '2α，转向相同'], 1, '点面对应、转向相同、夹角两倍。'],
  '选定比例尺，在 Oστ 坐标系中定出 $D(σ_x, τ_x)$、$E(σ_y, τ_y)$，连 DE 交 σ 轴于圆心 C，以 CD 为半径作圆。<br>求 α 截面的应力：把半径 CD 按 α 的转向转 2α 到 CH，H 点的横、纵坐标即 $σ_α$、$τ_α$。',
  '答：由 D(σx, τx)、E(σy, τy) 两点连线与 σ 轴交点为圆心、CD 为半径作圆。将 CD 沿 α 的转向转 2α 得 H 点，其坐标即为 σα、τα。', '由 D、E 定圆；CD 同向转 2α 得 H(σα, τα)');
thk(5, '主应力和主平面', '什么是主应力和主平面？如何确定主应力的大小和方位？通过受力构件内某一点有几个主平面？', ['t45-2', 't45-4'],
  ['通过一点一般有几个主平面？', ['两个', '三个相互垂直的'], 1, '二向应力状态中，无应力的面也是主平面，与另外两个主平面相互垂直。'],
  '切应力为零的平面称为主平面，主平面上的正应力称为主应力。<br>大小由 $σ′、σ″=#frac{σ_x+σ_y}{2}±#sqrt{(#frac{σ_x-σ_y}{2})^2+τ_x^2}$ 求得，方位由 $tan2α_0=-#frac{2τ_x}{σ_x-σ_y}$ 确定，也可由应力圆与 σ 轴的交点求得。<br>通过一点一般有三个相互垂直的主平面。',
  '答：切应力为零的面为主平面，其上正应力为主应力。由 σ′、σ″ 公式求大小，由 tan2α0 = −2τx/(σx − σy) 定方位，或用应力圆求。通过一点一般有三个相互垂直的主平面。', '切应力为零的面及其正应力；一般有三个相互垂直的主平面');
thk(6, '主应力与正应力', '主应力和正应力有何区别和联系？', ['t45-2', 't45-4'],
  ['主应力是哪个截面上的正应力？', ['横截面', '切应力为零的主平面'], 1, '主应力是主平面上的正应力。'],
  '联系：主应力也是正应力，是主平面上的正应力。<br>区别：一般截面上既有正应力又有切应力；主平面上只有正应力，切应力为零。主应力是通过该点各截面上正应力的极值，σ1 最大、σ3 最小。',
  '答：主应力是切应力为零的主平面上的正应力，是过该点各截面正应力的极值；一般截面上的正应力同时伴有切应力。', '主应力是主平面上的正应力，是正应力的极值');
thk(7, '三向应力状态的极值', '在三向应力状态中，最大正应力和最大切应力各为何值？', ['t45-7'],
  ['三向应力状态下的最大切应力是多少？', ['$#frac{σ_1-σ_3}{2}$', '$#frac{σ_1-σ_2}{2}$'], 0, '最大的应力圆由 σ1、σ3 确定，其半径即 τmax。'],
  '$$σ_{max}=σ_1，σ_{min}=σ_3，τ_{max}=#frac{σ_1-σ_3}{2}$$$τ_{max}$ 位于与 σ1、σ3 均成 45°、与 σ2 平行的截面上。',
  '答：$σ_{max}=σ_1$，$τ_{max}=#frac{σ_1-σ_3}{2}$，τmax 作用在与 σ1、σ3 均成 45° 的截面上。', '$σ_{max}=σ_1$，$τ_{max}=(σ_1-σ_3)/2$');
thk(8, '广义胡克定律', '何谓广义胡克定律？该定律是怎样建立的？应用条件是什么？', ['t45-8'],
  ['广义胡克定律的应用条件是什么？', ['各向同性材料、线弹性、小变形', '任何材料、任何变形'], 0, '叠加单向胡克定律的结果，要求线弹性和小变形。'],
  '复杂应力状态下主应变与主应力的关系：$$ε_1=#frac{1}{E}[σ_1-μ(σ_2+σ_3)]$$ε2、ε3 依次轮换下标。<br>建立：把三向应力状态看成三个单向应力状态，用单向胡克定律和泊松比求各方向线应变，再叠加。<br>条件：各向同性材料，线弹性范围，小变形。',
  '答：$ε_1=#frac{1}{E}[σ_1-μ(σ_2+σ_3)]$ 等三式。由三个单向应力状态的线应变叠加得到。适用于各向同性材料、线弹性范围、小变形。', '主应变与主应力的关系；叠加法建立；各向同性、线弹性、小变形');
thk(9, '强度理论概述', '为什么要提出强度理论？在常温静载下，金属材料破坏有几种主要形式？工程中常用的强度理论有几个？指出它们的应用范围。', ['t45-9', 't45-10', 't45-12'],
  ['塑性材料一般选用哪类强度理论？', ['第一、第二强度理论', '第三、第四强度理论'], 1, '塑性材料通常发生塑性屈服，对应第三、第四强度理论。'],
  '复杂应力状态下三个主应力的比例组合有无穷多，无法逐一试验，只能从破坏原因出发建立强度条件。<br>常温静载下破坏有脆性断裂和塑性屈服两种形式。常用强度理论四个：第一（最大拉应力）、第二（最大伸长线应变）用于脆性断裂；第三（最大切应力）、第四（畸变能密度）用于塑性屈服。三向拉伸相近时用第一，三向压缩相近时用第三或第四。',
  '答：复杂应力状态的主应力组合无穷多，无法全靠试验。破坏形式有脆性断裂和塑性屈服两种。常用四个强度理论：脆性材料用第一、第二，塑性材料用第三、第四；三向拉伸用第一，三向压缩用第三或第四。', '两种破坏形式；四个强度理论，脆性用一、二，塑性用三、四');

/* ---------- 第 2 题 ---------- */
reg({
  id: 'h45-2', nav: '2', short: '判断应力状态类型', think: 1, tag: 'P328 · 第 2 题 · 图 4-5-16',
  title: '何谓单向、二向、三向应力状态？图示单元体为何种应力状态？',
  orig: '何谓单向应力状态、二向应力状态、三向应力状态？图 4-5-16 所示单元体为何种应力状态？',
  given: '左图：σx = σy = −100 MPa，τx = 100 MPa；右图：纯剪切，切应力 50 MPa', ask: '判断应力状态类型', kp: ['t45-2', 't45-4'],
  sum: ['图示单元体的应力状态', '左图单向应力状态（σ3 = −200 MPa）；右图二向应力状态'],
  variants: [
    { label: '左图', kst: { 0: ['t45-2'], 1: ['t45-4'] },
      qz: { 0: ['左图单元体是何种应力状态？', ['单向', '二向', '三向'], 0, '求出主应力为 0 和 −200 MPa，只有一个不为零。'] },
      svg: () => elem(140, 170, 52, 0, { x: -100, y: -100, t: 100 }, { L: 30 }) + D.g(D.ln(420, 170, 500, 170, 'dsh') + elem(420, 170, 52, -45, { x: 0, y: -200, t: 0 }, { c: 'r', L: 30 }) + D.arc(420, 170, 22, 0, -45, '45°', { lo: 16, c: 'r' }), { s: 1 }),
      steps: [['读图', '一个主应力不为零为单向应力状态，两个为二向，三个为三向。左图 σx = σy = −100 MPa，右面切应力向下，$τ_x$ = 100 MPa。'],
        ['求主应力', '$$σ′、σ″=-100±#sqrt{0+100^2}=0、-200 #t{MPa}$$连同前后面的零主应力，三个主应力为 0、0、−200 MPa，只有一个不为零：单向（压缩）应力状态。']],
      write: [['答：一个主应力不为零为单向，两个为二向，三个为三向应力状态。左图主应力 $σ_1=σ_2$ = 0，$σ_3$ = −200 MPa，为单向应力状态。']], ans: '单向应力状态（$σ_3$ = −200 MPa）' },
    { label: '右图', kst: { 0: ['t45-2'] },
      qz: { 0: ['右图单元体是何种应力状态？', ['单向', '二向', '三向'], 1, '纯剪切的主应力为 ±50 MPa，两个不为零。'] },
      svg: () => elem(140, 170, 52, 0, { x: 0, y: 0, t: -50 }, { L: 30 }) + D.g(D.ln(420, 170, 500, 170, 'dsh') + elem(420, 170, 52, 45, { x: 50, y: -50, t: 0 }, { c: 'r', L: 30 }) + D.arc(420, 170, 22, 0, 45, '45°', { lo: 16, c: 'r' }), { s: 1 }),
      steps: [['读图', '右图各面只有切应力 50 MPa，右面切应力向上，$τ_x$ = −50 MPa，为纯剪切。'],
        ['求主应力', '$$σ′、σ″=0±#sqrt{0+(-50)^2}=±50 #t{MPa}$$$σ_1$ = 50 MPa，$σ_2$ = 0，$σ_3$ = −50 MPa，两个不为零：二向应力状态。']],
      write: [['答：右图为纯剪切，主应力 $σ_1$ = 50 MPa，$σ_2$ = 0，$σ_3$ = −50 MPa，为二向应力状态。']], ans: '二向应力状态（$σ_1$ = 50 MPa，$σ_3$ = −50 MPa）' }
  ],
  pit: ['按主应力个数判断，不能按单元体上画了几个方向的应力判断。']
});

/* ---------- 第 10 题 ---------- */
reg({
  id: 'h45-10', nav: '10', short: '指定截面上的应力', tag: 'P328 · 第 10 题 · 图 4-5-17',
  title: '用解析法和图解法计算指定截面上的正应力和切应力',
  orig: '单元体各面的应力如图 4-5-17 所示（应力单位为 MPa）。试用解析法和图解法计算指定截面上的正应力和切应力。',
  given: '应力单位 MPa，见图', ask: '$σ_α$、$τ_α$', kp: ['t45-3', 't45-6'],
  sum: ['指定截面上的应力', 'a）−27.3、−27.3 MPa；b）40、10 MPa；c）34.8、11.7 MPa'],
  variants: [
    secVar({ x: -40, y: 0, t: 20 }, 60, { label: 'a', read: 'σx = −40 MPa（压），σy = 0。右面切应力向下，使单元体顺时针转，$τ_x$ = 20 MPa。截面外法线 n 由 x 轴逆时针转 60°，α = 60°。',
      qz: { 0: ['$τ_x$ 取什么值？', ['20 MPa', '−20 MPa'], 0, '右面（x 面）切应力向下，使单元体顺时针转，取正。'] } }),
    secVar({ x: 30, y: 10, t: -20 }, 45, { label: 'b', read: 'σx = 30 MPa，σy = 10 MPa。右面切应力向上，使单元体逆时针转，$τ_x$ = −20 MPa。截面与左边成 45°，保留左下部分，外法线由 x 轴逆时针转 45°，α = 45°。' }),
    secVar({ x: -20, y: 30, t: 20 }, -60, { label: 'c', read: 'σx = −20 MPa（压），σy = 30 MPa。右面切应力向下，$τ_x$ = 20 MPa。截面与上边成 30°，保留上方部分，外法线由 x 轴顺时针转 60°，α = −60°。' })
  ],
  pit: ['α 按外法线 n 量取，不是按截面线量取。', '图解法与解析法应得到相同结果。']
});

/* ---------- 第 11 题 ---------- */
reg({
  id: 'h45-11', nav: '11', short: '主应力与主单元体', tag: 'P328 · 第 11 题 · 图 4-5-18',
  title: '求主应力的大小和主平面的位置，绘出主单元体，求最大切应力',
  orig: '已知应力状态如图 4-5-18 所示（应力单位为 MPa）。试求：（1）主应力的大小和主平面的位置；（2）在图中绘出主单元体；（3）最大切应力。',
  given: '应力单位 MPa，见图', ask: '主应力、主平面、主单元体、最大切应力', kp: ['t45-4', 't45-5', 't45-7'],
  sum: ['主应力和最大切应力', 'a）57、0、−7 MPa，τmax = 32 MPa；b）44.1、15.9、0 MPa，面内 τmax = 14.1 MPa；c）37、0、−27 MPa，τmax = 32 MPa'],
  variants: [
    prVar({ x: 50, y: 0, t: 20 }, { label: 'a', read: 'σx = 50 MPa，σy = 0。右面切应力向下，使单元体顺时针转，$τ_x$ = 20 MPa。',
      qz: { 2: ['α = −19.33° 的主平面上是哪个主应力？', ['σ′ = 57 MPa', 'σ″ = −7 MPa'], 0, '代入 $σ_α$ 公式得 57 MPa。'] } }),
    prVar({ x: 20, y: 40, t: -10 }, { label: 'b', read: 'σx = 20 MPa，σy = 40 MPa。右面切应力向上，使单元体逆时针转，$τ_x$ = −10 MPa。',
      tau: '单元体平面内的极值切应力$$τ_{max}=#frac{σ′-σ″}{2}=#frac{44.1-15.9}{2}=14.1 #t{MPa}$$考虑前后面的 $σ_3$ = 0，一点处的最大切应力为 $#frac{σ_1-σ_3}{2}$ = 22.1 MPa。',
      tauW: '$τ_{max}=#frac{σ′-σ″}{2}=14.1 #t{MPa}（面内），#frac{σ_1-σ_3}{2}=22.1 #t{MPa}（一点处）$',
      ans: '$σ_1$ = 44.1 MPa，$σ_2$ = 15.9 MPa，$σ_3$ = 0；$α_0$ = −22.5° 及 67.5°（σ1 在 67.5° 面上）；面内 $τ_{max}$ = 14.1 MPa，一点处 $τ_{max}$ = 22.1 MPa' }),
    prVar({ x: -20, y: 30, t: 20 }, { label: 'c', read: 'σx = −20 MPa（压），σy = 30 MPa。右面切应力向下，$τ_x$ = 20 MPa。' })
  ],
  pit: ['σ″ 为负时它是 σ3，零主应力排在中间。', 'b 中两个主应力都为正，零主应力是 σ3。']
});

/* ---------- 第 12 题 ---------- */
const cubeFig = arrows => { const pr = c3([150, 260], 120); return cube(pr) + arrows(pr); };
reg({
  id: 'h45-12', nav: '12', short: '空间单元体主应力', tag: 'P328 · 第 12 题 · 图 4-5-19',
  title: '求各单元体的主应力和最大切应力',
  orig: '试求图 4-5-19 所示各单元体的主应力和最大切应力（应力单位为 MPa）。',
  given: '应力单位 MPa，见图', ask: '主应力、最大切应力', kp: ['t45-2', 't45-4', 't45-7'],
  sum: ['空间单元体主应力', 'a）σ1 = σ2 = 50，σ3 = −50，τmax = 50 MPa；b）50、4.7、−84.7 MPa，τmax = 67.4 MPa'],
  variants: [{
    label: 'a', phn: ['读图', '主应力', '最大切应力'], ph: [0, 1, 1, 2], kst: { 0: ['t45-2'], 1: ['t45-4'], 3: ['t45-7'] },
    qz: { 0: ['哪个面是主平面？', ['x 面（左右面）', '前后面'], 0, 'x 面上只有正应力，没有切应力。'] },
    svg: () => cubeFig(pr => a3(pr, [1, .5, .5], [1.5, .5, .5]) + a3(pr, [0, .5, .5], [-.5, .5, .5]) + vt(...pr(1.5, .5, .5).map((v, i) => v + (i ? -8 : 4)), '50', { a: 'start' }) + a3(pr, [.5, .15, 1], [.5, .85, 1]) + vt(...pr(.5, .5, 1).map((v, i) => v + (i ? 4 : 10)), '50', { a: 'start' }) + a3(pr, [.5, 1, .9], [.5, 1, .2]) + vt(...pr(.5, 1, .2).map((v, i) => v + (i ? -6 : 8)), '50', { a: 'start' })) + D.g(vt(460, 140, 'σ₁ = σ₂ = 50 MPa', { c: 'r', b: 1 }) + vt(460, 170, 'σ₃ = −50 MPa', { c: 'r', b: 1 }) + vt(460, 200, 'τmax = 50 MPa', { c: 'r', b: 1, s: 3 }), { s: 2 }),
    steps: [['读图', 'x 面上只有拉应力 50 MPa，没有切应力，是主平面，50 MPa 是一个主应力。前后面和上下面上正应力为零，有切应力 50 MPa。'],
      ['另两个主应力', '在与 x 面垂直的平面内为纯剪切：$$σ′、σ″=0±#sqrt{0+50^2}=±50 #t{MPa}$$'],
      ['排序', '三个主应力为 50、50、−50 MPa：$σ_1=σ_2$ = 50 MPa，$σ_3$ = −50 MPa。'],
      ['最大切应力', '$$τ_{max}=#frac{σ_1-σ_3}{2}=#frac{50-(-50)}{2}=50 #t{MPa}$$']],
    write: [['解：x 面无切应力，为主平面，主应力 50 MPa。另一平面内为纯剪切，主应力 ±50 MPa。'], '$σ_1=σ_2=50 #t{MPa}，σ_3=-50 #t{MPa}$', '$τ_{max}=#frac{σ_1-σ_3}{2}=50 #t{MPa}$'],
    ans: '$σ_1=σ_2$ = 50 MPa，$σ_3$ = −50 MPa，$τ_{max}$ = 50 MPa'
  }, {
    label: 'b', phn: ['读图', '主应力', '最大切应力'], ph: [0, 1, 1, 2], kst: { 0: ['t45-2'], 1: ['t45-4'], 3: ['t45-7'] },
    qz: { 0: ['哪个面是主平面？', ['前后面（z 面）', '左右面（x 面）'], 0, '前后面上只有拉应力 50 MPa，没有切应力。'] },
    svg: () => cubeFig(pr => a3(pr, [1.5, .5, .5], [1, .5, .5]) + a3(pr, [-.5, .5, .5], [0, .5, .5]) + vt(...pr(1.5, .5, .5).map((v, i) => v + (i ? -8 : 4)), '80', { a: 'start' }) + a3(pr, [1, .15, .5], [1, .85, .5]) + a3(pr, [.15, 1, .6], [.85, 1, .6]) + vt(...pr(.5, 1, .6).map((v, i) => v + (i ? -10 : 0)), '20') + a3(pr, [.5, .5, 1], [.5, .5, 1.7]) + vt(...pr(.5, .5, 1.7).map((v, i) => v + (i ? 14 : -6)), '50', { a: 'end' }) + a3(pr, [.8, .8, 0], [1.2, 1.2, -.4])) + D.g(vt(470, 140, 'σ₁ = 50 MPa', { c: 'r', b: 1 }) + vt(470, 170, 'σ₂ = 4.7 MPa', { c: 'r', b: 1 }) + vt(470, 200, 'σ₃ = −84.7 MPa', { c: 'r', b: 1 }) + vt(470, 230, 'τmax = 67.4 MPa', { c: 'r', b: 1, s: 3 }), { s: 2 }),
    steps: [['读图', '前后面上只有拉应力 50 MPa，是主平面。左右面上有压应力 80 MPa 和切应力 20 MPa，右面切应力向上，$τ_x$ = −20 MPa；上下面正应力为零。'],
      ['另两个主应力', '在 x-y 平面内 σx = −80 MPa，σy = 0：$$σ′、σ″=-40±#sqrt{(-40)^2+(-20)^2}=-40±44.7$$σ′ = 4.7 MPa，σ″ = −84.7 MPa。'],
      ['排序', '$σ_1$ = 50 MPa，$σ_2$ = 4.7 MPa，$σ_3$ = −84.7 MPa。'],
      ['最大切应力', '$$τ_{max}=#frac{σ_1-σ_3}{2}=#frac{50-(-84.7)}{2}=67.4 #t{MPa}$$']],
    write: [['解：z 面无切应力，主应力 50 MPa。x-y 平面内 σx = −80 MPa，σy = 0，τx = −20 MPa。'], '$σ′、σ″=-40±#sqrt{40^2+20^2}=4.7 #t{MPa}、-84.7 #t{MPa}$', '$σ_1=50 #t{MPa}，σ_2=4.7 #t{MPa}，σ_3=-84.7 #t{MPa}$', '$τ_{max}=#frac{σ_1-σ_3}{2}=67.4 #t{MPa}$'],
    ans: '$σ_1$ = 50 MPa，$σ_2$ = 4.7 MPa，$σ_3$ = −84.7 MPa，$τ_{max}$ = 67.4 MPa'
  }],
  pit: ['先找没有切应力的面，它上面的正应力就是一个主应力。', 'τmax 用 σ1 和 σ3，不是面内的 σ′、σ″。']
});

/* ---------- 第 13 题 ---------- */
reg({
  id: 'h45-13', nav: '13', short: '已知两截面求 τ', tag: 'P328 · 第 13 题 · 图 4-5-20',
  title: '已知 A 点两个截面上的应力和夹角，求切应力 τ 和主应力',
  orig: '已知某点 A 处两个截面上的应力或截面间的夹角如图 4-5-20 所示，各应力分量的单位为 MPa，试求切应力 τ 和该点的主应力。',
  given: '左截面 σ = 30 MPa，τ = 30 MPa；右截面 σ = 50 MPa；两截面夹角 120°', ask: 'τ、主应力', kp: ['t45-3', 't45-4'],
  sum: ['切应力 τ 和主应力', 'τ = 18.5 MPa；σ1 = 56.3 MPa，σ2 = 0，σ3 = −4.3 MPa'],
  variants: [{
    phn: ['读图', '建坐标', '求未知量', '主应力'], ph: [0, 1, 2, 2, 3], kst: { 1: ['t45-3'], 4: ['t45-4'] },
    qz: { 1: ['右截面的外法线由 x′ 轴转过多少？', ['顺时针 60°', '顺时针 120°'], 0, '两截面夹角 120°，外法线夹角为 180° − 120° = 60°。'] },
    svg() {
      const A = [250, 120], B = pol(...A, 170, -30), C = pol(...A, 170, 210);
      let s = D.hatch(...A, ...B, 1) + D.hatch(...A, ...C, -1) + `<line x1="${f(C[0])}" y1="${f(C[1])}" x2="${A[0]}" y2="${A[1]}" class="frm"/><line x1="${A[0]}" y1="${A[1]}" x2="${f(B[0])}" y2="${f(B[1])}" class="frm"/>` + D.txt(A[0], A[1] - 14, 'A') + D.arc(...A, 24, 210, 330, '120°', { lo: 14 });
      const M1 = pol(...A, 100, 210), M2 = pol(...A, 100, -30), b1 = pol(...M1, 8, 120), b2 = pol(...M2, 8, 60);
      s += D.af(...M1, 46, 120, { g: 2 }) + vt(...pol(...M1, 62, 116), '30') + D.arrow(...pol(...b1, 24, 210), ...pol(...b1, 24, 30), { h: 10, w: 4.5 }) + vt(...pol(...b1, 40, 214), '30');
      s += D.af(...M2, 46, 60, { g: 2 }) + vt(...pol(...M2, 62, 64), '50') + D.arrow(...pol(...b2, 24, -30), ...pol(...b2, 24, 150), { c: 'u', h: 10, w: 4.5, u: 3 }) + D.arrow(...pol(...b2, 24, -30), ...pol(...b2, 24, 150), { c: 'r', h: 10, w: 4.5, s: 3 }) + tl(...pol(...b2, 40, -26), 'τ', { c: 'u', u: 3 }) + vt(...pol(...b2, 44, -26), '18.5', { c: 'r', b: 1, s: 3 });
      s += D.g(D.af(...M1, 120, 120, { c: 'ax', g: 60, h: 9, w: 4, dash: 1 }) + tl(...pol(...M1, 196, 120), 'x′', { c: 'ax' }), { s: 1 });
      s += D.g(vt(470, 230, 'σ₁ = 56.3 MPa', { c: 'r', b: 1 }) + vt(470, 258, 'σ₃ = −4.3 MPa', { c: 'r', b: 1 }), { s: 4 });
      return s;
    },
    steps: [
      ['读图', '两截面夹角 120°，外法线夹角 60°。左截面 σ = 30 MPa，τ = 30 MPa（使单元体顺时针转，为正）；右截面 σ = 50 MPa，τ 待求。'],
      ['建坐标', '取左截面外法线为 x′ 轴：$σ_{x′}$ = 30 MPa，$τ_{x′}$ = 30 MPa，$σ_{y′}$ 未知。右截面外法线由 x′ 轴顺时针转 60°，α = −60°。'],
      ['由右截面 σ 求 $σ_{y′}$', '$$#frac{30+σ_{y′}}{2}+#frac{30-σ_{y′}}{2}cos(-120°)-30sin(-120°)=50$$解得 $σ_{y′}$ = 22.0 MPa。'],
      ['求 τ', '$$τ_α=#frac{30-22.0}{2}sin(-120°)+30cos(-120°)=-18.5 #t{MPa}$$负号表示该切应力使单元体逆时针转，即图示方向，τ = 18.5 MPa。'],
      ['主应力', '$$σ′、σ″=#frac{30+22.0}{2}±#sqrt{(#frac{30-22.0}{2})^2+30^2}=26.0±30.3$$$σ_1$ = 56.3 MPa，$σ_2$ = 0，$σ_3$ = −4.3 MPa。']
    ]
  }],
  write: [['解：取左截面外法线为 x′ 轴，$σ_{x′}$ = 30 MPa，$τ_{x′}$ = 30 MPa；右截面 α = −60°。'], '$#frac{30+σ_{y′}}{2}+#frac{30-σ_{y′}}{2}cos(-120°)-30sin(-120°)=50，σ_{y′}=22.0 #t{MPa}$', '$τ=#frac{30-22.0}{2}sin(-120°)+30cos(-120°)=-18.5 #t{MPa}$', '$σ′、σ″=26.0±30.3，σ_1=56.3 #t{MPa}，σ_2=0，σ_3=-4.3 #t{MPa}$'],
  rd: ['把已知应力最全的截面取作 x′ 面，就能用斜截面公式。', '一个方程解一个未知量 $σ_{y′}$。', 'τ 为负，实际方向与正向相反。', ''],
  ans: 'τ = 18.5 MPa（方向如图）；$σ_1$ = 56.3 MPa，$σ_2$ = 0，$σ_3$ = −4.3 MPa',
  pit: ['外法线夹角是 60°，不是 120°。']
});

/* ---------- 第 14 题 ---------- */
reg({
  id: 'h45-14', nav: '14', short: '写出相当应力', tag: 'P329 · 第 14 题 · 图 4-5-21',
  title: '写出第一、三、四强度理论的相当应力',
  orig: '已知点的应力状态如图 4-5-21 所示（应力单位为 MPa），试写出第一、三、四强度理论的相当应力。',
  given: '应力单位 MPa，见图', ask: '$σ_{xd1}$、$σ_{xd3}$、$σ_{xd4}$', kp: ['t45-4', 't45-10', 't45-12', 't45-13'],
  sum: ['相当应力', 'a）25、50、43.3 MPa；b）11.2、82.5、77.5 MPa；c）37.0、64.0、55.7 MPa'],
  variants: [
    eqVar({ x: 0, y: 0, t: 25 }, { label: 'a', read: '纯剪切：σx = σy = 0，右面切应力向下，$τ_x$ = 25 MPa。' }),
    eqVar({ x: -40, y: -20, t: -40 }, { label: 'b', read: 'σx = −40 MPa、σy = −20 MPa（均为压），右面切应力向上，$τ_x$ = −40 MPa。' }),
    eqVar({ x: -20, y: 30, t: 20 }, { label: 'c', read: 'σx = −20 MPa（压），σy = 30 MPa，右面切应力向下，$τ_x$ = 20 MPa。' })
  ],
  pit: ['σ3 是负值，σ1 − σ3 是两数之和。']
});

/* ---------- 第 15～17 题 ---------- */
reg({
  id: 'h45-15', nav: '15', short: '钢制零件强度校核', tag: 'P329 · 第 15 题',
  title: '钢制零件按主应力进行强度校核', orig: '试对钢制零件进行强度校核，已知 [σ] = 120 MPa，危险点的主应力为（1）σ1 = 140 MPa，σ2 = 100 MPa，σ3 = 40 MPa；（2）σ1 = 60 MPa，σ2 = 0，σ3 = −50 MPa。',
  given: '[σ] = 120 MPa', ask: '强度校核', kp: ['t45-9', 't45-12', 't45-13'],
  sum: ['钢制零件校核', '（1）σxd3 = 100，σxd4 = 87.2 MPa；（2）σxd3 = 110，σxd4 = 95.4 MPa；均安全'],
  variants: [
    ckVar([140, 100, 40], 120, [3, 4], { label: '（1）', read: '钢制零件，[σ] = 120 MPa；σ1 = 140 MPa，σ2 = 100 MPa，σ3 = 40 MPa。', why: '钢是塑性材料，按第三、第四强度理论校核。σ1 虽然超过 [σ]，屈服取决于主应力之差。', wr: '钢为塑性材料，用第三、第四强度理论。', kst: { 1: ['t45-9'], 2: ['t45-12', 't45-13'] } }),
    ckVar([60, 0, -50], 120, [3, 4], { label: '（2）', read: '钢制零件，[σ] = 120 MPa；σ1 = 60 MPa，σ2 = 0，σ3 = −50 MPa。', why: '钢是塑性材料，按第三、第四强度理论校核。', wr: '钢为塑性材料，用第三、第四强度理论。', kst: { 1: ['t45-9'], 2: ['t45-12', 't45-13'] } })
  ],
  pit: ['塑性材料不要用 σ1 直接与 [σ] 比较。']
});
reg({
  id: 'h45-16', nav: '16', short: '铸铁零件强度校核', tag: 'P329 · 第 16 题',
  title: '铸铁零件按主应力进行强度校核', orig: '试对铸铁零件进行强度校核，已知 [σ] = 30 MPa，μ = 0.3，危险点的主应力为（1）σ1 = 29 MPa，σ2 = 20 MPa，σ3 = −20 MPa；（2）σ1 = 30 MPa，σ2 = 20 MPa，σ3 = 15 MPa。',
  given: '[σ] = 30 MPa，μ = 0.3', ask: '强度校核', kp: ['t45-9', 't45-10', 't45-11'],
  sum: ['铸铁零件校核', '（1）σxd1 = σxd2 = 29 MPa；（2）σxd1 = 30 MPa，σxd2 = 19.5 MPa；均安全'],
  variants: [
    ckVar([29, 20, -20], 30, [1, 2], { label: '（1）', read: '铸铁零件，[σ] = 30 MPa，μ = 0.3；σ1 = 29 MPa，σ2 = 20 MPa，σ3 = −20 MPa。', why: '铸铁是脆性材料，按第一、第二强度理论校核。', wr: '铸铁为脆性材料，用第一、第二强度理论。', kst: { 1: ['t45-9'], 2: ['t45-10', 't45-11'] } }),
    ckVar([30, 20, 15], 30, [1, 2], { label: '（2）', read: '铸铁零件，[σ] = 30 MPa，μ = 0.3；σ1 = 30 MPa，σ2 = 20 MPa，σ3 = 15 MPa。', why: '铸铁是脆性材料，按第一、第二强度理论校核。', wr: '铸铁为脆性材料，用第一、第二强度理论。', kst: { 1: ['t45-9'], 2: ['t45-10', 't45-11'] } })
  ],
  pit: ['第二强度理论代入 σ2、σ3 时要带符号。']
});
reg({
  id: 'h45-17', nav: '17', short: '钢轨接触点校核', tag: 'P329 · 第 17 题 · 图 4-5-22',
  title: '钢轨与车轮接触点三向受压，校核强度', orig: '如图 4-5-22 所示，已知钢轨与车轮某接触点处的主应力为 −800 MPa、−900 MPa、−1100 MPa。若材料的许用应力 [σ] = 300 MPa，试校核该接触点的强度。',
  given: '主应力 −800、−900、−1100 MPa，[σ] = 300 MPa', ask: '强度校核', kp: ['t45-9', 't45-12', 't45-13'],
  sum: ['钢轨接触点校核', 'σxd3 = 300 MPa = [σ]，σxd4 = 264.6 MPa < [σ]，安全'],
  variants: [ckVar([-800, -900, -1100], 300, [3, 4], {
    read: '主应力按代数值排列：σ1 = −800 MPa，σ2 = −900 MPa，σ3 = −1100 MPa；[σ] = 300 MPa。', why: '三个主应力都是压应力且数值相近，为三向压缩，材料发生塑性屈服，用第三、第四强度理论。',
    wr: 'σ1 = −800 MPa，σ2 = −900 MPa，σ3 = −1100 MPa，三向压缩，用第三、第四强度理论。', kst: { 0: ['t45-2'], 1: ['t45-9'], 2: ['t45-12', 't45-13'] }, gx: 360, gy: 110,
    fig: () => { const pr = c3([60, 240], 110); return cube(pr) + a3(pr, [1.5, .5, .5], [1, .5, .5]) + a3(pr, [-.5, .5, .5], [0, .5, .5]) + a3(pr, [.5, 1.5, .5], [.5, 1, .5]) + a3(pr, [.5, .5, 1.6], [.5, .5, 1]) + tl(...pr(1.5, .5, .5).map((v, i) => v + (i ? -8 : 0)), 'σ_1') + tl(...pr(.5, 1.5, .5).map((v, i) => v + (i ? 0 : 14)), 'σ_3', { a: 'start' }) + tl(...pr(.5, .5, 1.6).map((v, i) => v + (i ? 18 : -4)), 'σ_2', { a: 'end' }); }
  })],
  pit: ['主应力按代数值排序，σ1 = −800 MPa 而不是 −1100 MPa。']
});

})();
