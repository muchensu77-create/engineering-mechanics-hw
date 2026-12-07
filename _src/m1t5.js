/* ================= 模块一 任务五 空间力系：知识点、例题、作业 ================= */
(() => {
taskDesc('t15', '各力作用线不在同一平面内。空间任意力系有六个独立平衡方程，可解六个未知量；重心是物体重力合力的作用点。');

/* ---------- 3D 工具：向量运算与 3D→2D 投影 ---------- */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => mul(a, 1 / (nrm(a) || 1));
const sd = d => Math.sin(d * RAD), cd = d => Math.cos(d * RAD);
const n2 = v => (Math.round(v * 100) / 100).toFixed(2);
const sg = v => (v < 0 ? '−' : '') + Math.abs(v);
// 斜二测投影：x 轴指向读者，画在左下 ang（默认 45°）方向，长度乘 k（默认 0.5）；y 轴向右，z 轴向上。rot 为模型绕 z 轴的转角
function cam(o = {}) {
  const s = o.s || 1, O = o.O || [0, 0], k = o.k || 0.5, kc = k * cd(o.ang || 45), ks = k * sd(o.ang || 45), c = cd(o.rot || 0), n = sd(o.rot || 0);
  const rz = p => [c * p[0] - n * p[1], n * p[0] + c * p[1], p[2]];
  const P = p => { const q = rz(p); return [O[0] + s * (q[1] - kc * q[0]), O[1] - s * (q[2] - ks * q[0])]; };
  P.dv = [c + n * kc, -n + c * kc, ks]; // 观察方向（模型坐标），判断哪些棱、端面被挡住
  return P;
}
const L3 = (P, a, b, cls = 'ln', o) => D.ln(...P(a), ...P(b), cls, o);
const T3 = (P, p, t, dx = 0, dy = 0, o) => { const q = P(p); return D.txt(q[0] + dx, q[1] + dy, t, 'pt', o); };
const N3 = (P, p, t, dx = 0, dy = 0, o = {}) => { const q = P(p); return D.note(q[0] + dx, q[1] + dy, t, o); };
const dot3 = (P, p, o) => { const q = P(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" class="kdot"${at(o)}/>`; };
const pin3 = (P, p, o = {}) => { const q = P(p); return D.pin(...q, o); };
// 力：从 p 出发沿 v；o.in 为真时箭头尖落在 p；o.ld 为标签相对箭头尖的偏移
function F3(P, p, v, o = {}) {
  let A = P(o.in ? sub(p, v) : p), B = P(o.in ? p : add(p, v));
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (L < 3) return '';
  const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, g = o.gap || 0;
  if (g) { if (o.in) B = [B[0] - ux * g, B[1] - uy * g]; else A = [A[0] + ux * g, A[1] + uy * g]; }
  const oo = Object.assign({}, o);
  if (o.l && o.ld) oo.lp = [B[0] + o.ld[0], B[1] + o.ld[1]];
  if (o.l && o.lm) oo.lp = [(A[0] + B[0]) / 2 + o.lm[0], (A[1] + B[1]) / 2 + o.lm[1]];
  if (o.l && o.lt) oo.lp = [A[0] + o.lt[0], A[1] + o.lt[1]];
  if (o.v && o.vd) oo.vp = [A[0] + o.vd[0], A[1] + o.vd[1]];
  if (o.l && !o.ld && !o.lm && !o.lt && !o.lp) oo.lp = o.in ? [A[0] - ux * 15, A[1] - uy * 15 + 6] : [B[0] + ux * 16, B[1] + uy * 16 + 6];
  if (o.v && o.vb) oo.vp = [oo.lp[0], oo.lp[1] + 18];
  return D.arrow(...A, ...B, oo);
}
// 矩矢、力偶矩矢：双箭头
function M3(P, p, v, o = {}) {
  const A = P(p), B = P(add(p, v)), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (L < 14) return '';
  const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, oo = Object.assign({}, o, { s: undefined, u: undefined, dk: undefined, dl: undefined });
  if (o.l && o.ld) oo.lp = [B[0] + o.ld[0], B[1] + o.ld[1]];
  if (o.l && !o.ld && !o.lp) oo.lp = [B[0] + ux * 18, B[1] + uy * 18 + 6];
  return D.g(D.arrow(...A, ...B, oo) + D.arrow(...A, B[0] - ux * 10, B[1] - uy * 10, { c: o.c }), { s: o.s, u: o.u, dk: o.dk, dl: o.dl });
}
// 坐标轴：L 为长度（数或三元数组），o.at 为原点，o.back 为负向延长
function ax3(P, L, o = {}) {
  const lb = o.lb || ['x', 'y', 'z'], c0 = o.at || [0, 0, 0], skip = o.skip || '';
  return [0, 1, 2].map(i => {
    if (skip.includes('xyz'[i])) return '';
    const e = [0, 0, 0], b = [0, 0, 0]; e[i] = Array.isArray(L) ? L[i] : L; b[i] = -(o.back || 0);
    const A = P(add(c0, b)), B = P(add(c0, e)), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l;
    return D.arrow(...A, ...B, { c: 'ax', h: 9, w: 4, l: lb[i], lp: [B[0] + ux * 13, B[1] + uy * 13 + 5] });
  }).join('');
}
// 两方向 u、v 之间的角度弧（模型单位半径 r）
function arc3(P, c, u, v, r, label, o = {}) {
  u = unit(u); v = unit(v);
  const ang = Math.acos(Math.max(-1, Math.min(1, dot(u, v))));
  if (ang < 0.05) return '';
  let w = sub(v, mul(u, dot(u, v)));
  if (nrm(w) < 1e-6) w = Math.abs(u[0]) < 0.9 ? crs(u, [1, 0, 0]) : crs(u, [0, 1, 0]);
  w = unit(w);
  const at2 = (t, rr) => P(add(c, add(mul(u, rr * Math.cos(t)), mul(w, rr * Math.sin(t)))));
  const pts = []; for (let i = 0; i <= 24; i++) pts.push(at2(ang * i / 24, r));
  let s = D.pl(pts, 'arc');
  if (label) { const q = at2(ang / 2, r * (o.lo || 1.45)); s += `<text x="${f(q[0])}" y="${f(q[1] + 5)}" class="arcT" text-anchor="middle">${lab(label)}</text>`; }
  return D.g(s, o);
}
// 圆：圆心 c，法线 n，半径 r，从 t0 到 t1 度
function ring(c, n, r, t0 = 0, t1 = 360, k = 48) {
  const N = unit(n), a = unit(Math.abs(N[2]) < 0.9 ? crs(N, [0, 0, 1]) : crs(N, [1, 0, 0])), b = crs(N, a), pts = [];
  for (let i = 0; i <= k; i++) { const t = (t0 + (t1 - t0) * i / k) * RAD; pts.push(add(c, add(mul(a, r * Math.cos(t)), mul(b, r * Math.sin(t))))); }
  return pts;
}
const path2 = (pts, cls, o, open) => `<path d="M${pts.map(q => f(q[0]) + ',' + f(q[1])).join(' L')}${open ? '' : ' Z'}" class="${cls}"${at(o)}/>`;
const poly3 = (P, pts, cls = 'body', o) => path2(pts.map(P), cls, o);
function hull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// 圆柱（轮、轴）：轴线 c1→c2，半径 r
function cyl(P, c1, c2, r, o = {}) {
  const n = sub(c2, c1), e1 = ring(c1, n, r).map(P), e2 = ring(c2, n, r).map(P), fr = dot(n, P.dv) > 0 ? e2 : e1;
  return D.g(path2(hull(e1.concat(e2)), 'body') + path2(fr, 'body'), o);
}
// 长方体：p0、p1 为对角顶点，背面三条棱画虚线
function box3(P, p0, p1, o = {}) {
  const V = [], E = [];
  for (let i = 0; i < 8; i++) V.push([i & 1 ? p1[0] : p0[0], i & 2 ? p1[1] : p0[1], i & 4 ? p1[2] : p0[2]]);
  let hid = 0; V.forEach((v, i) => { if (dot(v, P.dv) < dot(V[hid], P.dv)) hid = i; });
  for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) E.push([i, i | b]);
  return D.g(E.map(([i, j]) => L3(P, V[i], V[j], i === hid || j === hid ? 'dsh' : 'ln')).join(''), o);
}
// 力的投影长方体：除轴上三条棱外的 9 条棱（虚线）
const box9 = (P, v, at0 = [0, 0, 0], o) => {
  const [a, b, c] = v, Q = p => add(at0, p), X = [a, 0, 0], Y = [0, b, 0], Z = [0, 0, c], XY = [a, b, 0], XZ = [a, 0, c], YZ = [0, b, c];
  return [[X, XY], [Y, XY], [X, XZ], [Z, XZ], [Y, YZ], [Z, YZ], [XY, v], [XZ, v], [YZ, v]].map(([p, q]) => L3(P, Q(p), Q(q), 'dsh', o)).join('');
};
// 绕轴的转动箭头（约束力偶、力矩）
function rot3(P, c, n, r, o = {}) {
  const pts = ring(c, n, r, o.t0 == null ? 30 : o.t0, o.t1 == null ? 300 : o.t1, 30).map(P), m = pts.length;
  let s = `<polyline points="${pts.slice(0, -1).map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" style="fill:none;stroke:var(--fc);stroke-width:2.2"/>`;
  const a = pts[m - 3], b = pts[m - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, h = 11, w = 5;
  s += `<path d="M${f(b[0])},${f(b[1])} L${f(b[0] - ux * h - uy * w)},${f(b[1] - uy * h + ux * w)} L${f(b[0] - ux * h + uy * w)},${f(b[1] - uy * h - ux * w)} Z"/>`;
  if (o.l) { const q = o.lp || pts[Math.floor(m / 2)]; s += `<text x="${f(q[0] + (o.ld || [0, 0])[0])}" y="${f(q[1] + (o.ld || [0, 0])[1])}" class="lb" text-anchor="middle">${lab(o.l)}</text>`; }
  return `<g class="arw ${o.c || 'k'}"${at(o)}>${s}</g>`;
}


// 标签避让：估算每个文字的范围，与前面的文字重叠时在附近换位置；同文字同位置的（分步重画的同一个力）不动
const OFFS = [[0, 0], [0, -12], [0, 12], [12, 0], [-12, 0], [12, -12], [-12, -12], [12, 12], [-12, 12], [0, -22], [0, 22], [24, 0], [-24, 0], [20, -20], [-20, -20], [20, 20], [-20, 20], [0, -32], [0, 32]];
function declutter(svg) {
  const re = /<text x="([-\d.]+)" y="([-\d.]+)" class="([^"]+)" text-anchor="(\w+)"([^>]*)>([\s\S]*?)<\/text>/g, items = [];
  let m;
  while ((m = re.exec(svg))) items.push({ i: m.index, n: m[0].length, x: +m[1], y: +m[2], cls: m[3], an: m[4], rest: m[5], body: m[6] });
  const box = (it, dx, dy) => {
    const big = /\b(lb|pt|arcT|dmt)\b/.test(it.cls), sub = /class="sb"/.test(it.body);
    const t = it.body.replace(/<tspan class="sb"[^>]*>([^<]*)<\/tspan>/g, (a, b) => '\u0001'.repeat(b.length)).replace(/<[^>]+>/g, '').replace(/​/g, '');
    let w = 0; for (const ch of t) w += ch === '\u0001' ? 8 : /[一-鿿]/.test(ch) ? 14 : big ? 11.5 : 8;
    const h = big ? 19 : 14, x = it.x + dx, y = it.y + dy, x0 = it.an === 'middle' ? x - w / 2 : it.an === 'end' ? x - w : x;
    return [x0 - 1, y - h + 4, w + 2, h + (sub ? 7 : 1)];
  };
  const hit = (a, b) => Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) > 0 && Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) > 0;
  const placed = [], moves = [];
  for (const it of items) {
    if (/transform/.test(it.rest) || !it.body.replace(/<[^>]+>/g, '').trim()) continue;
    const same = placed.find(q => q.it.body === it.body && Math.abs(q.it.x - it.x) < 1 && Math.abs(q.it.y - it.y) < 1);
    if (same) { if (same.d[0] || same.d[1]) moves.push([it, same.d]); continue; }
    let d = OFFS.find(o => { const b = box(it, ...o); return !placed.some(q => hit(b, q.b)); }) || [0, 0];
    placed.push({ it, d, b: box(it, ...d) });
    if (d[0] || d[1]) moves.push([it, d]);
  }
  moves.sort((a, b) => b[0].i - a[0].i).forEach(([it, d]) => {
    const old = svg.slice(it.i, it.i + it.n), neu = old.replace(/^<text x="[-\d.]+" y="[-\d.]+"/, `<text x="${f(it.x + d[0])}" y="${f(it.y + d[1])}"`);
    svg = svg.slice(0, it.i) + neu + svg.slice(it.i + it.n);
  });
  return svg;
}

/* ================= 知识点 ================= */
kp({
  id: 't15-1', task: 't15', title: '直接投影法',
  sum: '已知力 F 与 x、y、z 轴的夹角 α、β、γ，则 $F_x=Fcosα$，$F_y=Fcosβ$，$F_z=Fcosγ$。',
  how: '投影是代数量，夹角为钝角时投影为负。已知三个投影可求力：$F=#sqrt{F_x^2+F_y^2+F_z^2}$，$cosα=#frac{F_x}{F}$，$cosβ=#frac{F_y}{F}$，$cosγ=#frac{F_z}{F}$。',
  w(el) {
    sliderW(el, '0 0 440 330', [
      { k: 'g', label: 'F 与 z 轴的夹角 γ', min: 0, max: 180, step: 1, val: 50, fmt: v => v + '°' },
      { k: 'p', label: 'F 的水平方位', min: 0, max: 355, step: 5, val: 70, fmt: v => v + '°' },
      { k: 'v', label: '绕 z 轴转动视角', min: -40, max: 40, step: 1, val: 0, fmt: v => v + '°' }
    ], Q => {
      const P = cam({ O: [210, 180], s: 1.15, rot: Q.v }), F = 100, v = [F * sd(Q.g) * cd(Q.p), F * sd(Q.g) * sd(Q.p), F * cd(Q.g)];
      let s = ax3(P, 135, { back: 60 }) + box9(P, v);
      [0, 1, 2].forEach(i => { if (Math.abs(v[i]) > 22) { const e = [0, 0, 0]; e[i] = v[i]; s += F3(P, [0, 0, 0], e, { c: 'g', dash: 1, h: 10, w: 4, l: ['F_x', 'F_y', 'F_z'][i], lm: i === 2 ? [-16, 0] : [0, 16] }); } });
      s += arc3(P, [0, 0, 0], [0, 0, 1], v, 26, 'γ') + F3(P, [0, 0, 0], v, { l: 'F' }) + T3(P, [0, 0, 0], 'O', 12, 18);
      const an = i => Math.acos(v[i] / F) / RAD;
      return [declutter(s), `α = ${n1(an(0))}°，β = ${n1(an(1))}°，γ = ${Q.g}°，F = 100 N<br>$F_x=Fcosα$ = <b>${n1(v[0])} N</b>，$F_y=Fcosβ$ = <b>${n1(v[1])} N</b>，$F_z=Fcosγ$ = <b>${n1(v[2])} N</b>`];
    });
  }
});
kp({
  id: 't15-2', task: 't15', title: '二次投影法',
  sum: '已知 F 与 z 轴的夹角 γ 和 $F_{xy}$ 与 x 轴的夹角 φ：先投影到 xy 面得 $F_{xy}=Fsinγ$，再投影到 x、y 轴：$F_x=Fsinγcosφ$，$F_y=Fsinγsinφ$，$F_z=Fcosγ$。',
  how: '力在轴上的投影是代数量；力在平面上的投影 $F_{xy}$ 有方向，是矢量。',
  w(el) {
    sliderW(el, '0 0 440 330', [
      { k: 'g', label: 'F 与 z 轴的夹角 γ', min: 0, max: 180, step: 1, val: 55, fmt: v => v + '°' },
      { k: 'p', label: '<i>F</i><sub>xy</sub> 与 x 轴的夹角 φ', min: 0, max: 355, step: 5, val: 65, fmt: v => v + '°' },
      { k: 'v', label: '绕 z 轴转动视角', min: -40, max: 40, step: 1, val: 0, fmt: v => v + '°' }
    ], Q => {
      const P = cam({ O: [210, 180], s: 1.15, rot: Q.v }), F = 100, h = F * sd(Q.g), v = [h * cd(Q.p), h * sd(Q.p), F * cd(Q.g)], xy = [v[0], v[1], 0];
      let s = ax3(P, 135, { back: 60 }) + L3(P, v, xy, 'dsh') + L3(P, xy, [v[0], 0, 0], 'dsh') + L3(P, xy, [0, v[1], 0], 'dsh');
      if (h > 18) s += F3(P, [0, 0, 0], xy, { c: 'g', h: 11, w: 4.5, l: 'F_{xy}', ld: [16, 14] }) + arc3(P, [0, 0, 0], [1, 0, 0], xy, 24, 'φ');
      [0, 1, 2].forEach(i => { if (Math.abs(v[i]) > 22) { const e = [0, 0, 0]; e[i] = v[i]; s += F3(P, [0, 0, 0], e, { c: 'g', dash: 1, h: 10, w: 4, l: ['F_x', 'F_y', 'F_z'][i], lm: i === 2 ? [-16, 0] : [-4, -12] }); } });
      s += arc3(P, [0, 0, 0], [0, 0, 1], v, 30, 'γ') + F3(P, [0, 0, 0], v, { l: 'F' }) + T3(P, [0, 0, 0], 'O', 12, 18);
      return [declutter(s), `F = 100 N，$F_{xy}=Fsinγ$ = ${n1(h)} N<br>$F_x=F_{xy}cosφ$ = <b>${n1(v[0])} N</b>，$F_y=F_{xy}sinφ$ = <b>${n1(v[1])} N</b>，$F_z=Fcosγ$ = <b>${n1(v[2])} N</b>`];
    });
  }
});
kp({
  id: 't15-3', task: 't15', title: '空间力对点的矩',
  sum: '空间力对点的矩是矢量：$M_O(F)=r×F$。大小 $|M_O(F)|=F·h$（h 为 O 到力作用线的距离），方位垂直于 O 与力 F 组成的平面，指向按右手螺旋规则确定。',
  how: '矩矢的始端必须在矩心 O，是定位矢量。分量：$[M_O(F)]_x=yF_z-zF_y$，$[M_O(F)]_y=zF_x-xF_z$，$[M_O(F)]_z=xF_y-yF_x$。',
  w(el) {
    sliderW(el, '0 0 440 330', [
      { k: 't', label: 'F 在 xz 面内的方向角', min: 0, max: 355, step: 5, val: 30, fmt: v => v + '°' },
      { k: 'v', label: '绕 z 轴转动视角', min: -40, max: 40, step: 1, val: 0, fmt: v => v + '°' }
    ], Q => {
      const P = cam({ O: [170, 190], s: 55, rot: Q.v }), A = [1.5, 2, 0], Fv = [10 * sd(Q.t), 0, 10 * cd(Q.t)], M = crs(A, Fv), Mm = nrm(M), h = Mm / 10;
      const B = add(A, mul(Fv, 0.11)), t = -dot(A, Fv) / 100, foot = add(A, mul(Fv, t / 1));
      let s = ax3(P, [2.6, 3.3, 2.4], { back: 0.6 }) + poly3(P, [[0, 0, 0], A, B], 'wedge');
      s += L3(P, sub(A, mul(Fv, 0.25)), add(A, mul(Fv, 0.25)), 'dsh') + L3(P, [0, 0, 0], foot, 'dsh h') + N3(P, mul(foot, 0.5), 'h', -10, -6, { c: 'r' });
      s += F3(P, [0, 0, 0], A, { c: 'g', dash: 1, h: 10, w: 4, l: 'r', lm: [6, 18] }) + F3(P, A, mul(Fv, 0.11), { l: 'F' }) + M3(P, [0, 0, 0], mul(M, 0.055), { c: 'r', l: 'M_O(F)', ld: [8, -10] });
      s += T3(P, [0, 0, 0], 'O', -14, 16) + T3(P, A, 'A', 14, 16);
      return [declutter(s), `A(1.5, 2, 0) m，F = 10 N<br>$M_O(F)=r×F$ = (${n1(M[0])}, ${n1(M[1])}, ${n1(M[2])}) N·m<br>|$M_O(F)$| = F·h = 10 × ${n2(h)} = <b>${n1(Mm)} N·m</b>，矩矢垂直于 O、F 所在平面`];
    });
  }
});
kp({
  id: 't15-4', task: 't15', title: '力对轴的矩',
  sum: '力 F 对 z 轴的矩等于 F 在垂直于 z 轴的平面上的投影 $F_{xy}$ 对该平面与 z 轴交点 O 的矩：$M_z(F)=M_O(F_{xy})=±F_{xy}d$，是代数量。',
  how: '从 z 轴正端看，逆时针为正，顺时针为负（右手螺旋：拇指与轴正向一致为正）。力与轴平行或相交，即力与轴共面时，力对该轴之矩为零。',
  w(el) {
    sliderW(el, '0 0 440 340', [
      { k: 'g', label: 'F 与 z 轴的夹角', min: 0, max: 90, step: 1, val: 60, fmt: v => v + '°' },
      { k: 'p', label: '<i>F</i><sub>xy</sub> 与门面的夹角', min: -90, max: 90, step: 1, val: 60, fmt: v => v + '°' },
      { k: 'v', label: '绕 z 轴转动视角', min: -40, max: 40, step: 1, val: 0, fmt: v => v + '°' }
    ], Q => {
      const P = cam({ O: [120, 270], s: 70, rot: Q.v }), A = [0, 1.8, 1.2], Fm = 20, Fxy = Fm * sd(Q.g), u = [-sd(Q.p), cd(Q.p), 0], sc = 0.06;
      const vxy = mul(u, Fxy * sc), vz = [0, 0, Fm * cd(Q.g) * sc], O1 = [0, 0, 1.2], foot = add(A, mul(u, dot(sub(O1, A), u))), d = 1.8 * Math.abs(sd(Q.p)), Mz = 1.8 * Fxy * sd(Q.p);
      let s = poly3(P, [[0, 0.05, 0], [0, 2.2, 0], [0, 2.2, 2.6], [0, 0.05, 2.6]]) + L3(P, [0, 0, -0.3], [0, 0, 2.9], 'dd') + F3(P, [0, 0, 2.9], [0, 0, 0.4], { c: 'ax', h: 9, w: 4, l: 'z', ld: [12, 4] });
      s += L3(P, sub(A, mul(u, 1.9)), add(A, mul(u, 0.4)), 'dsh');
      if (d > 0.05) s += L3(P, O1, foot, 'dsh h') + N3(P, add(mul(O1, 0.5), mul(foot, 0.5)), 'd', 0, -8, { c: 'r' });
      if (Fxy > 2) s += F3(P, A, vxy, { c: 'g', dash: 1, h: 10, w: 4, l: 'F_{xy}', ld: [14, 18] });
      if (vz[2] > 0.15) s += F3(P, A, vz, { c: 'g', dash: 1, h: 10, w: 4, l: 'F_z', ld: [-16, 2] });
      s += F3(P, A, add(vxy, vz), { l: 'F', ld: [12, -6] }) + dot3(P, O1) + T3(P, O1, 'O', -14, 4) + T3(P, A, 'A', 6, 22);
      if (Math.abs(Mz) > 2) s += rot3(P, [0, 0, 2.75], [0, 0, 1], 0.28, { c: 'r', t0: Mz > 0 ? 200 : 520, t1: Mz > 0 ? 470 : 250 });
      const why = Q.g === 0 ? '（力与轴平行）' : Q.p === 0 ? '（力与轴相交）' : Mz > 0 ? '（从 z 轴正端看逆时针）' : '（从 z 轴正端看顺时针）';
      return [declutter(s), `F = 20 N，OA 在门面内长 1.8 m<br>$F_{xy}=Fsinθ$ = ${n1(Fxy)} N，d = ${n2(d)} m<br>$M_z(F)=±F_{xy}d$ = <b>${n1(Mz)} N·m</b>${why}`];
    });
  }
});
kp({
  id: 't15-5', task: 't15', title: '合力矩定理与力对轴之矩的计算式',
  sum: '合力对某轴之矩等于各分力对同一轴之矩的代数和。力对点的矩矢在过该点的轴上的投影等于力对该轴的矩：$[M_O(F)]_x=M_x(F)$。',
  how: '力臂不好求时，把 F 分解为 $F_x$、$F_y$、$F_z$，与轴平行或相交的分力矩为零：$M_x(F)=yF_z-zF_y$，$M_y(F)=zF_x-xF_z$，$M_z(F)=xF_y-yF_x$，x、y、z 为力作用点坐标。',
  w(el) {
    const sl = (k, l, v) => ({ k, label: l, min: -10, max: 10, step: 1, val: v, fmt: x => x + ' N' });
    sliderW(el, '0 0 440 330', [sl('x', '<i>F</i><sub>x</sub>', 6), sl('y', '<i>F</i><sub>y</sub>', -4), sl('z', '<i>F</i><sub>z</sub>', 8)], Q => {
      const P = cam({ O: [190, 205], s: 44 }), A = [2, 3, 1.5], Fv = [Q.x, Q.y, Q.z], M = crs(A, Fv), sc = 0.09;
      let s = ax3(P, [3.4, 4.3, 3.3]) + box9(P, A);
      ['F_x', 'F_y', 'F_z'].forEach((l, i) => { if (Fv[i]) { const e = [0, 0, 0]; e[i] = Fv[i] * sc; s += F3(P, A, e, { c: 'g', dash: 1, h: 10, w: 4, l: Math.abs(Fv[i]) > 2 ? l : '', lm: [[14, 14], [0, -14], [-18, 0]][i] }); } });
      if (nrm(Fv) > 0.5) s += F3(P, A, mul(Fv, sc), { l: 'F', ld: [10, -8] });
      s += M3(P, [0, 0, 0], mul(M, 0.03), { c: 'r', l: 'M_O' }) + dot3(P, A) + T3(P, A, 'A', 16, 18) + T3(P, [0, 0, 0], 'O', -14, 16);
      return [declutter(s), `A(2, 3, 1.5) m<br>$M_x=yF_z-zF_y$ = 3×(${sg(Q.z)}) − 1.5×(${sg(Q.y)}) = <b>${n1(M[0])} N·m</b><br>$M_y=zF_x-xF_z$ = 1.5×(${sg(Q.x)}) − 2×(${sg(Q.z)}) = <b>${n1(M[1])} N·m</b><br>$M_z=xF_y-yF_x$ = 2×(${sg(Q.y)}) − 3×(${sg(Q.x)}) = <b>${n1(M[2])} N·m</b>`];
    });
  }
});
kp({
  id: 't15-6', task: 't15', title: '空间任意力系的简化',
  sum: '空间任意力系向任一点 O 简化，得一个力和一个力偶：力 $F′_R=ΣF_i$（主矢），作用线过 O；力偶矩矢 $M_O=ΣM_O(F_i)$（主矩）。',
  how: '空间力偶的作用取决于力偶矩大小、作用面方位和转向，用力偶矩矢表示：长 M = Fd，垂直于作用面，指向按右手螺旋规则。主矢与简化中心无关，主矩一般与简化中心有关。',
  w(el) {
    sliderW(el, '0 0 440 320', [
      { k: 'y', label: '简化中心 O′ 的位置 y', min: 0, max: 4, step: 0.5, val: 1, fmt: v => n1(v) + ' m' },
      { k: 'v', label: '绕 z 轴转动视角', min: -40, max: 40, step: 1, val: 0, fmt: v => v + '°' }
    ], Q => {
      const P = cam({ O: [150, 220], s: 48, rot: Q.v }), A1 = [2, 0, 0], A2 = [0, 3, 0], F1 = [0, 8, 0], F2 = [0, 0, 6], O = [0, Q.y, 0];
      const R = add(F1, F2), M = add(crs(sub(A1, O), F1), crs(sub(A2, O), F2));
      let s = ax3(P, [3, 5, 2.8]) + F3(P, A1, mul(F1, 0.16), { l: 'F_1', ld: [8, 18] }) + F3(P, A2, mul(F2, 0.2), { l: 'F_2', ld: [14, 4] }) + T3(P, A1, 'A_1', -14, 18) + T3(P, A2, 'A_2', 16, 20);
      s += F3(P, O, mul(R, 0.16), { c: 'r', l: 'F′_R', ld: [14, -4] }) + M3(P, O, mul(M, 0.085), { c: 'r', l: 'M_{O′}' }) + dot3(P, O) + T3(P, O, 'O′', -4, -12);
      return [declutter(s), `$F_1$ = 8 N（沿 y），$F_2$ = 6 N（沿 z）<br>主矢 $F′_R$ = (0, 8, 6) N，大小 <b>10 N</b>，不随简化中心改变<br>主矩 $M_{O′}$ = (${n1(M[0])}, 0, 16) N·m，大小 <b>${n1(nrm(M))} N·m</b>`];
    });
  }
});
kp({
  id: 't15-7', task: 't15', title: '简化结果分析',
  sum: '① $F′_R=0$，$M_O≠0$：合力偶；② $F′_R≠0$，$M_O=0$，或 $F′_R⊥M_O$：合力；③ $F′_R$ 与 $M_O$ 不垂直：力螺旋；④ $F′_R=0$，$M_O=0$：平衡。',
  how: '$F′_R⊥M_O$ 时合力作用线到 O 的距离 $d=#frac{|M_O|}{F′_R}$。两者成 θ 角时，$M_O$ 分解后合成力螺旋，中心轴到 O 的距离 $d=#frac{M_Osinθ}{F′_R}$；θ = 0° 为右螺旋，180° 为左螺旋。',
  w(el) {
    sliderW(el, '0 0 440 300', [
      { k: 'F', label: '主矢 <i>F</i>′<sub>R</sub>', min: 0, max: 20, step: 5, val: 10, fmt: v => v + ' N' },
      { k: 'M', label: '主矩 <i>M</i><sub>O</sub>', min: 0, max: 20, step: 5, val: 20, fmt: v => v + ' N·m' },
      { k: 't', label: '<i>F</i>′<sub>R</sub> 与 <i>M</i><sub>O</sub> 的夹角 θ', min: 0, max: 180, step: 15, val: 60, fmt: v => v + '°' }
    ], Q => {
      const P1 = cam({ O: [120, 200], s: 30 }), P2 = cam({ O: [305, 200], s: 30 }), dirM = [-sd(Q.t), cd(Q.t), 0], d = Q.F ? Q.M * sd(Q.t) / Q.F : 0;
      let s = ax3(P1, [2.8, 3.6, 4]) + ax3(P2, [2.8, 3.6, 4]) + dot3(P1, [0, 0, 0]) + T3(P1, [0, 0, 0], 'O', -6, 22) + dot3(P2, [0, 0, 0]) + T3(P2, [0, 0, 0], 'O', -6, 22), res;
      s += D.note(P1([0, 0, 0])[0] + 20, 280, '向 O 简化') + D.note(P2([0, 0, 0])[0] + 20, 280, '最终结果');
      const lenF = Q.F * 0.12, lenM = Q.M * 0.12;
      if (Q.F) s += F3(P1, [0, 0, 0], [0, lenF, 0], { l: 'F′_R', ld: Q.t === 0 && Q.M ? [0, -14] : undefined });
      if (Q.M) s += M3(P1, [0, 0, 0], mul(dirM, lenM), { l: 'M_O', ld: Q.t === 0 && Q.F ? [0, 26] : undefined });
      if (!Q.F && !Q.M) res = '<b>平衡</b>';
      else if (!Q.F) { s += M3(P2, [0, 0, 0], mul(dirM, lenM), { c: 'r', l: 'M' }); res = '主矢为零：合成为一个<b>合力偶</b>，合力偶矩矢等于 $M_O$，与简化中心无关'; }
      else if (!Q.M) { s += F3(P2, [0, 0, 0], [0, lenF, 0], { c: 'r', l: 'F_R' }); res = '主矩为零：合成为一个<b>合力</b>，作用线过 O'; }
      else {
        const show = d > 0.01 ? Math.max(0.9, Math.min(d, 2.4)) : 0, O2 = [0, 0, show], Mp = Q.M * cd(Q.t);
        if (show) s += L3(P2, [0, 0, 0], O2, 'dsh h') + N3(P2, mul(O2, 0.5), 'd', -10, 4, { c: 'r', a: 'end' }) + dot3(P2, O2) + T3(P2, O2, 'O′', -16, -6);
        s += L3(P2, add(O2, [0, -0.6, 0]), add(O2, [0, 4.4, 0]), 'dsh') + F3(P2, add(O2, [0, 0.2, 0]), [0, Q.F * 0.1, 0], { c: 'r', l: 'F_R', ld: [0, -14] });
        if (Math.abs(Mp) > 0.1) s += M3(P2, add(O2, [0, 0.4 + Q.F * 0.1, 0]), [0, Mp * 0.1, 0], { c: 'r', l: 'M′', ld: [0, 26] });
        res = Q.t === 90 ? `$F′_R⊥M_O$：合成为一个<b>合力</b>，作用线过 O′，d = $#frac{M_O}{F′_R}$ = <b>${n2(d)} m</b>` : `合成为<b>力螺旋</b>（${Q.t < 90 ? '右' : '左'}螺旋），中心轴${d > 0.01 ? `过 O′，d = $#frac{M_Osinθ}{F′_R}$ = <b>${n2(d)} m</b>` : '过 O'}`;
      }
      return [declutter(s), `$F′_R$ = ${Q.F} N，$M_O$ = ${Q.M} N·m，θ = ${Q.t}°<br>${res}`];
    });
  }
});
kp({
  id: 't15-8', task: 't15', title: '空间力系的平衡方程',
  sum: '空间任意力系平衡的充要条件是主矢和对任一点的主矩都为零：$ΣF_x=0$，$ΣF_y=0$，$ΣF_z=0$，$ΣM_x(F)=0$，$ΣM_y(F)=0$，$ΣM_z(F)=0$，可解 6 个未知量。',
  how: '空间汇交力系：$ΣF_x=ΣF_y=ΣF_z=0$；空间平行力系（z 轴与各力平行）：$ΣF_z=0$，$ΣM_x(F)=0$，$ΣM_y(F)=0$；空间力偶系：$ΣM_x=ΣM_y=ΣM_z=0$。各三个方程。',
  w(el) {
    stepW(el, '0 0 440 300', ['任意力系', '汇交力系', '平行力系', '力偶系'], k => {
      const P = cam({ O: [170, 200], s: 50 });
      let s = ax3(P, [2.8, 4.6, 3]);
      if (k === 0) s += box3(P, [0, 0, 0], [1.6, 3, 1.4]) + F3(P, [1.6, 3, 1.4], [0.6, 0.6, 0.6], { l: 'F_1' }) + F3(P, [1.6, 0, 0.7], [0.8, 0, -0.5], { l: 'F_2' }) + F3(P, [0, 3, 0], [0, 0.9, 0.3], { l: 'F_3', ld: [4, 18] }) + F3(P, [1.6, 1.5, 0], [0, 0, -0.9], { l: 'F_4', ld: [14, 4] });
      if (k === 1) { const C = [0.8, 2, 1]; s += F3(P, C, [0.9, 0, 0.3], { l: 'F_1', ld: [-6, 18] }) + F3(P, C, [0, 1.2, 0.4], { l: 'F_2' }) + F3(P, C, [-0.6, -0.4, 0.9], { l: 'F_3' }) + F3(P, C, [0, -0.3, -1.1], { l: 'F_4', ld: [14, 4] }) + dot3(P, C); }
      if (k === 2) { s += poly3(P, [[0, 0.3, 0], [1.8, 0.3, 0], [1.8, 3.6, 0], [0, 3.6, 0]]); [[0.3, 0.7, 1, 'F_1'], [1.5, 1.2, -1, 'F_2'], [0.4, 2.6, 1, 'F_3'], [1.4, 3.2, -1, 'F_4']].forEach(([x, y, u, l]) => { s += F3(P, [x, y, 0], [0, 0, 0.9 * u], { l, in: u < 0, ld: u > 0 ? [14, 4] : undefined, lp: u < 0 ? pol(...P([x, y, 0.9]), 16, 30) : undefined }); }); }
      if (k === 3) s += box3(P, [0, 0, 0], [1.6, 3, 1.4]) + M3(P, [1.6, 0.8, 0.7], [1, 0, 0], { l: 'M_1', ld: [-14, 10] }) + M3(P, [0.8, 3, 0.7], [0, 1.2, 0], { l: 'M_2' }) + M3(P, [0.8, 1.6, 1.4], [0, 0, 1.1], { l: 'M_3', ld: [14, 4] });
      return [declutter(s), [
        '六个方程：$ΣF_x=0$，$ΣF_y=0$，$ΣF_z=0$，$ΣM_x(F)=0$，$ΣM_y(F)=0$，$ΣM_z(F)=0$，可解 6 个未知量。',
        '取汇交点为原点，各力对三轴之矩恒为零，剩 $ΣF_x=0$，$ΣF_y=0$，$ΣF_z=0$，可解 3 个未知量。',
        '各力平行于 z 轴：$ΣF_x≡0$，$ΣF_y≡0$，$ΣM_z(F)≡0$，剩 $ΣF_z=0$，$ΣM_x(F)=0$，$ΣM_y(F)=0$。',
        '力偶在任一轴上的投影和为零，剩 $ΣM_x=0$，$ΣM_y=0$，$ΣM_z=0$。'][k]];
    });
  }
});
kp({
  id: 't15-9', task: 't15', title: '常见空间约束',
  sum: '径向轴承、柱销铰链：两个垂直于轴线的约束力；球形铰链、推力轴承：三个正交约束力；导向轴承：两个力加两个力偶；固定端：三个力加三个力偶。',
  how: '按约束类型画全约束力分量，指向可先假设，算出负值表示实际指向相反。',
  w(el) {
    stepW(el, '0 0 440 280', ['径向轴承', '导向轴承', '球形铰链、推力轴承', '固定端'], k => {
      const P = cam({ O: [150, 160], s: 60 }), A = [0, 0, 0];
      let s = (k === 3 ? poly3(P, [[0.8, 0, -1], [-0.8, 0, -1], [-0.8, 0, 1], [0.8, 0, 1]], 'body') : '') + cyl(P, [0, -0.3, 0], [0, 3.6, 0], 0.09) + F3(P, [0, 3.6, 0], [0, 0.5, 0], { c: 'ax', h: 9, w: 4, l: 'y', ld: [12, 4] });
      if (k < 3) s += `<rect x="${f(P(A)[0] - 16)}" y="${f(P(A)[1] + 8)}" width="32" height="14" class="body"/>` + D.hatch(P(A)[0] - 22, P(A)[1] + 22, P(A)[0] + 22, P(A)[1] + 22, 1);
      s += T3(P, A, 'A', -2, -48);
      s += F3(P, A, [1.3, 0, 0], { c: 'u', gap: 8, l: 'F_{Ax}', ld: [-4, 18] }) + F3(P, A, [0, 0, 1.3], { c: 'u', gap: 8, l: 'F_{Az}', ld: [20, 6] });
      if (k >= 2) s += F3(P, A, [0, 1.2, 0], { c: 'u', gap: 12, l: 'F_{Ay}', ld: [4, -14] });
      if (k === 1 || k === 3) s += rot3(P, [0.95, 0, 0], [1, 0, 0], 0.28, { c: 'u', l: 'M_x', lp: P([1.1, 0, 0.55]) }) + rot3(P, [0, 0, 0.95], [0, 0, 1], 0.28, { c: 'u', l: 'M_z', lp: P([0, -0.7, 1.05]) });
      if (k === 3) s += rot3(P, [0, 1.9, 0], [0, 1, 0], 0.3, { c: 'u', l: 'M_y', lp: P([0, 1.9, -0.6]) });
      return [declutter(s), ['限制轴在垂直于轴线方向的移动：$F_{Ax}$、$F_{Az}$，2 个未知量。柱销铰链相同。', '除两个力外，还限制轴绕 x、z 轴转动：$F_{Ax}$、$F_{Az}$、$M_x$、$M_z$，4 个未知量。', '限制三个方向的移动：$F_{Ax}$、$F_{Ay}$、$F_{Az}$，3 个未知量。', '限制全部移动和转动：三个力、三个力偶，6 个未知量。'][k]];
    });
  }
});
kp({
  id: 't15-10', task: 't15', title: '空间力系的平面解法',
  sum: '把轮轴上的空间力系分别投影到三个坐标平面，化为三个平面力系求解，称为平面解法。',
  how: '先在垂直于轴线的投影面（侧视图）上对轴心取矩，求传动力；再在主视图、俯视图上按平面平行力系求轴承约束力。',
  w(el) {
    sliderW(el, '0 0 440 260', [
      { k: 'p', label: '投影面', min: 0, max: 2, step: 1, val: 0, fmt: v => ['xz 面（侧视）', 'yz 面（主视）', 'xy 面（俯视）'][v] },
      { k: 'a', label: '啮合角 α', min: 0, max: 30, step: 5, val: 20, fmt: v => v + '°' }
    ], Q => {
      const [g, ro] = pview(Q.p, Q.a);
      return [declutter(g), `W = 10 kN，R = 20 cm，r = 10 cm，a = 20 cm，b = c = 30 cm<br>${ro}`];
    });
  }
});
kp({
  id: 't15-11', task: 't15', title: '重心与重心坐标公式',
  sum: '物体各部分重力组成空间平行力系，其合力作用线总通过的确定点称为重心：$x_C=#frac{ΣW_ix_i}{W}$，$y_C=#frac{ΣW_iy_i}{W}$，$z_C=#frac{ΣW_iz_i}{W}$。',
  how: '公式由合力矩定理得出。均质物体的重心与形心重合，薄板用面积代替重量：$x_C=#frac{ΣA_ix_i}{ΣA_i}$，$y_C=#frac{ΣA_iy_i}{ΣA_i}$。',
  w(el) {
    sliderW(el, '0 0 440 230', [
      { k: 'w', label: '<i>W</i><sub>3</sub>', min: 0, max: 40, step: 5, val: 20, fmt: v => v + ' N' },
      { k: 'x', label: '<i>W</i><sub>3</sub> 的位置 <i>x</i><sub>3</sub>', min: 0, max: 8, step: 0.5, val: 6, fmt: v => n1(v) + ' m' }
    ], Q => {
      const X = x => 40 + x * 45, y = 110, M = [[1, 20, 'W_1'], [3, 10, 'W_2'], [Q.x, Q.w, 'W_3']], W = M.reduce((a, m) => a + m[1], 0), xc = M.reduce((a, m) => a + m[0] * m[1], 0) / W;
      let s = `<rect x="${X(0)}" y="${y}" width="${X(8) - X(0)}" height="10" class="body"/>` + D.arrow(X(0) - 10, y + 5, X(8) + 30, y + 5, { c: 'ax', h: 9, w: 4, l: 'x', lp: [X(8) + 40, y + 10] }) + D.txt(X(0) - 4, y + 30, 'O');
      M.forEach(([x, w, l]) => { if (w) { const hh = 12 + w * 0.9; s += `<rect x="${f(X(x) - 6 - w / 3)}" y="${f(y - hh)}" width="${f(12 + w / 1.5)}" height="${f(hh)}" class="body"/>` + D.txt(X(x), y - hh - 8, l); } });
      s += D.af(X(xc), y + 10, 50, 270, { c: 'r', g: 0, l: 'W', lp: [X(xc) + 20, y + 58] }) + `<circle cx="${f(X(xc))}" cy="${y + 5}" r="5" class="kdot"/>` + D.dim(X(0), y + 90, X(xc), y + 90, 'x_C', { off: 12 }) + D.ln(X(xc), y + 62, X(xc), y + 98, 'dsh');
      return [declutter(s), `$W_1$ = 20 N 在 x = 1 m，$W_2$ = 10 N 在 x = 3 m<br>$x_C=#frac{ΣW_ix_i}{ΣW_i}$ = $#frac{20*1+10*3+${Q.w}*${n1(Q.x)}}{${W}}$ = <b>${n2(xc)} m</b>`];
    });
  }
});
kp({
  id: 't15-12', task: 't15', title: '对称法、组合法和负面积法',
  sum: '组合法：把图形分割成形心已知的简单图形，代入 $x_C=#frac{ΣA_ix_i}{ΣA_i}$。挖去部分的面积取负值，称为负面积法。',
  how: '均质物体有对称面、对称轴或对称中心时，重心必在其上（对称法），可少算一个坐标。',
  w(el) {
    sliderW(el, '0 0 440 260', [
      { k: 'x', label: '孔心位置 <i>x</i><sub>2</sub>', min: 30, max: 90, step: 5, val: 80, fmt: v => v + ' mm' },
      { k: 'r', label: '孔的半径 r', min: 0, max: 25, step: 5, val: 20, fmt: v => v + ' mm' }
    ], Q => {
      const k = 2.6, X = x => 50 + x * k, Y = y => 210 - y * k, A1 = 120 * 60, A2 = Math.PI * Q.r * Q.r, xc = (A1 * 60 - A2 * Q.x) / (A1 - A2);
      let s = `<rect x="${X(0)}" y="${Y(60)}" width="${120 * k}" height="${60 * k}" class="body"/>` + (Q.r ? `<circle cx="${X(Q.x)}" cy="${Y(30)}" r="${Q.r * k}" class="hole"/>` : '');
      s += D.ln(X(-8), Y(30), X(128), Y(30), 'dd') + D.arrow(X(0), Y(0), X(0), Y(78), { c: 'ax', h: 9, w: 4, l: 'y', lp: [X(0) + 12, Y(78)] }) + D.arrow(X(0), Y(0), X(138), Y(0), { c: 'ax', h: 9, w: 4, l: 'x', lp: [X(138) + 10, Y(0) + 5] });
      s += `<circle cx="${X(60)}" cy="${Y(30)}" r="3.5" class="kdot"/>` + D.txt(X(60), Y(30) - 10, 'C_1') + (Q.r ? `<circle cx="${X(Q.x)}" cy="${Y(30)}" r="3.5" class="kdot"/>` + D.txt(X(Q.x) + 16, Y(30) + 22, 'C_2') : '');
      s += `<circle cx="${f(X(xc))}" cy="${Y(30)}" r="5" class="kdot"/>` + D.txt(X(xc) - 2, Y(30) + 24, 'C', 'pt', { style: 'fill:var(--res)' }) + D.dim(X(0), Y(0) + 26, X(120), Y(0) + 26, '120', { off: 12 }) + D.dim(X(0) - 26, Y(0), X(0) - 26, Y(60), '60', { off: -12 });
      return [declutter(s), `$A_1$ = 120×60 = 7200 $#t{mm}^2$，$x_1$ = 60 mm；孔 $A_2$ = −π$r^2$ = −${Math.round(A2)} $#t{mm}^2$，$x_2$ = ${Q.x} mm<br>$x_C=#frac{A_1x_1+A_2x_2}{A_1+A_2}$ = <b>${n1(xc)} mm</b>；$y_C$ = 30 mm（对称轴上）`];
    });
  }
});
kp({
  id: 't15-13', task: 't15', title: '实验法测重心',
  sum: '形状复杂或质量不均的物体用实验测重心。悬挂法：两次悬挂铅直线的交点即重心。称重法：由 $ΣM_A=0$，$F_Bl-Wx_C=0$，得 $x_C=#frac{F_Bl}{W}$。',
  how: '悬挂静止时，物体只受重力和绳的拉力，二力平衡必共线，所以重心在过悬挂点的铅直线上。',
  w(el) {
    const poly = [[0, 0], [120, -10], [150, 40], [90, 60], [70, 130], [20, 120], [-10, 50]];
    const cen = (() => { let A = 0, cx = 0, cy = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; }); return [cx / 3 / A, cy / 3 / A]; })();
    const hang = (H, S) => { // 绕悬挂点 H 转动，使重心在其正下方，S 为屏幕悬挂位置
      const v = [cen[0] - H[0], cen[1] - H[1]], t = Math.atan2(v[0], v[1]), c = Math.cos(t), s = Math.sin(t);
      const tr = p => { const x = p[0] - H[0], y = p[1] - H[1]; return [S[0] + x * c - y * s, S[1] + x * s + y * c]; };
      return { tr, pts: poly.map(tr) };
    };
    stepW(el, '0 0 440 290', ['第一次悬挂', '第二次悬挂', '称重法'], k => {
      let s = '';
      if (k < 2) {
        const H = k ? poly[4] : poly[1], S = [220, 40], h = hang(H, S), C = h.tr(cen);
        s += D.ln(S[0], 10, ...S, 'rope') + D.hatch(190, 10, 250, 10, -1) + path2(h.pts, 'body') + D.ln(S[0], S[1], S[0], 270, 'dsh h') + D.pin(...S, { r: 4 }) + D.txt(S[0] + 16, S[1] + 4, k ? 'B' : 'A');
        if (k) { const A0 = h.tr(poly[1]), C0 = h.tr(cen), d = [C0[0] - A0[0], C0[1] - A0[1]], L = Math.hypot(...d); s += D.ln(A0[0] - d[0] / L * 30, A0[1] - d[1] / L * 30, C0[0] + d[0] / L * 120, C0[1] + d[1] / L * 120, 'dsh') + D.txt(A0[0] - 14, A0[1] - 8, 'A'); }
        s += `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="5" class="kdot"/>` + (k ? D.txt(C[0] - 16, C[1] + 4, 'C', 'pt', { style: 'fill:var(--res)' }) : '') + D.af(C[0], C[1], 50, 270, { g: 6, l: 'W', lp: [C[0] + 18, C[1] + 56] });
        return [declutter(s), k ? '再从 B 点悬挂，作铅直线。两条铅直线交于 C，<b>C 即重心</b>。' : '从 A 点悬挂，静止后重力与拉力共线，重心在过 A 的铅直线上。'];
      }
      const A = [80, 160], B = [380, 160], xc = 120, W = 50, FB = W * xc / 300;
      s += D.fixed(A[0], A[1] + 10) + `<rect x="${A[0] - 10}" y="${A[1] - 12}" width="${B[0] - A[0] + 20}" height="22" rx="11" class="body"/>` + `<rect x="${B[0] - 26}" y="${A[1] + 18}" width="52" height="40" class="body"/>` + D.note(B[0], A[1] + 44, '磅秤');
      s += D.af(A[0] + xc, A[1], 60, 270, { g: 0, l: 'W', lp: [A[0] + xc + 18, A[1] + 62] }) + D.ai(B[0], A[1] + 10, 50, 90, { c: 'r', g: 0, l: 'F_B', lp: [B[0] + 26, A[1] - 24] }) + `<circle cx="${A[0] + xc}" cy="${A[1]}" r="4" class="kdot"/>`;
      s += D.txt(A[0] - 20, A[1] - 6, 'A') + D.txt(B[0] + 18, A[1] - 6, 'B') + D.txt(A[0] + xc, A[1] - 20, 'C') + D.dim(A[0], 70, A[0] + xc, 70, 'x_C', { off: -12 }) + D.dim(A[0], 100, B[0], 100, 'l', { off: -12 });
      return [declutter(s), `W = ${W} N，l = 300 mm，读数 $F_B$ = ${n1(FB)} N<br>$ΣM_A=0$：$F_Bl-Wx_C=0$ ⇒ $x_C=#frac{F_Bl}{W}$ = <b>${xc} mm</b>`];
    });
  }
});

/* ================= 例题、作业（下一段） ================= */
/* ---------- 鼓轮轴的三个投影图（知识点 t15-10 与任务实施共用） ---------- */
// p：0 xz 面，1 yz 面，2 xy 面；al 啮合角；ox、oy 偏移；rs 结果出现的步号
function pview(p, al, ox = 0, oy = 0, rs) {
  const W = 10, R = 20, r = 10, a = 20, b = 30, l = 80, Fn = W * r / (R * cd(al)), Fx = Fn * cd(al), Fz = Fn * sd(al);
  const FAz = (W * (a + b) + Fz * a) / l, FBz = Fz + W - FAz, FAx = -Fx * a / l, FBx = -FAx - Fx, so = rs == null ? {} : { s: rs };
  let s = '', ro;
  if (p === 0) {
    const O = [ox + 120, oy + 130];
    s += `<circle cx="${O[0]}" cy="${O[1]}" r="80" class="body"/><circle cx="${O[0]}" cy="${O[1]}" r="40" class="body"/>` + D.pin(...O, { r: 4 }) + D.ln(O[0] - 110, O[1] - 80, O[0] + 50, O[1] - 80, 'dsh');
    s += D.ai(O[0], O[1] - 80, 70, -al, { c: rs == null ? 'k' : 'u', g: 0, l: 'F_n', lp: pol(O[0], O[1] - 80, 84, 180 - al).map((v, i) => v + (i ? -8 : 0)) });
    if (al) s += D.arc(O[0], O[1] - 80, 46, 180 - al, 180, 'α', { lo: 12 });
    s += D.af(O[0] + 40, O[1], 70, 270, { g: 0, l: 'W', lp: [O[0] + 56, O[1] + 72] }) + D.note(O[0] - 10, O[1] - 48, 'R') + D.note(O[0] + 20, O[1] - 6, 'r') + D.ln(...O, O[0] + 40, O[1], 'dsh') + D.ln(...O, O[0], O[1] - 80, 'dsh');
    s += D.arrow(O[0] - 60, O[1] + 105, O[0] + 60, O[1] + 105, { c: 'ax', h: 9, w: 4, l: 'x', lp: [O[0] + 72, O[1] + 110] }) + D.note(O[0] - 80, O[1] + 100, 'xz 面');
    if (rs != null) s += D.note(O[0] - 82, O[1] - 140, n2(Fn) + ' kN', { c: 'r', s: rs });
    ro = `xz 面上四个轴承力都过轴心，对轴心取矩只有 $F_ncosα$ 和 W：<br>$F_nRcosα-Wr=0$ ⇒ $F_n$ = <b>${n2(Fn)} kN</b>`;
  } else {
    const y0 = oy + (p === 1 ? 130 : 110), X = y => ox + 40 + y * 4, top = p === 1;
    s += `<rect x="${X(-6)}" y="${y0 - 8}" width="${X(86) - X(-6)}" height="16" class="body"/><rect x="${X(18)}" y="${y0 - 80}" width="16" height="160" class="body"/><rect x="${X(30)}" y="${y0 - 40}" width="${X(70) - X(30)}" height="80" class="body"/>`;
    s += D.txt(X(0), y0 + 34, 'B') + D.txt(X(80), y0 + 34, 'A') + (top ? D.note(X(86), y0 + 100, 'yz 面', { a: 'end' }) : D.note(X(-6), y0 + 100, 'xy 面', { a: 'start' })) + D.arrow(X(-4), y0 + 116, X(30), y0 + 116, { c: 'ax', h: 9, w: 4, l: 'y', lp: [X(30) + 10, y0 + 121] });
    if (top) {
      s += D.ai(X(20), y0 - 80, 50, 270, { g: 0, l: 'F_nsinα', lp: [X(20) + 50, y0 - 112] }) + D.af(X(50), y0 + 40, 46, 270, { g: 0, l: 'W', lp: [X(50) + 18, y0 + 82] });
      s += D.ai(X(0), y0 - 8, 44, 90, Object.assign({ c: 'r', g: 0, l: 'F_{Bz}', lp: [X(0) - 30, y0 + 62], v: n2(FBz), vp: [X(0) - 34, y0 + 24] }, so)) + D.ai(X(80), y0 - 8, 44, 90, Object.assign({ c: 'r', g: 0, l: 'F_{Az}', lp: [X(80) + 30, y0 + 62], v: n2(FAz), vp: [X(80) + 34, y0 + 24] }, so));
      ro = `$ΣM_B=0$：$F_{Az}(a+b+c)-W(a+b)-F_nasinα=0$ ⇒ $F_{Az}$ = <b>${n2(FAz)} kN</b><br>$ΣF_z=0$：$F_{Bz}=F_nsinα+W-F_{Az}$ = <b>${n2(FBz)} kN</b>`;
    } else {
      s += D.af(X(20), y0 + 80, 50, 270, { g: 0, l: 'F_ncosα', lp: [X(20) + 50, y0 + 100] }) + D.arrow(X(92), y0 + 22, X(92), y0 + 60, { c: 'ax', h: 9, w: 4, l: 'x', lp: [X(92) + 12, y0 + 64] });
      s += D.af(X(0), y0 + 8, 40, 270, Object.assign({ c: 'r', g: 0, l: 'F_{Bx}', lp: [X(0) + 26, y0 + 50], v: n2(FBx), vp: [X(0) + 28, y0 + 70] }, so)) + D.af(X(80), y0 + 8, 40, 270, Object.assign({ c: 'r', g: 0, l: 'F_{Ax}', lp: [X(80) + 26, y0 + 50], v: n2(FAx), vp: [X(80) + 28, y0 + 70] }, so));
      ro = `$ΣM_B=0$：$-F_{Ax}(a+b+c)-F_nacosα=0$ ⇒ $F_{Ax}$ = <b>${n2(FAx)} kN</b><br>$ΣF_x=0$：$F_{Bx}=-F_{Ax}-F_ncosα$ = <b>${n2(FBx)} kN</b>（负值，指向 x 轴负向）`;
    }
  }
  return [declutter(s), ro];
}
// 鼓轮轴空间图
function drum(full) {
  const P = cam({ O: [70, 200], s: 4 }), al = 20, E = [0, 20, 20], fv = mul([cd(al), 0, -sd(al)], 24), B = [0, 0, 0], A = [0, 80, 0];
  let s = L3(P, [-10, 50, 0], [-10, 50, -22], 'rope') + `<rect x="${f(P([-10, 50, -22])[0] - 14)}" y="${f(P([-10, 50, -22])[1])}" width="28" height="20" class="body"/>`;
  s += F3(P, [-10, 50, -27], [0, 0, -9], { gap: 2, l: 'W', ld: [14, 0] });
  [[[0, -10, 0], [0, 18, 0], 2.5], [[0, 18, 0], [0, 22, 0], 20], [[0, 22, 0], [0, 30, 0], 2.5], [[0, 30, 0], [0, 70, 0], 10], [[0, 70, 0], [0, 92, 0], 2.5]].forEach(([p, q, r]) => { s += cyl(P, p, q, r); });
  [B, A].forEach(p => { s += D.hatch(...P(add(p, [0, -4, 4])), ...P(add(p, [0, 4, 4])), -1) + D.hatch(...P(add(p, [0, -4, -4])), ...P(add(p, [0, 4, -4])), 1); });
  s += ax3(P, [26, 0, 34], { skip: 'y', at: [0, 0, 4] }) + F3(P, [0, 92, 0], [0, 12, 0], { c: 'ax', h: 9, w: 4, l: 'y', ld: [10, 4] }) + T3(P, B, 'B', -22, -12) + T3(P, A, 'A', 22, 26) + T3(P, E, 'E', -12, -8);
  s += L3(P, E, add(E, [-18, 0, 0]), 'dsh') + arc3(P, E, [-1, 0, 0], mul(fv, -1), 15, 'α', { lo: 1.4 });
  s += F3(P, E, fv, { in: true, c: 'u', l: 'F_n', lt: [14, -4], u: full ? 2 : undefined }) + (full ? F3(P, E, fv, { in: true, c: 'r', l: 'F_n', lt: [14, -4], s: 2, v: '5.32 kN', vd: [36, 18] }) : '');
  [0, 20, 50, 80].forEach(y => { s += L3(P, [0, y, -4], [0, y, -40], 'dsh'); });
  s += D.dim(...P([0, 0, -38]), ...P([0, 20, -38]), 'a', { off: 12 }) + D.dim(...P([0, 20, -38]), ...P([0, 50, -38]), 'b', { off: 12 }) + D.dim(...P([0, 50, -38]), ...P([0, 80, -38]), 'c', { off: 12 });
  if (full) {
    const rf = (p, v, l, s1, val, lt) => F3(P, p, v, { in: true, gap: 10, c: 'u', l, lt, s: 1, u: s1 }) + F3(P, p, v, { in: true, gap: 10, c: 'r', l, lt, s: s1, v: val, vd: [lt[0], lt[1] + 24] });
    s += rf(B, [0, 0, 12], 'F_{Bz}', 3, '5.12 kN', [-30, 4]) + rf(A, [0, 0, 12], 'F_{Az}', 3, '6.7 kN', [30, 4]);
    s += rf(B, [12, 0, 0], 'F_{Bx}', 4, '−3.75 kN', [6, -26]) + rf(A, [12, 0, 0], 'F_{Ax}', 4, '−1.25 kN', [6, -26]);
  }
  return s;
}

/* ---------- 任务实施：鼓轮轴 ---------- */
reg({
  id: 'e15-0', nav: '实施', short: '起重绞车鼓轮轴', no: '任务实施',
  tag: '任务五 · 任务描述与实施 · 图 1-5-1、图 1-5-22、图 1-5-23',
  title: '起重绞车鼓轮轴：求齿轮作用力和两轴承的约束力',
  orig: '有一起重绞车的鼓轮轴如图 1-5-1 所示。已知 W = 10 kN，b = c = 30 cm，a = 20 cm，大齿轮半径 R = 20 cm，在最高处 E 点受 $F_n$ 的作用，$F_n$ 与齿轮分度圆切线之夹角为 α = 20°，鼓轮半径 r = 10 cm，A、B 两端为深沟球轴承。试求齿轮作用力 $F_n$ 以及 A、B 两轴承受的压力。',
  given: 'W = 10 kN，a = 20 cm，b = c = 30 cm，R = 20 cm，r = 10 cm，α = 20°', ask: '$F_n$；轴承 A、B 的约束力',
  kp: ['t15-9', 't15-8', 't15-5', 't15-10'],
  sum: ['$F_n$ 及轴承约束力', '$F_n$ = 5.32 kN；$F_{Ax}$ = −1.25 kN，$F_{Az}$ = 6.7 kN，$F_{Bx}$ = −3.75 kN，$F_{Bz}$ = 5.12 kN'],
  variants: [{
    label: '解法一', ph: [0, 2, 3, 3, 4],
    kst: { 1: ['t15-9'], 2: ['t15-5', 't15-8'] },
    qz: { 2: ['哪个方程只含 $F_n$ 一个未知量？', ['$ΣM_y(F)=0$（对轴线取矩）', '$ΣF_z=0$', '$ΣM_x(F)=0$'], 0, '四个轴承力都与 y 轴相交，对 y 轴之矩为零。'] },
    svg: () => drum(1),
    steps: [
      ['读图', 'B 为原点，y 轴沿轴线。齿轮在 y = a 处，$F_n$ 作用于最高点 E，与切线（x 方向）成 α；重物挂在鼓轮 x = −r 一侧，y = a + b；A 在 y = a + b + c 处。'],
      ['受力分析', '取鼓轮轴。深沟球轴承按径向轴承处理，各有两个垂直于轴线的约束力：$F_{Ax}$、$F_{Az}$、$F_{Bx}$、$F_{Bz}$。连同 $F_n$ 共 5 个未知量，为空间任意力系。'],
      ['对 y 轴取矩求 $F_n$', '轴承力和 $F_nsinα$ 都与 y 轴相交，只有 $F_ncosα$（力臂 R）和 W（力臂 r）有矩：$$ΣM_y(F)=0：F_nRcosα-Wr=0$$$$F_n=#frac{Wr}{Rcosα}=#frac{10*10}{20cos20°}=5.32 #t{kN}$$'],
      ['求 $F_{Az}$、$F_{Bz}$', '$$ΣM_x(F)=0：F_{Az}(a+b+c)-W(a+b)-F_nasinα=0$$$$F_{Az}=#frac{10*50+5.32*20*sin20°}{80}=6.7 #t{kN}$$$$ΣF_z=0：F_{Bz}=F_nsinα+W-F_{Az}=5.12 #t{kN}$$'],
      ['求 $F_{Ax}$、$F_{Bx}$', '$$ΣM_z(F)=0：-F_{Ax}(a+b+c)-F_nacosα=0 ⇒ F_{Ax}=-1.25 #t{kN}$$$$ΣF_x=0：F_{Bx}=-F_{Ax}-F_ncosα=-3.75 #t{kN}$$负号表示实际指向与图中假设相反。']
    ]
  }, {
    label: '解法二（平面解法）', ph: [0, 3, 3, 3],
    kst: { 0: ['t15-10'] },
    qz: { 1: ['先看哪个投影图？', ['xz 面（垂直于轴线）', 'yz 面', 'xy 面'], 0, 'xz 面上四个轴承力都过轴心，对轴心取矩只含 $F_n$。'] },
    svg() {
      return D.g(pview(0, 20, 0, 0, 1)[0], { dl: '2,3' }) + D.g(pview(1, 20, 270, 0, 2)[0], { dl: '1,3' }) + D.g(pview(2, 20, 270, 280, 3)[0], { dl: '1,2' });
    },
    steps: [
      ['画受力投影图', '把轴上各力投影到 xz 面（侧视）、yz 面（主视）、xy 面（俯视），空间力系化为三个平面力系。'],
      ['xz 面', '平面任意力系。四个轴承力都过轴心，对轴心取矩：$$F_nRcosα-Wr=0 ⇒ F_n=5.32 #t{kN}$$'],
      ['yz 面', '平面平行力系：$$ΣM_B=0：F_{Az}(a+b+c)-W(a+b)-F_nasinα=0$$$$F_{Az}=6.7 #t{kN}，F_{Bz}=F_nsinα+W-F_{Az}=5.12 #t{kN}$$'],
      ['xy 面', '平面平行力系：$$ΣM_B=0：-F_{Ax}(a+b+c)-F_nacosα=0 ⇒ F_{Ax}=-1.25 #t{kN}$$$$ΣF_x=0：F_{Bx}=-F_{Ax}-F_ncosα=-3.75 #t{kN}$$']
    ]
  }],
  write: [['解：取鼓轮轴，轴承 A、B 各有两个约束力，受力如图。'], '$ΣM_y(F)=0：F_nRcosα-Wr=0，F_n=#frac{Wr}{Rcosα}=5.32 #t{kN}$', '$ΣM_x(F)=0：F_{Az}(a+b+c)-W(a+b)-F_nasinα=0，F_{Az}=6.7 #t{kN}$', '$ΣF_z=0：F_{Az}+F_{Bz}-F_nsinα-W=0，F_{Bz}=5.12 #t{kN}$', '$ΣM_z(F)=0：-F_{Ax}(a+b+c)-F_nacosα=0，F_{Ax}=-1.25 #t{kN}$', '$ΣF_x=0：F_{Ax}+F_{Bx}+F_ncosα=0，F_{Bx}=-3.75 #t{kN}$', ['答：$F_n$ = 5.32 kN；$F_{Ax}$ = −1.25 kN，$F_{Az}$ = 6.7 kN，$F_{Bx}$ = −3.75 kN，$F_{Bz}$ = 5.12 kN，负号表示与所设指向相反。轴承所受压力与约束力等值反向。']],
  rd: ['深沟球轴承只限制径向移动，每处两个分力。', '对轴线 y 取矩，四个轴承力全部消去。', '$F_nsinα$ 向下，作用在 y = a 处。', '', '$F_ncosα$ 沿 x 正向，作用在 y = a 处。', '', '轴承受的压力是约束力的反作用力。'],
  ans: '$F_n$ = 5.32 kN；$F_{Ax}$ = −1.25 kN，$F_{Az}$ = 6.7 kN，$F_{Bx}$ = −3.75 kN，$F_{Bz}$ = 5.12 kN。',
  pit: ['力矩正负按右手螺旋规则判断，$F_ncosα$ 对 z 轴之矩为负。', '负值表示实际指向与假设相反，不要改动已列的方程。']
});

/* ---------- 例 1-5-1 手柄 ---------- */
reg({
  id: 'e15-1', nav: '例1', short: '手柄上力对三轴之矩', no: '例 1-5-1',
  tag: '任务五 · 例 1-5-1 · 图 1-5-8', title: '手柄 ABCE 上的力 F 对 x、y、z 轴的矩',
  orig: '手柄 ABCE 在平面 Axy 内，在 D 处作用一个力 F，如图 1-5-8 所示，它在垂直于 y 轴的平面内，偏离铅直线的角度为 θ。如果 CD = a，杆 BC 平行于 x 轴，杆 CE 平行于 y 轴，AB 和 BC 的长度都等于 l。试求力 F 对 x、y 和 z 三轴的矩。',
  given: 'AB = BC = l，CD = a；F 在垂直于 y 轴的平面内，与铅直线成 θ', ask: '$M_x(F)$、$M_y(F)$、$M_z(F)$',
  kp: ['t15-4', 't15-5'],
  sum: ['F 对三轴之矩', '$M_x=-F(l+a)cosθ$，$M_y=-Flcosθ$，$M_z=-F(l+a)sinθ$'],
  variants: [{
    phn: ['读题', '分解力', '求力矩', '检查'], ph: [0, 1, 2, 2, 2],
    kst: { 1: ['t15-5'], 2: ['t15-4'] },
    qz: { 2: ['$F_x$ 对 x 轴之矩是多少？', ['0', '$F_x(l+a)$', '$F_xl$'], 0, '$F_x$ 与 x 轴平行，力对轴之矩为零。'] },
    svg() {
      const P = cam({ O: [90, 170], s: 1.3 }), th = 25, A = [0, 0, 0], B = [0, 100, 0], C = [-100, 100, 0], Dp = [-100, 150, 0], E = [-100, 185, 0], L = 80;
      const fx = [L * sd(th), 0, 0], fz = [0, 0, -L * cd(th)], fv = add(fx, fz);
      let s = ax3(P, [110, 245, 100]) + D.rod([P([0, -18, 0]), P(B), P(C), P(E)]) + pin3(P, A, { r: 4 }) + T3(P, A, 'A', -4, -12) + T3(P, B, 'B', 2, 24) + T3(P, C, 'C', -4, -12) + T3(P, Dp, 'D', 0, -14) + T3(P, E, 'E', 12, -12);
      s += N3(P, [0, 50, 0], 'l', 0, -8) + N3(P, [-50, 100, 0], 'l', -12, 0) + N3(P, [-100, 125, 0], 'a', 0, -10);
      s += L3(P, Dp, add(Dp, [0, 0, -L * 1.15]), 'dsh') + arc3(P, Dp, [0, 0, -1], fv, 34, 'θ');
      s += D.g(L3(P, add(Dp, fx), add(Dp, fv), 'dsh') + L3(P, add(Dp, fz), add(Dp, fv), 'dsh') + F3(P, Dp, fx, { c: 'g', dash: 1, l: 'F_x', ld: [-12, 4] }) + F3(P, Dp, fz, { c: 'g', dash: 1, l: 'F_z', ld: [18, 0] }), { s: 1 });
      s += F3(P, Dp, fv, { l: 'F', ld: [12, 10] });
      s += D.g(L3(P, Dp, [-100, 0, 0], 'dsh h') + N3(P, [-100, 40, 0], 'l + a', -14, 16, { c: 'r' }), { s: 2, u: 3 });
      s += D.g(L3(P, Dp, [0, 150, 0], 'dsh h') + N3(P, [-50, 150, 0], 'l', 8, 16, { c: 'r' }), { s: 3, u: 4 });
      s += D.g(L3(P, A, [0, 150, 0], 'dsh h') + N3(P, [0, 75, 0], 'l + a', 0, 18, { c: 'r' }), { s: 4 });
      return s;
    },
    steps: [
      ['读图', 'A 为原点。B(0, l, 0)，BC 平行于 x 轴且指向 x 负向，C(−l, l, 0)，D 在 CE 上，D(−l, l + a, 0)。F 在过 D、垂直于 y 轴的平面内，偏离铅直线 θ。'],
      ['分解力', '力臂不好直接求，把 F 沿坐标轴分解：$$F_x=Fsinθ，F_y=0，F_z=-Fcosθ$$由合力矩定理，F 对某轴之矩等于各分力对该轴之矩的代数和。'],
      ['对 x 轴', '$F_x$ 与 x 轴平行，矩为零。$F_z$ 到 x 轴的距离为 D 的 y 坐标 l + a，按右手螺旋规则为负：$$M_x(F)=-F_z(AB+CD)=-F(l+a)cosθ$$'],
      ['对 y 轴', '$F_x$ 过 D、平行于 x 轴，与 y 轴相交（D 的 z = 0），矩为零。$F_z$ 到 y 轴的距离为 BC = l：$$M_y(F)=-F_z·BC=-Flcosθ$$'],
      ['对 z 轴', '$F_z$ 与 z 轴平行，矩为零。$F_x$ 到 z 轴的距离为 l + a：$$M_z(F)=-F_x(AB+CD)=-F(l+a)sinθ$$可用 $M_z=xF_y-yF_x=0-(l+a)Fsinθ$ 核对。']
    ]
  }],
  write: [['解：将 F 分解为 $F_x=Fsinθ$、$F_z=Fcosθ$（向下）。'], '$M_x(F)=M_x(F_z)=-F_z(AB+CD)=-F(l+a)cosθ$', '$M_y(F)=M_y(F_z)=-F_z·BC=-Flcosθ$', '$M_z(F)=M_z(F_x)=-F_x(AB+CD)=-F(l+a)sinθ$'],
  rd: ['F 在垂直于 y 轴的平面内，没有 y 分量。', '$F_x$ 与 x 轴平行，只算 $F_z$。', '$F_x$ 与 y 轴相交，只算 $F_z$。', '$F_z$ 与 z 轴平行，只算 $F_x$。'],
  ans: '$M_x(F)=-F(l+a)cosθ$，$M_y(F)=-Flcosθ$，$M_z(F)=-F(l+a)sinθ$。',
  pit: ['力与轴平行或相交时，对该轴之矩为零。', '正负号按右手螺旋规则判断，或用 $M_x=yF_z-zF_y$ 等式核对。']
});

/* ---------- 例 1-5-2 起重杆 ---------- */
reg({
  id: 'e15-2', nav: '例2', short: '起重杆与两根绳', no: '例 1-5-2',
  tag: '任务五 · 例 1-5-2 · 图 1-5-14', title: '起重杆吊起重物：求杆的压力和两绳拉力',
  orig: '如图 1-5-14a 所示，用起重杆吊起重物。起重杆的 A 端用球铰链固定在地面上，而 B 端则用绳 CB 和 DB 拉住，两绳分别系在墙上，连线 CD 平行于 x 轴。已知：CE = EB = DE，θ = 30°，CDB 平面与水平面间的夹角 ∠EBF = 30°（图 1-5-14b），物重 W = 10 kN。如起重杆的重量不计，试求起重杆所受的压力和绳子的拉力。',
  given: 'CE = EB = DE，CD ∥ x 轴；θ = 30°，∠EBF = 30°；W = 10 kN', ask: '杆 AB 的压力 $F_A$，绳拉力 $F_1$、$F_2$',
  kp: ['t15-8', 't15-2', 't15-9'],
  sum: ['杆的压力和绳的拉力', '$F_1=F_2$ = 3.54 kN，$F_A$ = 8.66 kN（压）'],
  variants: [{
    ph: [0, 2, 3, 3, 4],
    kst: { 1: ['t15-9', 't15-8'], 2: ['t15-2'] },
    qz: { 1: ['A、B、绳和重物的力组成什么力系？', ['空间汇交力系（交于 B）', '空间平行力系', '空间任意力系'], 0, 'AB 是二力杆，$F_A$ 沿 AB 过 B；W、$F_1$、$F_2$ 也过 B。'] },
    vb: '0 20 470 352',
    svg() {
      const P = cam({ O: [130, 300], s: 165 }), A = [0, 0, 0], B = [0, 0.5, 0.866], E = [0, 0, 1.155], Fp = [0, 0, 0.866], C = [0.577, 0, 1.155], Dd = [-0.577, 0, 1.155];
      let s = ax3(P, [0.75, 0.95, 1.42]) + L3(P, C, Dd, 'ln') + L3(P, E, B, 'dsh') + L3(P, Fp, B, 'dsh');
      [C, Dd].forEach(p => { s += D.hatch(...P(add(p, [0.1, 0, 0])), ...P(add(p, [-0.1, 0, 0])), 1); });
      s += L3(P, B, C, 'rope') + L3(P, B, Dd, 'rope') + D.rod([P(A), P(B)]) + pin3(P, A) + D.hatch(...P([0, -0.12, 0]), ...P([0, 0.12, 0]), 1) + pin3(P, B, { r: 4 });
      s += L3(P, B, [0, 0.5, 0.62], 'rope') + `<rect x="${f(P([0, 0.5, 0.62])[0] - 12)}" y="${f(P([0, 0.5, 0.62])[1])}" width="24" height="20" class="body"/>` + F3(P, [0, 0.5, 0.5], [0, 0, -0.2], { l: 'W', ld: [14, 0] });
      s += arc3(P, A, [0, 0, 1], B, 0.28, 'θ') + arc3(P, B, [0, -1, 0], sub(E, B), 0.2, '30°', { lo: 1.7 });
      s += T3(P, A, 'A', -16, 6) + T3(P, B, 'B', 14, 2) + T3(P, C, 'C', -14, 4) + T3(P, Dd, 'D', 4, -12) + T3(P, E, 'E', -14, -4) + T3(P, Fp, 'F', -14, 4);
      const u1 = unit(sub(C, B)), u2 = unit(sub(Dd, B)), uA = unit(B);
      const fr = (p, u, l, g, ld, v, vd) => F3(P, p, u, { c: 'u', gap: g, l, ld, s: 1, u: 4 }) + F3(P, p, u, { c: 'r', gap: g, l, ld, s: 4, v, vd });
      s += fr(B, mul(u1, 0.3), 'F_1', 6, [6, 20], '3.54 kN', [-20, 30]) + fr(B, mul(u2, 0.3), 'F_2', 6, [16, 4], '3.54 kN', [44, -30]) + fr(A, mul(uA, 0.3), 'F_A', 10, [18, 8], '8.66 kN', [56, -24]);
      return s;
    },
    steps: [
      ['读图', '杆 AB 在 yz 面内，与 z 轴成 θ = 30°；A 为球铰。两绳系在墙上 C、D 两点，CD ∥ x 轴，E 为 CD 中点，EB 与水平线 BF 成 30°。'],
      ['受力分析', '取杆 AB 和重物。杆自重不计，只在 A、B 两端受力，是二力杆，$F_A$ 沿 AB。W、$F_1$、$F_2$、$F_A$ 交于 B，为空间汇交力系，三个方程解三个未知量。'],
      ['各力的投影', 'CE = EB = DE，∠CBE = ∠DBE = 45°。用二次投影：$F_1$ 先分为沿 x 的 $F_1sin45°$ 和沿 BE 的 $F_1cos45°$，后者在 yz 面内与水平成 30°，再投影到 y、z 轴。$F_A$ 与 z 轴成 30°。'],
      ['$ΣF_x=0$', '$$F_1sin45°-F_2sin45°=0 ⇒ F_1=F_2$$'],
      ['$ΣF_y=0$，$ΣF_z=0$', '$$F_Asin30°-F_1cos45°cos30°-F_2cos45°cos30°=0$$$$F_1cos45°sin30°+F_2cos45°sin30°+F_Acos30°-W=0$$解得 $F_1=F_2$ = 3.54 kN，$F_A$ = 8.66 kN，正值，杆 AB 受压。']
    ]
  }],
  write: [['解：取杆 AB 和重物，AB 为二力杆。各力汇交于 B，∠CBE = ∠DBE = 45°。'], '$ΣF_x=0：F_1sin45°-F_2sin45°=0$', '$ΣF_y=0：F_Asin30°-F_1cos45°cos30°-F_2cos45°cos30°=0$', '$ΣF_z=0：F_1cos45°sin30°+F_2cos45°sin30°+F_Acos30°-W=0$', ['解得 $F_1=F_2$ = 3.54 kN，$F_A$ = 8.66 kN。'], ['答：两绳拉力均为 3.54 kN，起重杆所受压力为 8.66 kN。']],
  rd: ['CE = EB = DE 说明两绳与 BE 都成 45°。', '', '$F_1cos45°$ 在 yz 面内，与水平成 30°，水平部分指向墙（y 负向）。', '', '', '$F_A$ 为正，所设方向正确，杆受压。'],
  ans: '$F_1=F_2$ = 3.54 kN，$F_A$ = 8.66 kN（杆 AB 受压）。',
  pit: ['绳的拉力先投影到 x 方向和 BE 方向，再把 BE 方向的分量投影到 y、z。']
});

/* ---------- 例 1-5-3 三轮小车 ---------- */
reg({
  id: 'e15-3', nav: '例3', short: '三轮小车', no: '例 1-5-3',
  tag: '任务五 · 例 1-5-3 · 图 1-5-15', title: '三轮小车静止时地面对车轮的约束力',
  orig: '图 1-5-15 所示的三轮小车，自重 W = 8 kN，作用于点 E，载荷 P = 10 kN，作用于点 C。求小车静止时地面对车轮的约束力。',
  given: 'W = 8 kN 作用于 E，P = 10 kN 作用于 C；尺寸见图', ask: '$F_A$、$F_B$、$F_D$',
  kp: ['t15-8', 't15-5'],
  sum: ['地面对车轮的约束力', '$F_D$ = 5.8 kN，$F_B$ = 7.77 kN，$F_A$ = 4.43 kN'],
  variants: [{
    ph: [0, 2, 3, 3, 4],
    kst: { 1: ['t15-8'], 2: ['t15-5'] },
    qz: { 2: ['先列哪个方程？', ['$ΣM_x(F)=0$，只含 $F_D$', '$ΣF_z=0$'], 0, 'A、B 都在 x 轴上，$F_A$、$F_B$ 对 x 轴之矩为零。'] },
    svg() {
      const P = cam({ O: [150, 200], s: 110, k: 0.9, ang: 30 }), A = [0, 0, 0], B = [1.2, 0, 0], Dd = [0.6, 2, 0], C = [0.8, 0.2, 0], E = [0.6, 1.2, 0];
      let s = '';
      [A, B, Dd].forEach(p => { const q = P(add(p, [0, 0, -0.17])); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${0.15 * 110}" class="body"/>` + D.pin(...q, { r: 3 }); });
      s += poly3(P, [A, B, Dd]) + ax3(P, [1.7, 2.5, 0.9]);
      s += D.dim(...P([1.2, 0, -0.55]), ...P([1.2, 2, -0.55]), '2 m', { off: 12 }) + D.dim(...P([0, 0, 0.8]), ...P([0, 1.2, 0.8]), '1.2 m', { off: -12 }) + L3(P, [0, 0, 0.05], [0, 0, 0.85], 'dsh') + L3(P, E, [0.6, 1.2, 0.85], 'dsh');
      s += L3(P, [0.8, 0, 0], C, 'dsh') + L3(P, [0.6, 0, 0], E, 'dsh') + L3(P, E, Dd, 'dsh');
      s += F3(P, C, [0, 0, 0.55], { in: true, l: 'P', lt: [-12, 4] }) + F3(P, E, [0, 0, 0.55], { in: true, l: 'W', lt: [-14, 4] });
      s += T3(P, A, 'A', -16, -6) + T3(P, B, 'B', -20, 0) + T3(P, Dd, 'D', 18, 18) + T3(P, C, 'C', 14, 18) + T3(P, E, 'E', 14, 18);
      const rf = (p, l, v, s1, ld) => F3(P, p, [0, 0, 0.5], { c: 'u', l, ld, s: 1, u: s1 }) + F3(P, p, [0, 0, 0.5], { c: 'r', l, ld, s: s1, v, vd: [ld[0] > 0 ? 50 : -50, -40] });
      s += rf(Dd, 'F_D', '5.8 kN', 2, [16, 6]) + rf(B, 'F_B', '7.77 kN', 3, [16, 6]) + rf(A, 'F_A', '4.43 kN', 4, [16, 6]);
      return s;
    },
    steps: [
      ['读图', '坐标原点在 A，x 轴沿 AB，z 轴铅直向上。各点坐标（m）：A(0, 0)，B(1.2, 0)，D(0.6, 2)，C(0.8, 0.2)，E(0.6, 1.2)。'],
      ['受力分析', '取小车。主动力 W、P 和地面约束力 $F_A$、$F_B$、$F_D$ 都铅直，组成空间平行力系，有 $ΣF_z=0$、$ΣM_x=0$、$ΣM_y=0$ 三个方程。'],
      ['$ΣM_x(F)=0$', '$F_A$、$F_B$ 作用在 x 轴上，矩为零；各力对 x 轴的力臂是 y 坐标：$$-0.2P-1.2W+2F_D=0$$$$F_D=#frac{0.2*10+1.2*8}{2}=5.8 #t{kN}$$'],
      ['$ΣM_y(F)=0$', '各力对 y 轴的力臂是 x 坐标，向下的力绕 y 轴为正：$$0.8P+0.6W-0.6F_D-1.2F_B=0$$$$F_B=#frac{8+4.8-3.48}{1.2}=7.77 #t{kN}$$'],
      ['$ΣF_z=0$', '$$-P-W+F_A+F_B+F_D=0$$$$F_A=18-5.8-7.77=4.43 #t{kN}$$']
    ]
  }],
  write: [['解：取小车，各力铅直，为空间平行力系。'], '$ΣM_x(F)=0：-0.2P-1.2W+2F_D=0，F_D=5.8 #t{kN}$', '$ΣM_y(F)=0：0.8P+0.6W-0.6F_D-1.2F_B=0，F_B=7.77 #t{kN}$', '$ΣF_z=0：-P-W+F_A+F_B+F_D=0，F_A=4.43 #t{kN}$', ['答：$F_A$ = 4.43 kN，$F_B$ = 7.77 kN，$F_D$ = 5.8 kN，均铅直向上。']],
  rd: ['', '对 x 轴取矩，力臂为各力作用点的 y 坐标。', '对 y 轴取矩，力臂为 x 坐标；按右手螺旋规则，向上的力在 x > 0 处绕 y 轴为负。', ''],
  ans: '$F_A$ = 4.43 kN，$F_B$ = 7.77 kN，$F_D$ = 5.8 kN（铅直向上）。',
  pit: ['力矩方程先选只含一个未知量的轴，避免联立。']
});

/* ---------- 例 1-5-4 长方板六杆 ---------- */
const PL = (() => { const a = 0.9, b = 1.3, t = 0.07; return { a, b, t, H: [0, 0, 0], E: [a, 0, 0], F: [a, b, 0], G: [0, b, 0], A: [a, 0, b], B: [a, b, b], C: [0, b, b], D: [0, 0, b] }; })();
reg({
  id: 'e15-4', nav: '例4', short: '六杆支承的长方板', no: '例 1-5-4',
  tag: '任务五 · 例 1-5-4 · 图 1-5-16', title: '均质长方板由六根直杆支承，求各杆内力',
  orig: '图 1-5-16 所示均质长方板由六根直杆支持于水平位置，直杆两端各用球铰链与板和地面连接，各直杆的重力忽略不计。板重为 W，在 A 处作用一水平力 F，且 F = 2W。求各杆的内力。',
  given: '板长 b、宽 a，杆高 b；板重 W，F = 2W 沿 y 方向作用于 A', ask: '六根杆的内力',
  kp: ['t15-8', 't15-4'],
  sum: ['六根杆的内力', '$F_1=F_4=F_5=0$，$F_2$ = 1.5W，$F_3=-2#sqrt{2}W$（压），$F_6=-#frac{W}{2}$（压）'],
  variants: [{
    ph: [0, 2, 3, 3, 3, 3, 3, 4],
    kst: { 1: ['t15-8'], 2: ['t15-4'] },
    qz: { 2: ['对 AB 轴取矩，哪些力的矩不为零？', ['只有 $F_6$ 和 W', '$F_1$、$F_6$ 和 W', '全部六个杆力'], 0, '$F_1$、$F_2$、$F_3$ 过 A，$F_4$、$F_5$ 过 B，F 与 AB 平行。'] },
    svg() {
      const P = cam({ O: [110, 330], s: 165, k: 0.75, ang: 35 }), { a, b, t, H, E, F, G, A, B, C } = PL, up = p => add(p, [0, 0, t]), Dp = PL.D;
      let s = ax3(P, [a + 0.45, b + 0.4, 0], { skip: 'z' }) + F3(P, up(Dp), [0, 0, 0.3], { c: 'ax', h: 9, w: 4, l: 'z', ld: [10, 2] });
      const rods = [[A, H, '1'], [A, E, '2'], [A, F, '3'], [B, F, '4'], [B, G, '5'], [C, G, '6']];
      s += L3(P, H, E, 'dsh') + L3(P, E, F, 'dsh') + L3(P, F, G, 'dsh') + L3(P, G, H, 'dsh');
      rods.forEach(([p, q]) => { s += D.bar(P(p), P(q)); });
      s += poly3(P, [up(A), up(B), up(PL.C), up(Dp)]) + poly3(P, [A, B, up(B), up(A)]) + poly3(P, [B, C, up(C), up(B)]);
      [H, E, F, G, A, B, C].forEach(p => { s += pin3(P, p, { r: 3.5 }); });
      s += T3(P, A, 'A', -16, 6) + T3(P, B, 'B', 14, 18) + T3(P, C, 'C', 16, 6) + T3(P, up(Dp), 'D', 14, -6) + T3(P, E, 'E', -14, 14) + T3(P, F, 'F', 4, 20) + T3(P, G, 'G', 16, 14) + T3(P, H, 'H', -16, -2);
      s += F3(P, up(A), [0, 0.45, 0], { in: true, l: 'F', lt: [-12, -8] }) + F3(P, up([a / 2, b / 2, b]), [0, 0, -0.42], { l: 'W', ld: [16, -2] });
      s += D.dim(...P([0, -0.25, b + t]), ...P([a, -0.25, b + t]), 'a', { off: -12 }) + D.dim(...P([0, 0, b + 0.3]), ...P([0, b, b + 0.3]), 'b', { off: -12 }) + D.dim(...P([0, b + 0.25, 0]), ...P([0, b + 0.25, b]), 'b', { off: -12 });
      const lds = [[-26, 4], [-14, 22], [12, 20], [-12, 22], [16, 16], [14, 10]];
      rods.forEach(([p, q], i) => { s += F3(P, p, mul(unit(sub(q, p)), 0.32), { c: 'u', gap: 5, h: 11, w: 4.5, l: 'F_' + (i + 1), ld: lds[i], s: 1 }); });
      [['A', 'B'], ['A', 'E'], ['A', 'C'], ['E', 'F'], ['F', 'G'], ['B', 'C']].forEach(([p, q], i) => { const u = unit(sub(PL[q], PL[p])); s += L3(P, sub(PL[p], mul(u, 0.25)), add(PL[q], mul(u, 0.25)), 'dsh h', { s: i + 2, u: i + 3 }); });
      return s;
    },
    steps: [
      ['读图', '板 ABCD 水平，沿 y 长 b、沿 x 宽 a；E、F、G、H 为地面上的铰。杆 2、4、6 铅直，高 b；杆 1、3、5 斜放。F = 2W 沿 y 方向作用于 A，W 作用于板中心。'],
      ['受力分析', '各杆两端球铰、不计自重，都是二力杆，设均受拉。板上 6 个未知量，空间任意力系 6 个方程。选轴取矩，使每个方程只含一个未知量。'],
      ['对 AB 轴取矩', '$F_1$、$F_2$、$F_3$ 过 A，$F_4$、$F_5$ 过 B，F 与 AB 平行，矩都为零：$$-F_6a-W#frac{a}{2}=0 ⇒ F_6=-#frac{W}{2}（压）$$'],
      ['对 AE 轴取矩', 'AE 铅直。$F_2$、$F_4$、$F_6$、W 与 AE 平行，过 A 的力与 AE 相交，只剩 $F_5$：$$F_5=0$$'],
      ['对 AC 轴取矩', 'AC 是板的对角线，W 作用于其中点，过 A、C 的力都与 AC 相交，$F_5=0$，只剩 $F_4$：$$F_4=0$$'],
      ['对 EF 轴取矩', '$F_1$ 只有水平分力 $#frac{a}{#sqrt{a^2+b^2}}F_1$ 有矩，力臂为 b：$$-W#frac{a}{2}-F_6a-F_1#frac{ab}{#sqrt{a^2+b^2}}=0$$代入 $F_6=-#frac{W}{2}$，得 $F_1=0$。'],
      ['对 FG 轴取矩', 'F 到 FG 的距离为 b，$F_3$、$F_4$、$F_5$、$F_6$ 与 FG 相交或平行：$$-W#frac{b}{2}+Fb-F_2b=0 ⇒ F_2=F-#frac{W}{2}=1.5W$$'],
      ['对 BC 轴取矩', '$$-W#frac{b}{2}-F_2b-F_3cos45°·b=0 ⇒ F_3=-2#sqrt{2}W（压）$$']
    ]
  }],
  write: [['解：取长方板，六杆均为二力杆，设受拉。'], '$ΣM_{AB}(F)=0：-F_6a-W#frac{a}{2}=0，F_6=-#frac{W}{2}$', '$ΣM_{AE}(F)=0：F_5=0$', '$ΣM_{AC}(F)=0：F_4=0$', '$ΣM_{EF}(F)=0：-W#frac{a}{2}-F_6a-F_1#frac{ab}{#sqrt{a^2+b^2}}=0，F_1=0$', '$ΣM_{FG}(F)=0：-W#frac{b}{2}+Fb-F_2b=0，F_2=1.5W$', '$ΣM_{BC}(F)=0：-W#frac{b}{2}-F_2b-F_3cos45°·b=0，F_3=-2#sqrt{2}W$', ['答：$F_1=F_4=F_5=0$，$F_2$ = 1.5W（拉），$F_3=-2#sqrt{2}W$（压），$F_6=-#frac{W}{2}$（压）。']],
  rd: ['设拉力，负值即受压。', '', '', '', '', '', '杆 3 在 AEF 面内与水平成 45°，铅直分力 $F_3cos45°$ 对 BC 的力臂为 b。', ''],
  ans: '$F_1=F_4=F_5=0$，$F_2$ = 1.5W，$F_3=-2#sqrt{2}W$（压），$F_6=-#frac{W}{2}$（压）。',
  pit: ['取矩轴可以是任一条棱边或对角线，不限于坐标轴。', '对棱边取矩时先规定轴的正向，再按右手螺旋规则定正负。']
});

/* ---------- 例 1-5-5 Z 形截面 ---------- */
reg({
  id: 'e15-5', nav: '例5', short: 'Z 形截面的形心', no: '例 1-5-5',
  tag: '任务五 · 例 1-5-5 · 图 1-5-19', title: '求 Z 形截面重心的位置',
  orig: '试求 Z 形截面重心的位置，其尺寸如图 1-5-19 所示。',
  given: '尺寸见图（单位 mm）', ask: '$x_C$、$y_C$',
  kp: ['t15-12', 't15-11'],
  sum: ['Z 形截面形心', '$x_C$ = 2 mm，$y_C$ = 27 mm'],
  variants: [{
    phn: ['读题', '分割图形', '求各部分', '代公式', '检查'], ph: [0, 1, 3],
    kst: { 1: ['t15-12'], 2: ['t15-11'] },
    svg() {
      const k = 4, X = x => 200 + x * k, Y = y => 260 - y * k, pts = [[-30, 50], [10, 50], [10, 10], [30, 10], [30, 0], [0, 0], [0, 40], [-30, 40]];
      let s = path2(pts.map(p => [X(p[0]), Y(p[1])]), 'body') + D.ln(X(0), Y(40), X(0), Y(50), 'dsh') + D.ln(X(0), Y(10), X(10), Y(10), 'dsh');
      s += D.arrow(X(0), Y(0), X(0), Y(64), { c: 'ax', h: 9, w: 4, l: 'y', lp: [X(0) + 12, Y(64)] }) + D.arrow(X(-36), Y(0), X(40), Y(0), { c: 'ax', h: 9, w: 4, l: 'x', lp: [X(40) + 10, Y(0) + 5] }) + D.txt(X(0) - 12, Y(0) + 20, 'O');
      s += D.note(X(10) - 4, Y(50) - 6, 'd', { a: 'end' }) + D.note(X(0) + 4, Y(40) + 14, 'c', { a: 'start' }) + D.note(X(0) + 4, Y(10) - 4, 'a', { a: 'start' }) + D.note(X(10) + 4, Y(10) - 4, 'b', { a: 'start' });
      s += D.dim(X(0), Y(50) - 20, X(10), Y(50) - 20, '10', { off: -10 }) + D.dim(X(-30), Y(0) + 34, X(0), Y(0) + 34, '30', { off: 12 }) + D.dim(X(0), Y(0) + 34, X(30), Y(0) + 34, '30', { off: 12 });
      s += D.dim(X(-30) - 20, Y(50), X(-30) - 20, Y(40), '10', { off: -12 }) + D.dim(X(-30) - 20, Y(40), X(-30) - 20, Y(10), '30', { off: -12 }) + D.dim(X(-30) - 20, Y(10), X(-30) - 20, Y(0), '10', { off: -12 });
      [[-15, 45, 'C_1'], [5, 30, 'C_2'], [15, 5, 'C_3']].forEach(([x, y, l]) => { s += D.g(`<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" class="kdot"/>` + D.txt(X(x) + 18, Y(y) + 6, l), { s: 1 }); });
      s += D.g(`<circle cx="${X(2)}" cy="${Y(27)}" r="5" class="kdot"/>` + D.txt(X(2) - 14, Y(27) + 4, 'C', 'pt', { style: 'fill:var(--res)' }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '截面由上翼缘、腹板、下翼缘组成，厚度都是 10 mm。坐标原点 O 在腹板左下角。'],
      ['分割图形', '用 ab、cd 两线分成三个矩形，形心和面积：$$x_1=-15，y_1=45，A_1=300 #t{mm}^2$$$$x_2=5，y_2=30，A_2=400 #t{mm}^2$$$$x_3=15，y_3=5，A_3=300 #t{mm}^2$$'],
      ['代入组合法公式', '$$x_C=#frac{x_1A_1+x_2A_2+x_3A_3}{A_1+A_2+A_3}=#frac{-4500+2000+4500}{1000}=2 #t{mm}$$$$y_C=#frac{y_1A_1+y_2A_2+y_3A_3}{A_1+A_2+A_3}=#frac{13500+12000+1500}{1000}=27 #t{mm}$$']
    ]
  }],
  write: [['解：用 ab、cd 分割为三个矩形。'], '$x_1=-15 #t{mm}，y_1=45 #t{mm}，A_1=300 #t{mm}^2$', '$x_2=5 #t{mm}，y_2=30 #t{mm}，A_2=400 #t{mm}^2$', '$x_3=15 #t{mm}，y_3=5 #t{mm}，A_3=300 #t{mm}^2$', '$x_C=#frac{ΣA_ix_i}{ΣA_i}=#frac{-4500+2000+4500}{1000}=2 #t{mm}$', '$y_C=#frac{ΣA_iy_i}{ΣA_i}=#frac{13500+12000+1500}{1000}=27 #t{mm}$'],
  rd: ['分割后的每块形心都要好求。', '上翼缘在 y 轴左侧，x 坐标为负。', '', '', '', ''],
  ans: '$x_C$ = 2 mm，$y_C$ = 27 mm。',
  pit: ['形心坐标带正负号代入。']
});

/* ---------- 思考题 1～8 ---------- */
const TH = [
  [1, '投影为何有代数量和矢量之分', '为什么力（矢量）在轴上的投影是代数量，而在平面上的投影为矢量？', ['t15-2', 't15-1'],
    ['力在平面上的投影是什么量？', ['矢量', '代数量'], 0, '平面内的方向有无穷多个，正负号表示不了。'],
    '轴上只有两个指向，投影用大小加正负号就能表示，是代数量。力在平面上的投影 $F_{xy}$ 在平面内可以指向任意方向，必须用大小和方向表示，是矢量。',
    '轴上的投影只有正、负两种指向，是代数量；平面上的投影在平面内有方向，是矢量。'],
  [2, '力对轴之矩何时为零', '在什么情况下力对轴之矩为零？如何判断力对轴之矩的正负号？', ['t15-4'],
    ['什么情况下力对轴之矩为零？', ['力与轴平行或相交（共面）', '力与轴垂直'], 0, '平行时 $F_{xy}=0$，相交时 d = 0。'],
    '力与轴平行（$F_{xy}=0$）或相交（d = 0），即力与轴在同一平面内时，力对该轴之矩为零。<br>正负号：从轴的正端看，力使物体逆时针转为正；或用右手螺旋规则，四指沿转向，拇指与轴正向一致为正。',
    '力与轴平行或相交（共面）时为零。从轴正端看逆时针为正、顺时针为负，也可用右手螺旋规则判断。'],
  [3, '三个投影面能否解九个未知量', '空间一般力系向三个相互垂直的坐标平面投影可以得到三个平面一般力系，每个平面一般力系有三个独立方程，这三个平面一般力系是否可以解九个未知量？', ['t15-10', 't15-8'],
    ['能解九个未知量吗？', ['不能，最多六个', '能'], 0, '九个方程中只有六个是独立的。'],
    '不能。xy 面的 $ΣF_x=0$ 与 xz 面的 $ΣF_x=0$ 是同一个方程，投影方程只有 $ΣF_x$、$ΣF_y$、$ΣF_z$ 三个；各面的力矩方程分别对应 $ΣM_x$、$ΣM_y$、$ΣM_z$。九个方程中独立的只有六个，最多解六个未知量。',
    '不能。三个平面力系的投影方程两两重复，独立方程只有六个，最多解六个未知量。'],
  [4, '怎样选取坐标轴', '解空间任意力系的平衡问题时，应怎样选取坐标轴使所列方程简单，便于求解？', ['t15-8', 't15-4'],
    ['坐标轴怎样取最好？', ['与尽量多的未知力平行或相交', '与已知力垂直'], 0, '与轴平行或相交的力对该轴之矩为零。'],
    '投影轴尽量与较多的未知力垂直，力矩轴尽量与较多的未知力平行或相交，使一个方程只含一个未知量。力矩轴不限于坐标轴，也可取物体的棱边、对角线等（见例 1-5-4）。',
    '投影轴与尽量多的未知力垂直，力矩轴与尽量多的未知力平行或相交，使每个方程只含一个未知量；力矩轴可任选。'],
  [5, '质量不同的均质物体重心', '两形状和大小均相同、但质量不同的均质物体，其重心位置是否相同？', ['t15-11'],
    ['重心位置是否相同？', ['相同', '不同'], 0, '均质物体的重心就是形心，只与形状尺寸有关。'],
    '相同。均质物体重心坐标 $x_C=#frac{ΣV_ix_i}{V}$，密度约掉，重心与形心重合，只取决于形状和尺寸。',
    '相同。均质物体的重心与形心重合，只取决于几何形状和尺寸。'],
  [6, '过重心切开是否等重', '将物体沿过重心的平面切开，两边是否等重？', ['t15-11', 't15-13'],
    ['两边一定等重吗？', ['不一定', '一定'], 0, '重心条件是两边重力对该平面之矩相等。'],
    '不一定。以切平面为 $x=0$，由 $ΣW_ix_i=Wx_C=0$ 只能得到两边重力对切平面之矩相等，不是重量相等。例如锤子在重心处切开，锤头一侧短而重，锤柄一侧长而轻。',
    '不一定。过重心切开，两边重力对切平面之矩相等，重量一般不相等。'],
  [7, '重心是否一定在物体内部', '物体的重心是否一定在物体的内部？', ['t15-11', 't15-13'],
    ['重心一定在物体内部吗？', ['不一定', '一定'], 0, '圆环的重心在环心，不在环上。'],
    '不一定。重心是重力合力作用线通过的点，可以在物体之外，例如圆环、空心球的重心在中心，角钢的重心在两肢之间的空处。',
    '不一定。如圆环、角钢的重心在物体以外。'],
  [8, '重心和形心何时重合', '重心和形心在什么时候重合？', ['t15-11'],
    ['重心和形心什么时候重合？', ['物体是均质的', '任何时候'], 0, '密度不均时，重心偏向密度大的一侧。'],
    '物体均质（密度处处相同）时重心与形心重合。密度不均匀时，重心偏向密度大的部分。',
    '物体均质时重心与形心重合。']
];
TH.forEach(([n, short, q, kps, qz, body, ans]) => reg({
  id: 'h15-' + n, nav: String(n), short, think: 1, no: `第 ${n} 题`,
  tag: `P74 · 第 ${n} 题 · 思考题`, title: q, orig: q, given: '', ask: '回答', kp: kps,
  sum: [short, ans],
  variants: [{ qz: { 0: qz }, kst: { 0: [kps[0]] }, steps: [['解答', body]] }],
  write: [['答：' + ans]], ans, pit: []
}));

/* ---------- 第 9 题 长方体上三个力 ---------- */
reg({
  id: 'h15-9', nav: '9', short: '三力的投影和力矩', no: '第 9 题',
  tag: 'P74 · 第 9 题 · 图 1-5-24', title: '求三个力在 x、y、z 轴上的投影及对三轴之矩',
  orig: '力系中，$F_1$ = 100 N，$F_2$ = 300 N，$F_3$ = 200 N，各力作用线的位置如图 1-5-24 所示。求此三力在 x、y、z 轴上的投影及对 x、y、z 轴之矩。',
  given: '$F_1$ = 100 N，$F_2$ = 300 N，$F_3$ = 200 N；长方体 200 mm × 300 mm × 100 mm', ask: '投影之和 $F_{Rx}$、$F_{Ry}$、$F_{Rz}$；对三轴之矩之和',
  kp: ['t15-1', 't15-2', 't15-5', 't15-3', 't15-6', 't15-7'],
  sum: ['投影和对轴之矩', '$F_{Rx}$ = −345.3 N，$F_{Ry}$ = 249.6 N，$F_{Rz}$ = 10.56 N；$M_x$ = −51.79 N·m，$M_y$ = −36.64 N·m，$M_z$ = 103.6 N·m'],
  variants: [{
    phn: ['读题', '求投影', '求力矩', '检查'], ph: [0, 1, 1, 2, 3],
    kst: { 1: ['t15-1'], 3: ['t15-5'], 4: ['t15-7'] },
    qz: { 3: ['$F_1$ 对 x 轴之矩是多少？', ['0', '100 × 0.1 N·m', '100 × 0.2 N·m'], 0, '$F_1$ 铅直，作用点 y = 0，与 x 轴相交。'] },
    svg() {
      const P = cam({ O: [120, 290], s: 0.9 }), P1 = [200, 0, 100], G = [0, 300, 0], K = [200, 300, 100];
      let s = box3(P, [0, 0, 0], [200, 300, 100]) + ax3(P, [300, 400, 190]) + T3(P, [0, 0, 0], 'O', -12, -6);
      s += F3(P, P1, [0, 0, 90], { l: 'F_1', ld: [-16, 6] }) + F3(P, P1, mul([-200, 300, 0], 1.22), { l: 'F_2', ld: [6, -10] }) + L3(P, K, G, 'dsh') + F3(P, G, mul([-200, 0, -100], 0.3), { l: 'F_3', ld: [10, -8] }) + L3(P, K, G, 'ln');
      s += D.dim(...P([200, 0, -30]), ...P([200, 300, -30]), '300', { off: 12 }) + D.dim(...P([200, 330, 0]), ...P([0, 330, 0]), '200', { off: -12 }) + D.dim(...P([230, 0, 0]), ...P([230, 0, 100]), '100', { off: 12 });
      s += D.g(F3(P, P1, [-0.55 * 166.4, 0, 0], { c: 'g', dash: 1, h: 10, w: 4, l: 'F_{2x}', ld: [-4, -12] }) + F3(P, P1, [0, 0.55 * 249.6, 0], { c: 'g', dash: 1, h: 10, w: 4, l: 'F_{2y}', ld: [4, 18] }) + F3(P, G, [-0.4 * 178.9, 0, 0], { c: 'g', dash: 1, h: 10, w: 4, l: 'F_{3x}', ld: [10, -8] }) + F3(P, G, [0, 0, -0.4 * 89.4], { c: 'g', dash: 1, h: 10, w: 4, l: 'F_{3z}', ld: [16, 6] }), { s: 1, u: 3 });
      s += D.g(dot3(P, P1) + dot3(P, G) + N3(P, P1, '(0.2, 0, 0.1)', -6, 22, { a: 'end', c: 'r' }) + N3(P, G, '(0, 0.3, 0)', 8, 22, { a: 'start', c: 'r' }), { s: 3 });
      return s;
    },
    steps: [
      ['读图', 'O 为长方体后左下角，x、y、z 方向边长为 200 mm、300 mm、100 mm。$F_1$ 铅直向上，作用于前左上角 (200, 0, 100)；$F_2$ 由该点沿顶面对角线；$F_3$ 沿右侧面对角线，过点 (0, 300, 0)。'],
      ['求各力投影', '$F_2$ 在顶面内，$F_3$ 在右侧面内，用方向余弦：$$F_{2x}=-300*#frac{200}{#sqrt{200^2+300^2}}=-166.4 #t{N}，F_{2y}=249.6 #t{N}$$$$F_{3x}=-200*#frac{200}{#sqrt{200^2+100^2}}=-178.9 #t{N}，F_{3z}=-89.4 #t{N}$$'],
      ['投影之和', '$$F_{Rx}=0-166.4-178.9=-345.3 #t{N}$$$$F_{Ry}=0+249.6+0=249.6 #t{N}$$$$F_{Rz}=100+0-89.4=10.56 #t{N}$$'],
      ['对三轴之矩', '$F_1$、$F_2$ 过 (0.2, 0, 0.1) m，$F_3$ 过 (0, 0.3, 0) m，用 $M_x=yF_z-zF_y$ 等：$$M_x=-0.1*249.6+0.3*(-89.4)=-51.79 #t{N·m}$$$$M_y=-0.2*100+0.1*(-166.4)=-36.64 #t{N·m}$$$$M_z=0.2*249.6-0.3*(-178.9)=103.6 #t{N·m}$$'],
      ['简化结果', '以上即力系向 O 简化的主矢和主矩的投影。$F′_R·M_O=(-345.3)(-51.79)+249.6*(-36.64)+10.56*103.6≠0$，二者不垂直，力系最终合成为力螺旋。']
    ]
  }],
  write: [['解：（1）投影'], '$F_{Rx}=-F_2#frac{200}{360.6}-F_3#frac{200}{223.6}=-166.4-178.9=-345.3 #t{N}$', '$F_{Ry}=F_2#frac{300}{360.6}=249.6 #t{N}$', '$F_{Rz}=F_1-F_3#frac{100}{223.6}=100-89.4=10.56 #t{N}$', ['（2）对轴之矩（$F_1$、$F_2$ 过 (0.2, 0, 0.1) m，$F_3$ 过 (0, 0.3, 0) m）'], '$M_x=-0.1*249.6+0.3*(-89.4)=-51.79 #t{N·m}$', '$M_y=-0.2*100+0.1*(-166.4)=-36.64 #t{N·m}$', '$M_z=0.2*249.6+0.3*178.9=103.6 #t{N·m}$'],
  rd: ['', '$F_2$ 指向 x 负向、y 正向。', '', '$F_3$ 指向 x 负向、z 负向。', '', '$F_1$ 与 x 轴相交；$F_2$ 的 $F_y$ 分量力臂为 z = 0.1 m。', '$F_3$ 过 y 轴上的点，对 y 轴之矩为零。', '$F_1$ 与 z 轴平行；$F_2$、$F_3$ 对 z 轴之矩都为正。'],
  ans: '$F_{Rx}$ = −345.3 N，$F_{Ry}$ = 249.6 N，$F_{Rz}$ = 10.56 N；$M_x$ = −51.79 N·m，$M_y$ = −36.64 N·m，$M_z$ = 103.6 N·m。',
  pit: ['单位 mm 要换成 m 再算力矩。', '作用点可取作用线上任一点，取在坐标轴上最省事。']
});

/* ---------- 第 10 题 水平圆盘 ---------- */
reg({
  id: 'h15-10', nav: '10', short: '圆盘边缘力对三轴之矩', no: '第 10 题',
  tag: 'P74 · 第 10 题 · 图 1-5-25', title: '水平圆盘外沿 C 处的力 F 对 x、y、z 轴之矩',
  orig: '水平圆盘的半径为 r，外沿 C 处作用有已知力 F。力 F 位于圆盘 C 处的平面内，且与 C 处圆盘切线夹角为 60°，其他尺寸如图 1-5-25 所示。求力 F 对 x、y、z 轴之矩。',
  given: '圆盘半径 r，盘面高 h；OC 与 y 轴方向成 30°；F 在 C 处铅直切平面内，与切线成 60°', ask: '$M_x(F)$、$M_y(F)$、$M_z(F)$',
  kp: ['t15-2', 't15-5', 't15-4'],
  sum: ['F 对三轴之矩', '$M_x=#frac{F}{4}(h-3r)$，$M_y=#frac{#sqrt{3}F}{4}(h+r)$，$M_z=-#frac{1}{2}Fr$'],
  variants: [{
    phn: ['读题', '分解力', '求力矩', '检查'], ph: [0, 1, 2, 2, 2],
    kst: { 1: ['t15-2'], 2: ['t15-5'], 4: ['t15-4'] },
    qz: { 4: ['对 z 轴之矩，哪个分力起作用？', ['沿切线的水平分力 F/2', '铅直分力', '两个都起作用'], 0, '铅直分力与 z 轴平行，矩为零。'] },
    svg() {
      const P = cam({ O: [130, 300], s: 120 }), h = 1.25, O = [0, 0, h], C = [0.5, Math.sqrt(3) / 2, h], t = [Math.sqrt(3) / 2, -0.5, 0], fd = [Math.sqrt(3) / 4, -0.25, -Math.sqrt(3) / 2];
      let s = ax3(P, [0.9, 1.4, 0], { skip: 'z' }) + cyl(P, [0, 0, -0.05], [0, 0, h - 0.08], 0.05) + cyl(P, [0, 0, h - 0.08], O, 1) + cyl(P, O, [0, 0, h + 0.75], 0.05) + F3(P, [0, 0, h + 0.75], [0, 0, 0.3], { c: 'ax', h: 9, w: 4, l: 'z', ld: [10, 2] });
      s += D.hatch(...P([0, -0.25, 0]), ...P([0, 0.25, 0]), 1) + D.hatch(...P([0, -0.2, h + 0.62]), ...P([0, 0.2, h + 0.62]), -1);
      s += L3(P, O, [0, 1.15, h], 'dsh') + L3(P, O, C, 'ln') + L3(P, sub(C, mul(t, 0.45)), add(C, mul(t, 0.45)), 'dsh') + arc3(P, O, [0, 1, 0], C, 0.4, '30°', { lo: 1.5 }) + N3(P, mul(add(O, C), 0.5), 'r', -4, 18);
      s += F3(P, C, mul(fd, 0.8), { in: true, l: 'F', lt: [12, -4] }) + arc3(P, C, mul(t, -1), mul(fd, -1), 0.22, '60°', { lo: 1.6 });
      s += D.g(F3(P, C, mul(t, 0.4), { c: 'g', dash: 1, h: 10, w: 4, l: 'F_{xy}', ld: [10, 16] }) + F3(P, C, [0, 0, -0.69], { c: 'g', dash: 1, h: 10, w: 4, l: 'F_z', ld: [16, 0] }), { s: 1 });
      s += T3(P, O, 'O', -10, -10) + T3(P, C, 'C', 16, 16) + T3(P, [0, 0, 0], 'A', 16, 18) + T3(P, [0, 0, h + 0.62], 'B', 16, 6) + D.dim(...P([0, -1.3, 0]), ...P([0, -1.3, h]), 'h', { off: 12 }) + L3(P, [0, -0.3, 0], [0, -1.4, 0], 'dsh') + L3(P, [0, -0.9, h], [0, -1.4, h], 'dsh');
      return s;
    },
    steps: [
      ['读图', 'A 为原点，O 在 A 正上方 h 处。OC = r，与 y 轴方向成 30°，故 $C(#frac{r}{2},#frac{#sqrt{3}r}{2},h)$。F 在 C 处的铅直切平面内，与切线成 60°，斜向下。'],
      ['二次投影', '先分为铅直分力 $F_z=-Fsin60°=-#frac{#sqrt{3}}{2}F$ 和沿切线的水平分力 $F_{xy}=Fcos60°=#frac{F}{2}$，再把 $F_{xy}$ 投影到 x、y 轴：$$F_x=#frac{F}{2}cos30°=#frac{#sqrt{3}}{4}F，F_y=-#frac{F}{2}sin30°=-#frac{F}{4}$$'],
      ['对 x 轴', '$$M_x(F)=yF_z-zF_y=#frac{#sqrt{3}r}{2}(-#frac{#sqrt{3}F}{2})-h(-#frac{F}{4})=#frac{F}{4}(h-3r)$$'],
      ['对 y 轴', '$$M_y(F)=zF_x-xF_z=h#frac{#sqrt{3}F}{4}-#frac{r}{2}(-#frac{#sqrt{3}F}{2})=#frac{#sqrt{3}F}{4}(h+r)$$'],
      ['对 z 轴', '$F_z$ 与 z 轴平行，矩为零。$F_{xy}$ 沿切线，力臂为 r，从 z 轴正端看为顺时针：$$M_z(F)=-F_{xy}r=-#frac{1}{2}Fr$$']
    ]
  }],
  write: [['解：C 点坐标 $(#frac{r}{2},#frac{#sqrt{3}r}{2},h)$。'], '$F_x=#frac{#sqrt{3}}{4}F，F_y=-#frac{F}{4}，F_z=-#frac{#sqrt{3}}{2}F$', '$M_x(F)=yF_z-zF_y=#frac{F}{4}(h-3r)$', '$M_y(F)=zF_x-xF_z=#frac{#sqrt{3}F}{4}(h+r)$', '$M_z(F)=xF_y-yF_x=-#frac{1}{2}Fr$'],
  rd: ['OC 与 y 轴成 30°，x 坐标 rsin30°，y 坐标 rcos30°。', '水平分力沿切线，与 x 轴成 30°。', '', '', '与 $-F_{xy}r$ 一致。'],
  ans: '$M_x(F)=#frac{F}{4}(h-3r)$，$M_y(F)=#frac{#sqrt{3}F}{4}(h+r)$，$M_z(F)=-#frac{1}{2}Fr$。',
  pit: ['F 与切线的夹角是 60°，水平分力是 Fcos60°，不是 Fsin60°。']
});

/* ---------- 第 11 题 空间构架 ---------- */
reg({
  id: 'h15-11', nav: '11', short: '三杆空间构架', no: '第 11 题',
  tag: 'P74 · 第 11 题 · 图 1-5-26', title: '三根无重直杆在 D 端球铰连接，求 A、B、C 处约束力',
  orig: '空间构架由三根无重直杆组成，在 D 端用球铰链连接，如图 1-5-26 所示。A、B、C 端则用球铰链固定在水平地板上。如果挂在 D 端的物体重 W = 10 kN，求铰链 A、B、C 处的约束力。',
  given: 'W = 10 kN；∠OAD = ∠OBD = 45°，OD 与 y 轴成 30°，CD 与 y 轴成 15°', ask: '$F_A$、$F_B$、$F_C$',
  kp: ['t15-8', 't15-2', 't15-9'],
  sum: ['A、B、C 处约束力', '$F_A=F_B$ = −26.39 kN（压），$F_C$ = 33.46 kN（拉）'],
  variants: [{
    ph: [0, 2, 3, 3, 4],
    kst: { 1: ['t15-9', 't15-8'], 2: ['t15-2'] },
    qz: { 1: ['D 点各力组成什么力系？', ['空间汇交力系', '空间平行力系'], 0, '三杆都是二力杆，杆力沿杆汇交于 D。'] },
    svg() {
      const P = cam({ O: [200, 200], s: 130, k: 0.9, ang: 70 }), A = [-1, 0, 0], B = [1, 0, 0], C = [0, -1, 0], Dd = [0, Math.sqrt(3) / 2, 0.5], O = [0, 0, 0];
      let s = poly3(P, [[1.35, -1.3, 0], [1.35, 1.45, 0], [-1.3, 1.45, 0], [-1.3, -1.3, 0]]) + ax3(P, [1.6, 1.75, 1]) + L3(P, A, B, 'dsh') + L3(P, C, O, 'dsh') + L3(P, O, Dd, 'dsh') + L3(P, Dd, [0, Math.sqrt(3) / 2, 0], 'dsh');
      [A, B, C].forEach(p => { s += D.bar(P(p), P(Dd)) + pin3(P, p, { r: 4 }); });
      s += pin3(P, Dd, { r: 4 }) + L3(P, Dd, add(Dd, [0, 0, -0.2]), 'rope') + `<rect x="${f(P(add(Dd, [0, 0, -0.2]))[0] - 11)}" y="${f(P(add(Dd, [0, 0, -0.2]))[1])}" width="22" height="18" class="body"/>` + F3(P, add(Dd, [0, 0, -0.33]), [0, 0, -0.2], { l: 'W', ld: [14, 0] });
      s += arc3(P, A, [1, 0, 0], sub(Dd, A), 0.28, '45°', { lo: 1.6 }) + arc3(P, B, [-1, 0, 0], sub(Dd, B), 0.28, '45°', { lo: 1.6 }) + arc3(P, C, [0, 1, 0], sub(Dd, C), 0.5, '15°', { lo: 1.3 }) + arc3(P, O, [0, 1, 0], Dd, 0.3, '30°', { lo: 1.6 });
      s += T3(P, A, 'A', -16, 0) + T3(P, B, 'B', -16, 8) + T3(P, C, 'C', -6, -12) + T3(P, Dd, 'D', 14, -12) + T3(P, O, 'O', -14, 18);
      const u = p => unit(sub(p, Dd)), rf = (p, l) => F3(P, Dd, mul(u(p), 0.42), { c: 'u', gap: 6, l, s: 1, u: 4 }) + F3(P, Dd, mul(u(p), 0.42), { c: 'r', gap: 6, l, s: 4 });
      s += rf(A, 'F_A') + rf(B, 'F_B') + rf(C, 'F_C') + resL(P([0, 0, 0])[0] + 70, 410, [['F_A = F_B', '−26.39 kN（压）'], ['F_C', '33.46 kN（拉）']], 4);
      return s;
    },
    steps: [
      ['读图', 'A、B 在 x 轴上，C 在 y 轴负向，D 在 yz 面内，OD 与 y 轴成 30°。OA ⊥ OD 且 ∠OAD = 45°，故 OA = OB = OD；CD 与 y 轴成 15°。'],
      ['受力分析', '取铰 D。三杆两端球铰、不计自重，都是二力杆，设受拉，杆力由 D 指向杆的另一端。W 与三杆力汇交于 D，为空间汇交力系。'],
      ['各力的投影', 'DA 与 x 轴成 45°。二次投影：$F_A$ 沿 x 的分量为 $-F_Acos45°$，在 yz 面内的分量 $F_Asin45°$ 沿 DO，再分到 y、z 轴：$-F_Acos45°cos30°$，$-F_Acos45°sin30°$。$F_C$ 在 yz 面内，与 y 轴成 15°。'],
      ['$ΣF_x=0$', '$$-F_Acos45°+F_Bcos45°=0 ⇒ F_A=F_B$$'],
      ['$ΣF_y=0$，$ΣF_z=0$', '$$-2F_Acos45°cos30°-F_Ccos15°=0$$$$-2F_Acos45°sin30°-F_Csin15°-W=0$$解得 $F_A=F_B$ = −26.39 kN（压），$F_C$ = 33.46 kN（拉）。']
    ]
  }],
  write: [['解：取铰 D，三杆均为二力杆，设受拉。'], '$ΣF_x=0：-F_Acos45°+F_Bcos45°=0$', '$ΣF_y=0：-F_Acos45°cos30°-F_Bcos45°cos30°-F_Ccos15°=0$', '$ΣF_z=0：-F_Acos45°sin30°-F_Bcos45°sin30°-F_Csin15°-W=0$', ['解得 $F_A=F_B$ = −26.39 kN，$F_C$ = 33.46 kN。'], ['答：A、B 处约束力 26.39 kN，杆 AD、BD 受压；C 处约束力 33.46 kN，杆 CD 受拉。']],
  rd: ['', '', 'DO 与 y 轴成 30°，指向 y、z 负向。', 'DC 指向 y、z 负向。', '', '负值表示受压。'],
  ans: '$F_A=F_B$ = −26.39 kN（压），$F_C$ = 33.46 kN（拉）。',
  pit: ['DA 与 x 轴成 45°，但与 y、z 轴的夹角要用二次投影求。']
});

/* ---------- 第 12、13 题 轴的通用画法 ---------- */
function shaft(P, parts, A, B, hr = 0.07, hw = 0.06) {
  let s = '';
  parts.forEach(([y1, y2, r]) => { s += cyl(P, [0, y1, 0], [0, y2, 0], r); });
  [A, B].forEach(p => { s += D.hatch(...P(add(p, [0, -hw, hr])), ...P(add(p, [0, hw, hr])), -1) + D.hatch(...P(add(p, [0, -hw, -hr])), ...P(add(p, [0, hw, -hr])), 1); });
  return s;
}
const resL = (x, y, L, st) => L.map(([l, v], i) => `<text x="${x}" y="${y + i * 26}" class="nt r" text-anchor="start" data-s="${st}">${lab(l)} = ${v}</text>`).join('');
const bear = (P, p, v, l, s1, val, lt) => F3(P, p, v, { in: true, gap: 10, c: 'u', l, lt, s: 1, u: s1 }) + F3(P, p, v, { in: true, gap: 10, c: 'r', l, lt, s: s1 });

/* ---------- 第 12 题 传动轴 ---------- */
reg({
  id: 'h15-12', nav: '12', short: '带轮传动轴', no: '第 12 题',
  tag: 'P74 · 第 12 题 · 图 1-5-27', title: '水平传动轴上两带轮：求带的拉力和轴承约束力',
  orig: '图 1-5-27 所示水平传动轴固连有两个轮 C 和 D，可绕 AB 轴转动，轮的半径各为 $r_1$ = 200 mm 和 $r_2$ = 250 mm，轮与轴承间的距离 a = b = 500 mm，两轮间的距离为 c = 1000 mm。套在轮 C 上的传动带是水平的，其拉力 $F_1=2F_2$ = 5000 N；套在轮 D 上的传动带与铅垂线成 α = 30° 角，其拉力为 $F_3=2F_4$。求在平衡情况下拉力 $F_3$ 和 $F_4$ 的值，并求由传动带拉力所引起的轴承约束力。',
  given: '$r_1$ = 200 mm，$r_2$ = 250 mm，a = b = 500 mm，c = 1000 mm；$F_1=2F_2$ = 5000 N；$F_3=2F_4$，α = 30°', ask: '$F_3$、$F_4$；轴承 A、B 的约束力',
  kp: ['t15-8', 't15-9', 't15-10', 't15-5'],
  sum: ['$F_3$、$F_4$ 及轴承约束力', '$F_3$ = 4 kN，$F_4$ = 2 kN；$F_{Ax}$ = −6.375 kN，$F_{Az}$ = 1.299 kN，$F_{Bx}$ = −4.125 kN，$F_{Bz}$ = 3.897 kN'],
  variants: [{
    ph: [0, 2, 3, 3, 3],
    kst: { 1: ['t15-9'], 2: ['t15-8'], 3: ['t15-10'] },
    qz: { 2: ['哪个方程只含 $F_3$、$F_4$？', ['$ΣM_y(F)=0$（对轴线取矩）', '$ΣF_x=0$'], 0, '轴承力与轴线相交，对 y 轴之矩为零。'] },
    svg() {
      const P = cam({ O: [70, 210], s: 150 }), A = [0, 0, 0], B = [0, 2, 0], yc = 0.5, yd = 1.5, r1 = 0.2, r2 = 0.25, bd = [sd(30), 0, -cd(30)];
      const p3 = [r2 * cd(30), yd, r2 * sd(30)], p4 = [-r2 * cd(30), yd, -r2 * sd(30)];
      let s = shaft(P, [[-0.15, 0.46, 0.03], [0.46, 0.54, r1], [0.54, 1.46, 0.03], [1.46, 1.54, r2], [1.54, 2.15, 0.03]], A, B);
      s += ax3(P, [0.5, 0, 0.45], { skip: 'y', at: [0, 0, 0.08] }) + F3(P, [0, 2.15, 0], [0, 0.2, 0], { c: 'ax', h: 9, w: 4, l: 'y', ld: [10, 4] }) + T3(P, A, 'A', -22, -14) + T3(P, B, 'B', 2, -26) + T3(P, [0, yc, r1], 'C', 14, -6) + T3(P, [0, yd, r2], 'D', 14, -6);
      s += F3(P, [0, yc, r1], [0.55, 0, 0], { l: 'F_2', ld: [-14, 10] }) + F3(P, [0, yc, -r1], [0.55, 0, 0], { l: 'F_1', ld: [-14, 10] }) + F3(P, p3, mul(bd, 0.5), { l: 'F_3', ld: [-16, 6] }) + F3(P, p4, mul(bd, 0.5), { l: 'F_4', ld: [-16, 6] });
      s += L3(P, add(p4, mul(bd, 0.5)), add(p4, [sd(30) * 0.5, 0, -0.62]), 'dsh') + arc3(P, add(p4, mul(bd, 0.5)), [0, 0, -1], bd, 0.08, 'α', { lo: 1.8 });
      [[0, 0.5, 'a'], [0.5, 1.5, 'c'], [1.5, 2, 'b']].forEach(([y1, y2, l]) => { s += D.dim(...P([0, y1, 0.5]), ...P([0, y2, 0.5]), l, { off: -12 }); });
      [0, 0.5, 1.5, 2].forEach(y => { s += L3(P, [0, y, 0.1], [0, y, 0.52], 'dsh'); });
      s += bear(P, A, [0, 0, 0.3], 'F_{Az}', 4, '', [-24, 4]) + bear(P, B, [0, 0, 0.3], 'F_{Bz}', 4, '', [24, 4]) + bear(P, A, [0.3, 0, 0], 'F_{Ax}', 3, '', [10, -10]) + bear(P, B, [0.3, 0, 0], 'F_{Bx}', 3, '', [10, -10]);
      s += resL(P([0, 0, 0])[0] - 10, 370, [['F_3', '4 kN'], ['F_4', '2 kN']], 2) + resL(P([0, 0, 0])[0] + 120, 370, [['F_{Ax}', '−6.375 kN'], ['F_{Bx}', '−4.125 kN']], 3) + resL(P([0, 0, 0])[0] + 270, 370, [['F_{Az}', '1.299 kN'], ['F_{Bz}', '3.897 kN']], 4);
      return s;
    },
    steps: [
      ['读图', 'A 为原点，y 轴沿轴线，z 轴铅直，x 轴水平指向读者。C 在 y = a = 0.5 m，D 在 y = a + c = 1.5 m，B 在 y = 2 m。轮 C 的带拉力沿 x 正向；轮 D 的带拉力指向斜下方，与铅垂线成 30°。'],
      ['受力分析', '取轴和两轮。A、B 为径向轴承，各有两个约束力 $F_{Ax}$、$F_{Az}$、$F_{Bx}$、$F_{Bz}$。另有 $F_3=2F_4$，未知量 5 个，空间任意力系中 $ΣF_y≡0$，余下 5 个方程。'],
      ['对轴线取矩', '轴承力都与 y 轴相交，只有带拉力有矩：$$ΣM_y(F)=0：(F_1-F_2)r_1-(F_3-F_4)r_2=0$$$$F_4=#frac{(5000-2500)*0.2}{0.25}=2000 #t{N}，F_3=4000 #t{N}$$'],
      ['x 方向（俯视）', '$$ΣM_z(F)=0：-(F_1+F_2)a-(F_3+F_4)sin30°(a+c)-F_{Bx}(a+b+c)=0$$$$F_{Bx}=-4125 #t{N}$$$$ΣF_x=0：F_{Ax}=-(F_1+F_2)-(F_3+F_4)sin30°-F_{Bx}=-6375 #t{N}$$'],
      ['z 方向（主视）', '$$ΣM_x(F)=0：-(F_3+F_4)cos30°(a+c)+F_{Bz}(a+b+c)=0$$$$F_{Bz}=3897 #t{N}$$$$ΣF_z=0：F_{Az}=(F_3+F_4)cos30°-F_{Bz}=1299 #t{N}$$']
    ]
  }],
  write: [['解：取轴和两轮，A、B 为径向轴承。'], '$ΣM_y(F)=0：(F_1-F_2)r_1-(F_3-F_4)r_2=0，F_4=2 #t{kN}，F_3=4 #t{kN}$', '$ΣM_z(F)=0：-(F_1+F_2)a-(F_3+F_4)sin30°(a+c)-F_{Bx}(a+b+c)=0，F_{Bx}=-4.125 #t{kN}$', '$ΣF_x=0：F_{Ax}+F_{Bx}+F_1+F_2+(F_3+F_4)sin30°=0，F_{Ax}=-6.375 #t{kN}$', '$ΣM_x(F)=0：-(F_3+F_4)cos30°(a+c)+F_{Bz}(a+b+c)=0，F_{Bz}=3.897 #t{kN}$', '$ΣF_z=0：F_{Az}+F_{Bz}-(F_3+F_4)cos30°=0，F_{Az}=1.299 #t{kN}$'],
  rd: ['', '代入 $F_3=2F_4$：$F_4r_2=(F_1-F_2)r_1$。', '负号：$F_{Bx}$ 实际指向 x 负向。', '', '', ''],
  ans: '$F_3$ = 4 kN，$F_4$ = 2 kN；$F_{Ax}$ = −6.375 kN，$F_{Az}$ = 1.299 kN，$F_{Bx}$ = −4.125 kN，$F_{Bz}$ = 3.897 kN。',
  pit: ['紧边、松边拉力对轴线的力矩转向相反，要相减。']
});

/* ---------- 第 13 题 变速箱中间轴 ---------- */
reg({
  id: 'h15-13', nav: '13', short: '变速箱中间轴', no: '第 13 题',
  tag: 'P74 · 第 13 题 · 图 1-5-28', title: '变速箱中间轴两齿轮：求圆周力和轴承约束力',
  orig: '如图 1-5-28 所示变速箱中间轴装有两直齿圆柱齿轮，其分度圆半径 $r_1$ = 100 mm，$r_2$ = 72 mm，啮合点分别在两齿轮的最高与最低位置，齿轮 1 上的圆周力 $F_{t1}$ = 1.58 kN，两齿轮的径向力与圆周力之间的关系为 $F_r=F_ttan20°$。试求当轴平衡时作用于齿轮 2 上的圆周力 $F_{t2}$ 与轴承 A、B 处的约束力。',
  given: '$r_1$ = 100 mm，$r_2$ = 72 mm；$F_{t1}$ = 1.58 kN；$F_r=F_ttan20°$；轴向尺寸 160 mm、200 mm、160 mm', ask: '$F_{t2}$；轴承 A、B 的约束力',
  kp: ['t15-8', 't15-9', 't15-10'],
  sum: ['$F_{t2}$ 及轴承约束力', '$F_{t2}$ = 2.19 kN；$F_{Ax}$ = −2.01 kN，$F_{Az}$ = 0.376 kN，$F_{Bx}$ = −1.77 kN，$F_{Bz}$ = −0.152 kN'],
  variants: [{
    ph: [0, 2, 3, 3, 3],
    kst: { 1: ['t15-9'], 2: ['t15-8'], 3: ['t15-10'] },
    qz: { 2: ['齿轮 1 的啮合点在最低点，齿轮 2 在最高点。$F_{t1}$、$F_{t2}$ 同向时对轴线的力矩转向如何？', ['相反', '相同'], 0, '两力在轴线的上、下两侧，同向时转向相反，才能平衡。'] },
    svg() {
      const P = cam({ O: [70, 200], s: 620 }), A = [0, 0, 0], B = [0, 0.52, 0], y2 = 0.16, y1 = 0.36, r1 = 0.1, r2 = 0.072, q1 = [0, y1, -r1], q2 = [0, y2, r2];
      let s = shaft(P, [[-0.05, 0.14, 0.015], [0.14, 0.18, r2], [0.18, 0.335, 0.015], [0.335, 0.385, r1], [0.385, 0.57, 0.015]], A, B, 0.025, 0.02);
      s += ax3(P, [0.13, 0, 0.13], { skip: 'y', at: [0, 0, 0.022] }) + F3(P, [0, 0.57, 0], [0, 0.05, 0], { c: 'ax', h: 9, w: 4, l: 'y', ld: [10, 4] }) + T3(P, A, 'A', -22, -14) + T3(P, B, 'B', 2, -26);
      s += F3(P, q1, [0.16, 0, 0], { l: 'F_{t1}', ld: [-10, 14] }) + F3(P, q1, [0, 0, 0.055], { l: 'F_{r1}', ld: [22, 6] }) + F3(P, q2, [0.16, 0, 0], { c: 'u', l: 'F_{t2}', ld: [-14, 10] }) + F3(P, q2, [0, 0, -0.045], { c: 'u', l: 'F_{r2}', ld: [22, 2] });
      [[0, y2, '160'], [y2, y1, '200'], [y1, 0.52, '160']].forEach(([a, b, l]) => { s += D.dim(...P([0, a, 0.15]), ...P([0, b, 0.15]), l, { off: -12 }); });
      [0, y2, y1, 0.52].forEach(y => { s += L3(P, [0, y, 0.03], [0, y, 0.16], 'dsh'); });
      s += bear(P, A, [0, 0, 0.08], 'F_{Az}', 4, '', [-24, 4]) + bear(P, B, [0, 0, 0.08], 'F_{Bz}', 4, '', [24, 4]) + bear(P, A, [0.08, 0, 0], 'F_{Ax}', 3, '', [10, -10]) + bear(P, B, [0.08, 0, 0], 'F_{Bx}', 3, '', [10, -10]);
      s += resL(P([0, 0, 0])[0] - 10, 330, [['F_{t2}', '2.19 kN']], 2) + resL(P([0, 0, 0])[0] + 110, 330, [['F_{Ax}', '−2.01 kN'], ['F_{Bx}', '−1.77 kN']], 3) + resL(P([0, 0, 0])[0] + 250, 330, [['F_{Az}', '0.376 kN'], ['F_{Bz}', '−0.152 kN']], 4);
      return s;
    },
    steps: [
      ['读图', 'A 为原点，y 轴沿轴线。齿轮 2（$r_2$ = 72 mm）在 y = 0.16 m，啮合点在最高处；齿轮 1（$r_1$ = 100 mm）在 y = 0.36 m，啮合点在最低处；B 在 y = 0.52 m。圆周力沿 x 正向，径向力指向轮心。'],
      ['受力分析', 'A、B 为径向轴承，各两个约束力。齿轮 1 的径向力：$$F_{r1}=F_{t1}tan20°=0.575 #t{kN}（向上）$$齿轮 2 的径向力 $F_{r2}=F_{t2}tan20°$，向下。'],
      ['对轴线取矩', '$$ΣM_y(F)=0：F_{t2}r_2-F_{t1}r_1=0$$$$F_{t2}=#frac{1.58*100}{72}=2.19 #t{kN}，F_{r2}=0.799 #t{kN}$$'],
      ['x 方向（俯视）', '$$ΣM_z(F)=0：-0.16F_{t2}-0.36F_{t1}-0.52F_{Bx}=0 ⇒ F_{Bx}=-1.77 #t{kN}$$$$ΣF_x=0：F_{Ax}=-F_{t1}-F_{t2}-F_{Bx}=-2.01 #t{kN}$$'],
      ['z 方向（主视）', '$$ΣM_x(F)=0：-0.16F_{r2}+0.36F_{r1}+0.52F_{Bz}=0 ⇒ F_{Bz}=-0.152 #t{kN}$$$$ΣF_z=0：F_{Az}=F_{r2}-F_{r1}-F_{Bz}=0.376 #t{kN}$$']
    ]
  }],
  write: [['解：取中间轴，A、B 为径向轴承。$F_{r1}=F_{t1}tan20°=0.575 #t{kN}$。'], '$ΣM_y(F)=0：F_{t2}r_2-F_{t1}r_1=0，F_{t2}=2.19 #t{kN}，F_{r2}=0.799 #t{kN}$', '$ΣM_z(F)=0：-0.16F_{t2}-0.36F_{t1}-0.52F_{Bx}=0，F_{Bx}=-1.77 #t{kN}$', '$ΣF_x=0：F_{Ax}+F_{Bx}+F_{t1}+F_{t2}=0，F_{Ax}=-2.01 #t{kN}$', '$ΣM_x(F)=0：-0.16F_{r2}+0.36F_{r1}+0.52F_{Bz}=0，F_{Bz}=-0.152 #t{kN}$', '$ΣF_z=0：F_{Az}+F_{Bz}+F_{r1}-F_{r2}=0，F_{Az}=0.376 #t{kN}$'],
  rd: ['径向力指向轮心：最低点向上，最高点向下。', '', '', '', '', ''],
  ans: '$F_{t2}$ = 2.19 kN；$F_{Ax}$ = −2.01 kN，$F_{Az}$ = 0.376 kN，$F_{Bx}$ = −1.77 kN，$F_{Bz}$ = −0.152 kN。',
  pit: ['径向力指向轮心，最低点的径向力向上，最高点的向下。', '轴向尺寸单位 mm 换成 m。']
});

/* ---------- 第 14 题 形心 ---------- */
const sec = (pts, k, ox, oy) => path2(pts.map(p => [ox + p[0] * k, oy - p[1] * k]), 'body');
reg({
  id: 'h15-14', nav: '14', short: '两个截面的形心', no: '第 14 题',
  tag: 'P75 · 第 14 题 · 图 1-5-29', title: '求图示 T 形和槽形截面的形心位置',
  orig: '试求图 1-5-29 所示各图形的形心位置，设 O 点为坐标原点，图中尺寸单位为 cm。',
  given: '尺寸单位 cm，O 为原点', ask: '形心坐标 $(x_C, y_C)$',
  kp: ['t15-12', 't15-11'],
  sum: ['形心位置', 'a）(0, −4 cm)；b）(3.18 cm, 5 cm)'],
  variants: [{
    label: 'a', phn: ['读题', '分割图形', '代公式', '检查'], ph: [0, 1, 2],
    kst: { 0: ['t15-12'] },
    qz: { 0: ['$x_C$ 等于多少？', ['0（y 轴是对称轴）', '需要计算'], 0, '图形关于过 O 的铅直线对称。'] },
    svg() {
      const k = 16, ox = 200, oy = 60;
      let s = sec([[-5, 0], [5, 0], [5, -2], [1, -2], [1, -12], [-1, -12], [-1, -2], [-5, -2]], k, ox, oy) + D.ln(ox - k, oy + 2 * k, ox + k, oy + 2 * k, 'dsh');
      s += D.arrow(ox, oy + 13 * k, ox, oy - 64, { c: 'ax', h: 9, w: 4, l: 'y', lp: [ox + 12, oy - 66] }) + D.arrow(ox - 7 * k, oy, ox + 8 * k, oy, { c: 'ax', h: 9, w: 4, l: 'x', lp: [ox + 8 * k + 10, oy + 5] }) + D.txt(ox + 14, oy - 8, 'O');
      s += D.dim(ox - 5 * k, oy - 34, ox + 5 * k, oy - 34, '10', { off: -10 }) + D.dim(ox + 7 * k, oy, ox + 7 * k, oy + 2 * k, '2', { off: -12 }) + D.dim(ox + 7 * k, oy + 2 * k, ox + 7 * k, oy + 12 * k, '10', { off: -12 }) + D.dim(ox - k, oy + 12 * k + 20, ox + k, oy + 12 * k + 20, '2', { off: 14 });
      s += D.g(`<circle cx="${ox}" cy="${oy + k}" r="3.5" class="kdot"/>` + D.txt(ox - 22, oy + k + 6, 'C_1') + `<circle cx="${ox}" cy="${oy + 7 * k}" r="3.5" class="kdot"/>` + D.txt(ox - 24, oy + 7 * k + 6, 'C_2'), { s: 1 });
      s += D.g(`<circle cx="${ox}" cy="${oy + 4 * k}" r="5" class="kdot"/>` + D.txt(ox + 16, oy + 4 * k + 6, 'C', 'pt', { style: 'fill:var(--res)' }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', 'T 形截面：翼缘 10 cm × 2 cm，腹板 2 cm × 10 cm。O 在翼缘上边中点，图形关于 y 轴对称，$x_C=0$。'],
      ['分割', '分为翼缘和腹板两个矩形：$$A_1=10*2=20 #t{cm}^2，y_1=-1 #t{cm}$$$$A_2=2*10=20 #t{cm}^2，y_2=-2-5=-7 #t{cm}$$'],
      ['代公式', '$$y_C=#frac{A_1y_1+A_2y_2}{A_1+A_2}=#frac{20*(-1)+20*(-7)}{40}=-4 #t{cm}$$']
    ],
    write: [['解：y 轴为对称轴，$x_C=0$。'], '$A_1=20 #t{cm}^2，y_1=-1 #t{cm}；A_2=20 #t{cm}^2，y_2=-7 #t{cm}$', '$y_C=#frac{20*(-1)+20*(-7)}{40}=-4 #t{cm}$', ['答：形心坐标为 (0, −4 cm)。']],
    ans: '(0, −4 cm)'
  }, {
    label: 'b', phn: ['读题', '分割图形', '代公式', '检查'], ph: [0, 1, 2],
    kst: { 1: ['t15-12'] },
    qz: { 1: ['槽口怎样处理最简单？', ['大矩形减去挖掉的矩形（负面积）', '分成三个矩形相加'], 0, '两种都对，负面积法只有两块。'] },
    svg() {
      const k = 22, ox = 120, oy = 270;
      let s = sec([[0, 0], [8, 0], [8, 2], [2, 2], [2, 8], [8, 8], [8, 10], [0, 10]], k, ox, oy) + `<rect x="${ox + 2 * k}" y="${oy - 8 * k}" width="${6 * k}" height="${6 * k}" class="dsh"/>`;
      s += D.ln(ox - 14, oy - 5 * k, ox + 9 * k, oy - 5 * k, 'dd') + `<circle cx="${ox}" cy="${oy}" r="4" class="inkf"/>` + D.txt(ox - 16, oy + 4, 'O');
      s += D.dim(ox, oy + 26, ox + 8 * k, oy + 26, '8', { off: 12 }) + D.dim(ox + 10 * k, oy, ox + 10 * k, oy - 10 * k, '10', { off: 12 }) + D.dim(ox + 8.6 * k, oy - 10 * k, ox + 8.6 * k, oy - 8 * k, '2', { off: -10 }) + D.dim(ox + 8.6 * k, oy - 2 * k, ox + 8.6 * k, oy, '2', { off: -10 }) + D.dim(ox, oy - 5.6 * k, ox + 2 * k, oy - 5.6 * k, '2', { off: -10 });
      s += D.g(`<circle cx="${ox + 4 * k}" cy="${oy - 5 * k}" r="3.5" class="kdot"/>` + D.txt(ox + 4 * k, oy - 5 * k - 10, 'C_1') + `<circle cx="${ox + 5 * k}" cy="${oy - 5 * k}" r="3.5" class="kdot"/>` + D.txt(ox + 5 * k + 4, oy - 5 * k + 22, 'C_2'), { s: 1 });
      s += D.g(`<circle cx="${f(ox + 3.18 * k)}" cy="${oy - 5 * k}" r="5" class="kdot"/>` + D.txt(ox + 3.18 * k - 6, oy - 5 * k + 22, 'C', 'pt', { style: 'fill:var(--res)' }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '槽形截面外轮廓 8 cm × 10 cm，壁厚 2 cm，槽口向右。O 在左下角，图形关于 y = 5 cm 的水平线对称，$y_C$ = 5 cm。'],
      ['负面积法', '看成 8 × 10 的矩形挖去 6 × 6 的矩形：$$A_1=80 #t{cm}^2，x_1=4 #t{cm}$$$$A_2=-36 #t{cm}^2，x_2=2+3=5 #t{cm}$$'],
      ['代公式', '$$x_C=#frac{A_1x_1+A_2x_2}{A_1+A_2}=#frac{80*4-36*5}{80-36}=3.18 #t{cm}$$']
    ],
    write: [['解：图形关于 y = 5 cm 对称，$y_C$ = 5 cm。用负面积法：'], '$A_1=80 #t{cm}^2，x_1=4 #t{cm}；A_2=-36 #t{cm}^2，x_2=5 #t{cm}$', '$x_C=#frac{80*4-36*5}{80-36}=3.18 #t{cm}$', ['答：形心坐标为 (3.18 cm, 5 cm)。']],
    ans: '(3.18 cm, 5 cm)'
  }],
  ans: 'a）(0, −4 cm)；b）(3.18 cm, 5 cm)。',
  pit: ['挖去部分的面积取负值，形心坐标照常取正负号。', '题图尺寸单位为 cm。']
});

/* ---------- 第 15 题 简捷法求形心 ---------- */
reg({
  id: 'h15-15', nav: '15', short: '简捷法求形心', no: '第 15 题',
  tag: 'P75 · 第 15 题 · 图 1-5-30', title: '以简捷的方法确定图示图形形心的坐标',
  orig: '试以简捷的方法确定图 1-5-30 所示图形形心的坐标。',
  given: '尺寸见图', ask: '形心坐标 $(x_C, y_C)$',
  kp: ['t15-12'],
  sum: ['形心坐标', 'a）$(#frac{5}{6}a,#frac{5}{6}a)$；b）$(#frac{5}{6}a, a)$'],
  variants: [{
    label: 'a', phn: ['读题', '分割图形', '代公式', '检查'], ph: [0, 1, 2],
    kst: { 1: ['t15-12'] },
    qz: { 1: ['最简捷的算法是？', ['2a × 2a 正方形减去右上角 a × a 正方形', '分成三个小正方形相加'], 0, '负面积法两块即可，再用对称性。'] },
    svg() {
      const k = 90, ox = 80, oy = 230;
      let s = path2([[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]].map(p => [ox + p[0] * k, oy - p[1] * k]), 'body') + `<rect x="${ox + k}" y="${oy - 2 * k}" width="${k}" height="${k}" class="dsh"/>`;
      s += D.ln(ox - 10, oy + 10, ox + 2.1 * k, oy - 2.1 * k, 'dd') + D.arrow(ox, oy, ox, oy - 2 * k - 30, { c: 'ax', h: 9, w: 4, l: 'y', lp: [ox + 12, oy - 2 * k - 34] }) + D.arrow(ox, oy, ox + 2 * k + 30, oy, { c: 'ax', h: 9, w: 4, l: 'x', lp: [ox + 2 * k + 40, oy + 5] }) + D.txt(ox - 14, oy + 18, 'O');
      s += D.dim(ox, oy + 26, ox + k, oy + 26, 'a', { off: 12 }) + D.dim(ox + k, oy + 26, ox + 2 * k, oy + 26, 'a', { off: 12 }) + D.dim(ox - 26, oy, ox - 26, oy - k, 'a', { off: -12 }) + D.dim(ox - 26, oy - k, ox - 26, oy - 2 * k, 'a', { off: -12 });
      s += D.g(`<circle cx="${ox + 1.5 * k}" cy="${oy - 1.5 * k}" r="3.5" class="kdot"/>` + D.txt(ox + 1.5 * k + 20, oy - 1.5 * k + 6, 'C_2'), { s: 1 });
      s += D.g(`<circle cx="${f(ox + 5 / 6 * k)}" cy="${f(oy - 5 / 6 * k)}" r="5" class="kdot"/>` + D.txt(ox + 5 / 6 * k + 16, oy - 5 / 6 * k + 18, 'C', 'pt', { style: 'fill:var(--res)' }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '边长 2a 的正方形去掉右上角边长 a 的正方形，剩下 L 形。图形关于直线 y = x 对称，$x_C=y_C$。'],
      ['负面积法', '$$A_1=4a^2，x_1=a$$$$A_2=-a^2，x_2=1.5a$$'],
      ['代公式', '$$x_C=#frac{4a^2*a-a^2*1.5a}{4a^2-a^2}=#frac{5}{6}a=0.83a$$由对称性 $y_C=x_C=#frac{5}{6}a$。']
    ],
    write: [['解：图形关于 y = x 对称，$x_C=y_C$。负面积法：'], '$x_C=#frac{4a^2*a-a^2*1.5a}{4a^2-a^2}=#frac{5}{6}a$', ['答：形心坐标为 $(#frac{5}{6}a,#frac{5}{6}a)$，约 (0.83a, 0.83a)。']],
    ans: '$(#frac{5}{6}a,#frac{5}{6}a)$'
  }, {
    label: 'b', phn: ['读题', '分割图形', '代公式', '检查'], ph: [0, 1, 2],
    kst: { 0: ['t15-12'] },
    qz: { 0: ['$y_C$ 等于多少？', ['a（缺口关于 y = a 对称）', '需要计算'], 0, '外正方形和缺口都关于 y = a 对称。'] },
    svg() {
      const k = 90, ox = 80, oy = 230;
      let s = path2([[0, 0], [2, 0], [2, 0.5], [1, 0.5], [1, 1.5], [2, 1.5], [2, 2], [0, 2]].map(p => [ox + p[0] * k, oy - p[1] * k]), 'body') + `<rect x="${ox + k}" y="${oy - 1.5 * k}" width="${k}" height="${k}" class="dsh"/>`;
      s += D.ln(ox - 10, oy - k, ox + 2.1 * k, oy - k, 'dd') + D.arrow(ox, oy, ox, oy - 2 * k - 30, { c: 'ax', h: 9, w: 4, l: 'y', lp: [ox + 12, oy - 2 * k - 34] }) + D.arrow(ox, oy, ox + 2 * k + 40, oy, { c: 'ax', h: 9, w: 4, l: 'x', lp: [ox + 2 * k + 50, oy + 5] }) + D.txt(ox - 14, oy + 18, 'O');
      s += D.dim(ox, oy + 26, ox + 2 * k, oy + 26, '2a', { off: 12 }) + D.dim(ox - 26, oy, ox - 26, oy - 2 * k, '2a', { off: -12 }) + D.dim(ox + k, oy - 1.5 * k + 16, ox + 2 * k, oy - 1.5 * k + 16, 'a', { off: 12 }) + D.dim(ox + 2 * k + 22, oy, ox + 2 * k + 22, oy - 0.5 * k, 'a/2', { off: -20 }) + D.dim(ox + 2 * k + 22, oy - 0.5 * k, ox + 2 * k + 22, oy - 1.5 * k, 'a', { off: -14 });
      s += D.g(`<circle cx="${ox + 1.5 * k}" cy="${oy - k}" r="3.5" class="kdot"/>` + D.txt(ox + 1.5 * k + 22, oy - k + 22, 'C_2'), { s: 1 });
      s += D.g(`<circle cx="${f(ox + 5 / 6 * k)}" cy="${oy - k}" r="5" class="kdot"/>` + D.txt(ox + 5 / 6 * k - 4, oy - k - 12, 'C', 'pt', { style: 'fill:var(--res)' }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '边长 2a 的正方形，右侧挖去 a × a 的缺口，缺口下边距底边 a/2，上边距顶边 a/2。正方形和缺口都关于直线 y = a 对称，$y_C=a$。'],
      ['负面积法', '$$A_1=4a^2，x_1=a$$$$A_2=-a^2，x_2=1.5a$$'],
      ['代公式', '$$x_C=#frac{4a^2*a-a^2*1.5a}{4a^2-a^2}=#frac{5}{6}a$$']
    ],
    write: [['解：图形关于 y = a 对称，$y_C=a$。负面积法：'], '$x_C=#frac{4a^2*a-a^2*1.5a}{4a^2-a^2}=#frac{5}{6}a$', ['答：形心坐标为 $(#frac{5}{6}a, a)$。']],
    ans: '$(#frac{5}{6}a, a)$'
  }],
  ans: 'a）$(#frac{5}{6}a,#frac{5}{6}a)$；b）$(#frac{5}{6}a, a)$。',
  pit: ['先找对称轴，能少算一个坐标。']
});

PROBS.filter(p => /^[eh]15-/.test(p.id)).forEach(p => p.variants.forEach(v => { if (v.svg) { const g = v.svg; v.svg = P => declutter(g(P)); } }));
})();
