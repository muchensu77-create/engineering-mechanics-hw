/* ================= 模块二 任务三 点的合成运动：知识点、例题、作业 ================= */
(() => {
taskDesc('t23', '同一点相对不同参考系的运动一般不同。选定动点、动系后，绝对运动是相对运动与牵连运动的合成：$v_a=v_e+v_r$；牵连运动为平移时 $a_a=a_e+a_r$，为定轴转动时还有科氏加速度 $a_C$。');

/* ---------- 局部工具 ---------- */
const PHN = ['读题', '一点两系', '三种运动', '速度分析', '加速度分析'];
const sp = (p, v) => [p[0] + v[0], p[1] - v[1]];                       // 屏幕点 + 数学矢量
const vm = (p, q) => [q[0] - p[0], p[1] - q[1]];                       // 屏幕两点 → 数学矢量
const add = (...a) => a.reduce((s, b) => [s[0] + b[0], s[1] + b[1]], [0, 0]);
const mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const crs = (a, b) => a[0] * b[1] - a[1] * b[0];
const rot = a => [-a[1], a[0]];                                         // 逆时针转 90°
const unit = a => mul(a, 1 / (Math.hypot(a[0], a[1]) || 1));
const dirv = (deg, L = 1) => [L * Math.cos(deg * RAD), L * Math.sin(deg * RAD)];
const ang = a => Math.atan2(a[1], a[0]) / RAD;
const mag = a => Math.hypot(a[0], a[1]);
const n2 = v => (Math.round(v * 100) / 100).toFixed(2), n3 = v => (Math.round(v * 1000) / 1000).toFixed(3);
const n0 = v => String(Math.round(v));
const deg = v => Math.round(v) + '°';
// 一阶、二阶导数（中心差分）
const der = (fn, x, h = 1e-4) => [(fn(x + h) - fn(x - h)) / (2 * h), (fn(x + h) - 2 * fn(x) + fn(x - h)) / (h * h)];
// 从屏幕点 p 画数学矢量 v；o.ld 标签离箭头尖的距离，o.dx/o.dy 微调
function vec(p, v, o = {}) {
  const L = mag(v); if (L < 5) return '';
  const e = sp(p, v), u = [v[0] / L, -v[1] / L], d = o.ld || 15;
  const lp = o.lp || [e[0] + u[0] * d + (o.dx || 0), e[1] + u[1] * d + 5 + (o.dy || 0)];
  return D.arrow(p[0], p[1], e[0], e[1], Object.assign({ h: 11, w: 4.5 }, o, { lp }));
}
// 平行四边形：e、r 两边，a 为对角线
function para(p, ve, vr, o = {}) {
  const n = o.n || 'v', va = add(ve, vr), E = sp(p, ve), Rr = sp(p, vr), Aa = sp(p, va);
  let s = '';
  if (mag(ve) > 5 && mag(vr) > 5) s += D.ln(...E, ...Aa, 'dsh') + D.ln(...Rr, ...Aa, 'dsh');
  s += vec(p, ve, Object.assign({ c: 'u', l: n + '_e' }, o.e)) + vec(p, vr, Object.assign({ c: 'r', l: n + '_r' }, o.r)) + vec(p, va, Object.assign({ c: 'k', l: n + '_a' }, o.a));
  const g = Object.assign({}, o); delete g.e; delete g.r; delete g.a; delete g.n;
  return D.g(s, g);
}
const blk = (p, dg, w = 30, h = 18, o = {}) => `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" class="body" transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(-dg)})"${at(o)}/>`;
const guideV = (x, y1, y2, g = 7) => D.hatch(x - g, y1, x - g, y2, 1) + D.hatch(x + g, y1, x + g, y2, -1);
const guideH = (y, x1, x2, g = 7) => D.hatch(x1, y - g, x2, y - g, -1) + D.hatch(x1, y + g, x2, y + g, 1);
const kdot = (p, r = 5) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" class="kdot"/>`;
const circ = (p, r, cls = 'body') => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" class="${cls}"/>`;
const setAll = (n, k, v) => { const o = {}; for (let i = 1; i < n; i++) o[i] = { [k]: v }; return o; };
const play = '<button class="btn wplay">播放</button>';

/* ---------- 导杆机构（例 2-3-1、例 2-3-4 及知识点共用），5 px = 1 cm ---------- */
const GD = { O: [220, 190], O1: [220, 190 + 173.2], r: 100, L: 300 };
function gdPos(th) {
  const A = pol(...GD.O, GD.r, th), v = vm(GD.O1, A);
  return { A, rho: mag(v) / 5, be: ang(v), u: unit(v) };
}
function gdFig(th, o = {}) {
  const { O, O1, r, L } = GD, { A, be } = gdPos(th), Bp = pol(...O1, L, be);
  let s = circ(O, r, 'dsh') + D.rod([O1, Bp]) + D.rod([O, A]) + blk(A, be, 30, 18) + D.fixed(...O) + D.fixed(...O1) + D.pin(...A, { r: 4 });
  s += D.txt(O[0] - 18, O[1] + 2, 'O') + D.txt(O1[0] - 24, O1[1] + 4, 'O_1') + D.txt(...add(pol(...Bp, 18, be), [0, 5]), 'B') + D.txt(...add(pol(...A, 24, be - 90), [0, 5]), 'A');
  if (o.w !== false) s += D.couple(...O, 24, false, 'ω', { c: 'k', lp: [O[0] - 40, O[1] - 18] });
  if (Math.abs(be - 90) > 5 && o.phi !== false) s += D.ln(...O1, O1[0], O1[1] - 90, 'dsh') + D.arc(...O1, 60, Math.min(90, be), Math.max(90, be), 'φ', { lo: 12 });
  return s;
}
// 速度：ω = 2 rad/s（逆时针），r = 20 cm；返回 cm/s
function gdVel(th) {
  const { u, rho } = gdPos(th), va = dirv(th + 90, 40), vr = mul(u, dot(va, u)), ve = add(va, mul(vr, -1));
  return { va, ve, vr, vrs: dot(va, u), w1: crs(u, ve) / rho, u, rho };
}
function gdAcc(th) {
  const fb = t => gdPos(th + 2 * t / RAD).be * RAD, [w1, a1] = der(fb, 0);
  const { u, rho } = gdPos(th), n = rot(u), va = dirv(th + 90, 40), vrs = dot(va, u);
  const aa = dirv(th + 180, 80), aen = mul(u, -rho * w1 * w1), aet = mul(n, rho * a1), ac = mul(n, 2 * w1 * vrs);
  const ar = add(aa, mul(aen, -1), mul(aet, -1), mul(ac, -1));
  return { w1, a1, vrs, aa, aen, aet, ac, ar, rho };
}
const cw = v => v >= 0 ? '逆时针' : '顺时针';

/* ================= 知识点 ================= */
kp({
  id: 't23-1', task: 't23', title: '动点、动系与定系',
  sum: '所研究的点称为动点；固连于地面的参考系称为定系（静系）Oxy；固连于相对定系运动的物体上的参考系称为动系 O′x′y′。',
  how: '同一动点相对定系和相对动系的运动一般不同。动系不限于物体的形状，包含随物体一起运动的整个空间。',
  w(el) {
    const w = sliderW(el, '0 0 470 250', [{ k: 't', label: '车轮转角', min: 0, max: 360, step: 1, val: 150, fmt: deg }], P => {
      const r = 40, y0 = 215, x0 = 70, th = P.t * RAD, c = [x0 + r * th, y0 - r], M = pol(...c, r, -90 - P.t);
      let s = D.hatch(10, y0, 460, y0, 1) + D.arrow(20, y0, 455, y0, { c: 'ax', h: 9, w: 4, l: 'x', lp: [452, y0 + 20] }) + D.arrow(20, y0, 20, 30, { c: 'ax', h: 9, w: 4, l: 'y', lp: [32, 36] });
      s += `<rect x="${f(c[0] - 30)}" y="${f(c[1] - 100)}" width="150" height="88" class="body"/>` + circ(c, r) + D.pin(...c, { r: 3 });
      s += D.arrow(c[0], c[1], c[0] + 80, c[1], { c: 'ax', h: 9, w: 4, l: 'x′', lp: [c[0] + 92, c[1] + 5] }) + D.arrow(c[0], c[1], c[0], c[1] - 80, { c: 'ax', h: 9, w: 4, l: 'y′', lp: [c[0] + 12, c[1] - 78] });
      let d = ''; for (let k = 0; k <= 90; k++) { const tt = P.t * k / 90, q = pol(x0 + r * tt * RAD, y0 - r, r, -90 - tt); d += (k ? 'L' : 'M') + f(q[0]) + ',' + f(q[1]); }
      s += `<path d="${d}" class="trace"/>` + circ(c, r + 0.5, 'dsh h');
      s += kdot(M) + D.txt(...add(pol(...M, 16, -90 - P.t), [0, 5]), 'M') + D.txt(c[0] - 12, c[1] + 18, 'O′') + D.txt(12, y0 + 18, 'O');
      return [s, '动点 M（轮缘上一点）；定系 Oxy 固连于地面；动系 O′x′y′ 固连于车厢。<br>M 相对定系的轨迹：旋轮线（绿色虚线）；相对动系的轨迹：以 O′ 为圆心的圆（黄色虚线）。'];
    }, play);
    playW(w, 't', 1.2, 360, 0);
  }
});
kp({
  id: 't23-2', task: 't23', title: '绝对运动、相对运动和牵连运动',
  sum: '动点相对定系的运动称为绝对运动，相对动系的运动称为相对运动，动系相对定系的运动称为牵连运动。',
  how: '绝对运动、相对运动是点的运动（直线或曲线）；牵连运动是动系所固连刚体的运动（平移、定轴转动等）。绝对运动是相对运动与牵连运动的合成。',
  w(el) {
    sliderW(el, '0 0 470 250', [{ k: 'v', label: '车速', min: 0, max: 12, step: 0.5, val: 6, fmt: v => n1(v) + ' m/s' }], P => {
      const va = 8, ve = P.v, k = 9, y0 = 220, M = [300, 70];
      let s = D.hatch(10, y0, 460, y0, 1) + '<path d="M120,190 L120,40 L440,40 L440,190 Z" class="body"/><path d="M30,190 L30,120 L70,90 L120,90 L120,190 Z" class="body"/>';
      s += circ([90, 198], 20) + circ([380, 198], 20) + D.af(110, 22, 50, 180, { c: 'g', g: 0 }) + D.note(118, 27, '行驶方向', { a: 'start' });
      const al = Math.atan2(ve, va);
      for (let i = 0; i < 7; i++) { const x = 150 + i * 40, L = 60; s += D.ln(x, 95, x + L * Math.sin(al), 95 + L * Math.cos(al), 'dsh'); }
      s += para(M, [-ve * k, 0], [ve * k, -va * k], { r: { dx: 18, dy: -6 }, a: { dx: -16 } }) + kdot(M) + D.txt(M[0] + 14, M[1] - 6, 'M');
      if (ve > 0.4) s += D.arc(...M, 34, 270, 270 + al / RAD, 'α', { lo: 10 });
      return [s, `雨滴 $v_a$ = 8 m/s（铅直），车速 $v_e$ = ${n1(ve)} m/s（水平）。<br>相对于车：$v_r=#sqrt{v_a^2+v_e^2}$ = <b>${n1(Math.hypot(va, ve))} m/s</b>，与铅垂线成 α = <b>${n1(al / RAD)}°</b>，车窗上的雨痕是斜线。<br>绝对运动：铅直直线；相对运动：斜直线；牵连运动：车的直线平移。`];
    });
  }
});
kp({
  id: 't23-3', task: 't23', title: '绝对速度、相对速度和牵连速度',
  sum: '动点相对定系的速度为绝对速度 $v_a$，相对动系的速度为相对速度 $v_r$；某瞬时动系上与动点重合的点（牵连点）相对定系的速度为牵连速度 $v_e$。',
  how: '求 $v_e$ 时，把动点看成固定在动系上，按动系的运动求该重合点的速度。不同瞬时，动点与动系上不同的点重合。',
  w(el) {
    const w = sliderW(el, '0 -24 570 354', [{ k: 't', label: '时间 t', min: 0, max: 3.5, step: 0.02, val: 1.5, fmt: v => n2(v) + ' s' }], P => {
      const O = [240, 290], om = 0.5, u = 0.1, th = 15 + om * P.t / RAD, OM = 0.1 + u * P.t, k = 500, kv_ = 450;
      const M = pol(...O, OM * k, th), Bp = pol(...O, 300, th);
      let s = D.hatch(O[0] - 40, O[1] + 22, O[0] + 40, O[1] + 22, 1) + D.rod([O, Bp]) + D.fixed(...O) + D.arc(...O, OM * k, th - 30, th + 30, '', { c: '' }).replace('class="arc "', 'class="dsh"');
      s += D.couple(...O, 30, false, 'ω', { c: 'k', lp: [O[0] - 44, O[1] - 20], a1: 140, a2: 200 }) + D.txt(O[0] - 16, O[1] - 6, 'O') + D.txt(...add(pol(...Bp, 18, th), [0, 5]), 'B');
      s += para(M, dirv(th + 90, OM * om * kv_), dirv(th, u * kv_)) + kdot(M, 6) + D.txt(...add(pol(...M, 20, th - 90), [0, 5]), 'M');
      const ve = OM * om, va = Math.hypot(ve, u);
      return [s, `OM = ${n2(OM)} m，ω = 0.5 rad/s，u = 0.1 m/s。<br>$v_e=OM·ω$ = <b>${n3(ve)} m/s</b>，垂直于 OM（牵连点沿虚线圆运动）；$v_r=u$ = 0.1 m/s，沿管；$v_a$ = <b>${n3(va)} m/s</b>`];
    }, play);
    playW(w, 't', 0.01, 3.5, 0);
  }
});
kp({
  id: 't23-4', task: 't23', title: '动点和动系的选择',
  sum: '动点相对动系必须有相对运动，动点与动系不能选在同一构件上；还应使动点的相对轨迹明显（直线或圆）。',
  how: '常取两构件的连接点或接触点（滑块、套筒、销钉、杆端）为动点，动系固连于另一构件。概括为“一点两系三运动”。',
  w(el) {
    stepW(el, '0 0 440 420', ['动点 A，动系导杆', '动点取导杆上的点，动系曲柄', '动点 A，动系曲柄'], k => {
      const th0 = 25, { A, rho, be } = gdPos(th0);
      let s = gdFig(th0, { phi: false });
      if (k === 0) s += D.ln(...GD.O1, ...pol(...GD.O1, GD.L, be), 'dsh h') + kdot(A, 6);
      if (k === 1) {
        let d = '';
        for (let i = 0; i <= 120; i++) {
          const th = th0 - 170 + i * 340 / 120, q = gdPos(th), P1 = pol(...GD.O1, rho * 5, q.be), rel = vm(GD.O, P1), rr = mul(dirv(ang(rel) + th0 - th), mag(rel)), Q = sp(GD.O, rr);
          d += (i ? 'L' : 'M') + f(Q[0]) + ',' + f(Q[1]);
        }
        s += `<path d="${d}" class="dsh h"/>` + kdot(A, 6);
      }
      if (k === 2) s += kdot(A, 6);
      return [s, ['动点：滑块 A；动系：导杆 $O_1B$。相对轨迹为沿导杆的直线（黄色虚线），$v_r$ 方位已知。<b>选法合适</b>',
        '动点：导杆上与 A 重合的点；动系：曲柄 OA。相对轨迹是一条曲线（黄色虚线），$v_r$ 方位难以确定。<b>不宜这样选</b>',
        '动点 A 与曲柄 OA 铰接，二者没有相对运动。<b>不能这样选</b>'][k]];
    });
  }
});
kp({
  id: 't23-5', task: 't23', title: '点的速度合成定理',
  sum: '动点的绝对速度等于同一瞬时它的牵连速度与相对速度的矢量和：$v_a=v_e+v_r$。',
  how: '$v_a$ 是速度平行四边形的对角线。证明时对动系的运动未加限制，定理适用于任何形式的牵连运动。',
  w(el) {
    const w = sliderW(el, '0 0 440 420', [{ k: 'th', label: '曲柄转角', min: 0, max: 360, step: 1, val: 0, fmt: deg }], P => {
      const q = gdVel(P.th), A = gdPos(P.th).A;
      const s = gdFig(P.th) + para(A, mul(q.ve, 2), mul(q.vr, 2)) + kdot(A, 4);
      return [s, `OA = 20 cm，ω = 2 rad/s，$v_a=OA·ω$ = 40 cm/s；$O_1A$ = ${n1(q.rho)} cm。<br>$v_e$ = <b>${n1(mag(q.ve))} cm/s</b>，$v_r$ = <b>${n1(Math.abs(q.vrs))} cm/s</b>，$ω_1=#frac{v_e}{O_1A}$ = <b>${n3(Math.abs(q.w1))} rad/s</b>（${cw(q.w1)}）`];
    }, play);
    playW(w, 'th', 1, 360, 0);
  }
});
kp({
  id: 't23-6', task: 't23', title: '速度平行四边形的作法',
  sum: '$v_a$、$v_e$、$v_r$ 三者的大小和方向共六个要素，已知其中四个，就能作出速度平行四边形，求出其余两个。',
  how: '先画大小、方向都已知的矢量；过其两端作另外两个矢量的方位线，交点定出平行四边形，$v_a$ 必须是对角线。',
  w(el) {
    sliderW(el, '0 0 440 400', [
      { k: 'e', label: '牵连速度的方位角', min: 105, max: 175, step: 1, val: 150, fmt: deg },
      { k: 'r', label: '相对速度的方位角', min: 5, max: 75, step: 1, val: 60, fmt: deg }
    ], P => {
      const p = [220, 200], va = [0, 40], ue = dirv(P.e), ur = dirv(P.r), dd = crs(ue, ur), k = 3;
      let s = D.ln(...sp(p, mul(ue, -150)), ...sp(p, mul(ue, 150)), 'dsh') + D.ln(...sp(p, mul(ur, -150)), ...sp(p, mul(ur, 150)), 'dsh') + kdot(p, 4);
      if (Math.abs(dd) < 0.06) return [s + vec(p, mul(va, k), { c: 'k', l: 'v_a' }), '$v_e$、$v_r$ 方位平行，作不出平行四边形。'];
      const a = crs(va, ur) / dd, b = crs(ue, va) / dd, kk = Math.min(k, 170 / Math.max(Math.abs(a), Math.abs(b)));
      s += para(p, mul(ue, a * kk), mul(ur, b * kk), { a: { dx: 16, dy: -4 } });
      return [s, `已知：$v_a$ = 40 cm/s（铅直向上），$v_e$、$v_r$ 的方位，共四个要素。<br>求得 $v_e$ = <b>${n1(Math.abs(a))} cm/s</b>，$v_r$ = <b>${n1(Math.abs(b))} cm/s</b>`];
    });
  }
});
/* 例 2-3-3 的曲柄导杆机构（知识点共用）：O 原点，r = 100 px */
const SY = { O: [130, 250], r: 100 };
function syFig(ph, o = {}) {
  const { O, r } = SY, A = pol(...O, r, ph), x = A[0];
  let s = circ(O, r, 'dsh') + `<rect x="${f(x - 14)}" y="${O[1] - 150}" width="28" height="300" class="body"/><rect x="${f(x - 6)}" y="${O[1] - 138}" width="12" height="276" class="hole"/>`;
  s += D.rod([[x + 14, O[1]], [x + 300, O[1]]]) + guideH(O[1], 258, 280, 9) + guideH(O[1], 305, 327, 9);
  s += D.rod([O, A]) + blk(A, 90, 18, 26) + D.fixed(...O) + D.pin(...A, { r: 4 });
  s += D.txt(O[0] - 18, O[1] + 2, 'O') + D.txt(x + 26, A[1] + 6, 'A') + D.txt(x + 26, O[1] - 140, 'D') + D.txt(x + 26, O[1] + 150, 'E') + D.txt(x + 26, O[1] + 26, 'B') + D.txt(x + 300, O[1] + 26, 'C');
  if (o.w !== false) s += D.couple(...O, 22, false, 'ω', { c: 'k', lp: [O[0] - 38, O[1] - 18] });
  if (Math.abs(((ph % 360) + 360) % 360) > 6) s += D.arc(...O, 40, 0, ((ph % 360) + 360) % 360 > 180 ? ((ph % 360) + 360) % 360 - 360 : ((ph % 360) + 360) % 360, 'φ', { lo: 12 });
  return s;
}
kp({
  id: 't23-7', task: 't23', title: '牵连运动为平移时的加速度合成定理',
  sum: '动点相对定系、动系的加速度分别为绝对加速度 $a_a$、相对加速度 $a_r$；牵连点的加速度为牵连加速度 $a_e$。牵连运动为平移时：$a_a=a_e+a_r$。',
  how: '平移动系上各点加速度相同，$a_e$ 等于动系上任一点的加速度。各项可再分为切向、法向分量，向与未知量垂直的轴投影求解。',
  w(el) {
    const w = sliderW(el, '0 0 560 420', [{ k: 'ph', label: '曲柄转角 φ', min: 0, max: 360, step: 1, val: 40, fmt: deg }], P => {
      const A = pol(...SY.O, SY.r, P.ph), aa = dirv(P.ph + 180, 90), ae = [aa[0], 0], ar = [0, aa[1]];
      const s = syFig(P.ph) + para(A, ae, ar, { n: 'a', a: { dx: 6, dy: 14 }, e: { dy: -12 } });
      const c = Math.cos(P.ph * RAD), sn = Math.sin(P.ph * RAD);
      return [s, `r = 10 cm，ω = 2 rad/s，$a_a=rω^2$ = 40 cm/s²，指向 O。<br>导杆加速度 $a_e=a_acosφ$ = <b>${n1(Math.abs(40 * c))} cm/s²</b>（${c > 0 ? '向左' : '向右'}），$a_r=a_asinφ$ = ${n1(Math.abs(40 * sn))} cm/s²`];
    }, play);
    playW(w, 'ph', 1, 360, 0);
  }
});
kp({
  id: 't23-8', task: 't23', title: '牵连运动为转动时的加速度合成定理',
  sum: '牵连运动为定轴转动时：$a_a=a_e+a_r+a_C$。科氏加速度 $a_C=2ω*v_r$，大小 $2ωv_rsinθ$；平面问题中 $a_C=2ωv_r$，方向由 $v_r$ 顺 ω 转向转过 90°。',
  how: '牵连加速度一般有 $a_e^n$、$a_e^t$ 两项。ω 与 $v_r$ 平行（θ = 0° 或 180°）或其中之一为零时，$a_C=0$。',
  w(el) {
    sliderW(el, '-40 -40 560 500', [
      { k: 'w', label: '动系角速度 ω（逆时针为正）', min: -2, max: 2, step: 0.1, val: 1, fmt: v => n1(v) + ' rad/s' },
      { k: 'u', label: '相对速度（离开 O 为正）', min: -0.5, max: 0.5, step: 0.05, val: 0.3, fmt: v => n2(v) + ' m/s' },
      { k: 'b', label: '杆的方位', min: 0, max: 180, step: 1, val: 30, fmt: deg }
    ], P => {
      const O = [240, 230], M = pol(...O, 150, P.b), vr = dirv(P.b, P.u * 200), ac = mul(rot(dirv(P.b)), 2 * P.w * P.u * 80);
      let s = D.rod([pol(...O, 40, P.b + 180), pol(...O, 230, P.b)]) + D.fixed(...O) + blk(M, P.b, 34, 20) + D.txt(O[0] - 18, O[1] + 4, 'O');
      if (Math.abs(P.w) > 0.05) s += D.couple(...O, 26, P.w < 0, 'ω', { c: 'k', lp: [O[0] - 40, O[1] - 22] });
      s += vec(M, vr, { c: 'r', l: 'v_r' }) + vec(M, ac, { c: 'u', l: 'a_C' }) + kdot(M, 4);
      const v = 2 * Math.abs(P.w * P.u);
      return [s, v < 1e-6 ? '$a_C=2ωv_r$ = <b>0</b>（ω 或 $v_r$ 为零）' : `$a_C=2ωv_r$ = 2 × ${n1(Math.abs(P.w))} × ${n2(Math.abs(P.u))} = <b>${n2(v)} m/s²</b>，方向：$v_r$ 顺 ω 转向（${P.w > 0 ? '逆时针' : '顺时针'}）转过 90°`];
    });
  }
});

/* ================= 任务实施：平面机构中杆 OK 的速度和加速度 ================= */
const IMP = { A: [330, 380], B: [470, 380], l: 140, xK: 190 };
function impFig(P) {
  const { A, B, l, xK } = IMP, ph = P.ph, Dp = pol(...A, l, ph), Ep = pol(...B, l, ph), K = [xK, Dp[1]], Cp = [Dp[0] - 300, Dp[1]];
  let s = D.fixed(...A) + D.fixed(...B) + guideV(xK, 140, 180, 8) + D.rod([Cp, Ep]) + D.rod([A, Dp]) + D.rod([B, Ep]) + D.rod([K, [xK, K[1] - 190]]) + blk(K, 0, 26, 20) + D.pin(...Dp) + D.pin(...Ep) + D.pin(...K, { r: 3 });
  s += D.txt(xK + 22, 146, 'O') + D.txt(Cp[0] - 14, Cp[1] + 5, 'C') + D.txt(xK - 24, K[1] + 24, 'K') + D.txt(Dp[0] - 4, Dp[1] - 14, 'D') + D.txt(Ep[0] + 4, Ep[1] - 14, 'E') + D.txt(A[0] - 18, A[1] - 4, 'A') + D.txt(B[0] + 18, B[1] - 4, 'B');
  s += D.arc(...A, 34, 0, ph, 'φ', { lo: 12 }) + D.ln(A[0], A[1], A[0] + 60, A[1], 'dsh');
  const mE = pol(...B, l * 0.68, ph);
  s += D.couple(...mE, 20, false, 'ω', { c: 'k', lp: add(pol(...mE, 40, ph - 90), [0, 5]) });
  // 速度（第 3 步）
  const ve = dirv(ph + 90, 100), vr = [100 * Math.sin(ph * RAD), 0];
  s += para(K, ve, vr, { s: 3, u: 4, a: { dx: 16, dy: 6 }, r: { dy: -16 } }) + D.g(D.couple(...pol(...B, l * 0.3, ph), 16, false, 'α', { c: 'k', lp: add(pol(...B, l * 0.3, ph), [-34, 6]) }), { s: 4 });
  // 加速度（第 4 步）：作图取 α = 0.5ω²
  const an = dirv(ph + 180, 90), atv = dirv(ph + 90, 45), ae = add(an, atv), ar = [-ae[0], 0], aa = [0, ae[1]];
  s += D.g(vec(K, an, { c: 'u', l: 'a_eⁿ' }) + vec(K, atv, { c: 'u', l: 'a_eᵗ', dy: -4 }) + vec(K, ar, { c: 'r', l: 'a_r', dy: -18 }) + vec(K, aa, { c: 'k', l: 'a_a', dx: 16, dy: -8 }) + D.ln(xK, K[1] + 40, xK, K[1] + 120, 'dsh') + D.txt(xK + 14, K[1] + 118, 'ξ'), { s: 4 });
  return s;
}
reg({
  id: 'e23-0', nav: '实施', short: '平面机构杆 OK', no: '任务实施',
  tag: '任务三 · 任务描述与实施 · 图 2-3-1、图 2-3-13',
  title: '平面机构中，求 φ = 60° 时杆 OK 的速度和加速度',
  orig: '如图 2-3-1 所示平面机构中，已知 DA = EB = l，DA∥EB，OK⊥CE，当 φ = 60° 时，杆 EB 的角速度为 ω，角加速度为 α。求图示瞬时杆 OK 的速度和加速度。',
  given: 'DA = EB = l，DA∥EB，OK⊥CE；φ = 60°，杆 EB 的 ω、α', ask: '杆 OK 的速度和加速度',
  kp: ['t23-1', 't23-4', 't23-2', 't23-5', 't23-3', 't23-7'],
  sum: ['杆 OK 的速度和加速度', '$v=0.5lω$（向上），$a=0.866lω^2-0.5lα$（向下）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t23-1', 't23-4'], 2: ['t23-2'], 3: ['t23-3', 't23-5'], 4: ['t23-7'] },
    qz: {
      1: ['动系固连于哪个构件？', ['杆 CE', '杆 OK', '杆 EB'], 0, '动点 K 在杆 OK 上，动系要取在与 K 有相对运动的另一构件上。'],
      2: ['杆 CE 做什么运动？', ['平移（曲线平移）', '定轴转动'], 0, 'ABED 是平行四边形，CE 始终保持水平，各点轨迹是半径为 l 的圆弧。']
    },
    params: { ph: { label: '转角 φ', min: 40, max: 120, step: 1, val: 60, fmt: deg } },
    anim: { k: 'ph', speed: 25, mode: 'bounce' }, tools: [animTool()], set: setAll(5, 'ph', 60),
    readout: P => { const c = Math.cos(P.ph * RAD), sn = Math.sin(P.ph * RAD); return `φ = ${Math.round(P.ph)}°：$v_a=lωcosφ$ = <b>${n3(Math.abs(c))} lω</b>（${c >= 0 ? '向上' : '向下'}）；$a_a=lω^2sinφ-lαcosφ$ = <b>${n3(sn)} lω² ${c >= 0 ? '−' : '+'} ${n3(Math.abs(c))} lα</b>（向下为正）`; },
    svg: impFig,
    steps: [
      ['读题', 'DA = EB = l，DA∥EB，A、B 为固定铰。杆 EB 以 ω、α 转动，带动 CE；CE 上的套筒 K 带动杆 OK 沿铅直导槽滑动，OK⊥CE。求 φ = 60° 时 OK 的速度和加速度。'],
      ['一点两系', 'OK 上的套筒 K 沿 CE 滑动。动点：套筒 K；动系：固连于杆 CE；定系：固连于机架。'],
      ['三种运动', 'ABED 为平行四边形，CE 做曲线平移，其上各点的速度、加速度都与 E 点相同。<br>绝对运动：K 的铅直直线运动；相对运动：K 沿 CE 的水平直线运动；牵连运动：CE 的曲线平移。'],
      ['速度分析', '$v_e=v_E=lω$，垂直于 EB；$v_a$ 铅直，$v_r$ 水平，大小未知。作速度平行四边形，$v_a$ 为对角线：$$v_a=v_ecosφ=lωcos60°=#frac{1}{2}lω$$方向铅直向上。'],
      ['加速度分析', '牵连运动为平移：$a_a=a_e^n+a_e^t+a_r$。$a_e^n=lω^2$，沿 EB 指向 B；$a_e^t=lα$，垂直于 EB；$a_a$ 铅直（设向下），$a_r$ 水平。向铅直轴 ξ 投影：$$a_a=a_e^nsinφ-a_e^tcosφ=0.866lω^2-0.5lα$$']
    ]
  }],
  write: [['解：动点：OK 上的套筒 K；动系：杆 CE；定系：机架。'], ['绝对运动：铅直直线；相对运动：沿 CE 的水平直线；牵连运动：CE 的曲线平移。'], ['（1）速度：$v_e=v_E=lω$，由 $v_a=v_e+v_r$ 得'], '$v_a=v_ecosφ=lωcos60°=0.5lω$', ['（2）加速度：$a_a=a_e^n+a_e^t+a_r$，向铅直轴 ξ 投影：'], '$a_a=a_e^nsinφ-a_e^tcosφ=lω^2sin60°-lαcos60°=0.866lω^2-0.5lα$', ['答：杆 OK 的速度 $v=0.5lω$，向上；加速度 $a=0.866lω^2-0.5lα$，向下。']],
  rd: ['动点与动系在不同构件上，K 相对 CE 沿直线滑动，相对轨迹明显。', 'CE 平移，牵连速度、牵连加速度就是 E 点的速度、加速度。', '$v_a$ 是平行四边形的对角线，与 $v_e$ 的夹角为 φ。', '', '平移动系没有科氏加速度。E 点做圆周运动，$a_e$ 分为法向、切向两项。', 'ξ 轴垂直于 $a_r$，方程中不含未知的 $a_r$。', ''],
  ans: '$v_{OK}=0.5lω$（向上）；$a_{OK}=0.866lω^2-0.5lα$（向下）。',
  pit: ['CE 做的是曲线平移，$a_e$ 有法向分量 $lω^2$，不能只算切向。', '$v_a$ 是平行四边形的对角线，不要把 $v_e$ 画成对角线。']
});

/* ================= 例 2-3-1 摆动导杆机构的角速度 ================= */
reg({
  id: 'e23-1', nav: '例1', short: '导杆机构角速度', no: '例 2-3-1',
  tag: '任务三 · 例 2-3-1 · 图 2-3-6', title: '牛头刨床摆动导杆机构，求导杆 O₁B 的角速度',
  orig: '图 2-3-6 所示为牛头刨床的摆动导杆机构。曲柄 OA 以匀角速度 ω = 2 rad/s 绕 O 轴转动，通过滑块 A 带动导杆 $O_1B$ 绕 $O_1$ 轴转动。已知 OA = r = 20 cm，$∠OO_1A=φ$ = 30°，求导杆 $O_1B$ 在图示瞬时的角速度 $ω_1$。',
  given: 'OA = r = 20 cm，ω = 2 rad/s（匀速，逆时针），$∠OO_1A=φ$ = 30°（OA 水平）', ask: '导杆的角速度 $ω_1$',
  kp: ['t23-4', 't23-2', 't23-3', 't23-5', 't23-6'],
  sum: ['导杆 O₁B 的角速度', '$ω_1$ = 0.5 rad/s（逆时针）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t23-4'], 2: ['t23-2'], 3: ['t23-3', 't23-6'], 4: ['t23-5'] },
    qz: { 1: ['动点取哪一点？', ['滑块 A', '导杆上的 B 点', '曲柄转轴 O'], 0, '滑块 A 随曲柄转动，同时沿导杆滑动，相对轨迹是沿导杆的直线。'] },
    params: { th: { label: '曲柄转角', min: 0, max: 360, step: 1, val: 0, fmt: deg } },
    anim: { k: 'th', speed: 50, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: setAll(5, 'th', 0),
    readout: P => { const q = gdVel(P.th); return `$O_1A$ = ${n1(q.rho)} cm：$v_e$ = <b>${n1(mag(q.ve))} cm/s</b>，$v_r$ = ${n1(Math.abs(q.vrs))} cm/s，$ω_1$ = <b>${n3(Math.abs(q.w1))} rad/s</b>（${cw(q.w1)}）`; },
    svg: P => gdFig(P.th) + D.g(para(gdPos(P.th).A, mul(gdVel(P.th).ve, 2), mul(gdVel(P.th).vr, 2)), { s: 3 }),
    steps: [
      ['读题', '曲柄 OA = r = 20 cm，以 ω = 2 rad/s 匀速转动，滑块 A 带动导杆 $O_1B$ 摆动。图示瞬时 OA 水平，$∠OO_1A$ = 30°，求导杆的角速度 $ω_1$。'],
      ['一点两系', '滑块 A 与导杆之间有相对运动。动点：滑块 A；动系：固连于导杆 $O_1B$；定系：固连于机座。'],
      ['三种运动', '绝对运动：A 以 O 为圆心、OA 为半径的圆周运动；相对运动：A 沿导杆 $O_1B$ 的直线运动；牵连运动：导杆绕 $O_1$ 的定轴转动。'],
      ['速度分析', '$v_a=rω$ = 40 cm/s，垂直于 OA；$v_e$ 垂直于 $O_1A$，$v_r$ 沿 $O_1A$，大小未知。作平行四边形，$v_a$ 为对角线：$$v_e=v_asinφ=40*0.5=20 #t{cm/s}$$'],
      ['求 ω₁', '$O_1A=#frac{OA}{sinφ}=40 #t{cm}$：$$ω_1=#frac{v_e}{O_1A}=#frac{20}{40}=0.5 #t{rad/s}$$由 $v_e$ 的指向，$ω_1$ 为逆时针。']
    ]
  }],
  write: [['解：动点：滑块 A；动系：导杆 $O_1B$；定系：机座。'], ['绝对运动：绕 O 的圆周运动；相对运动：沿 $O_1B$ 的直线运动；牵连运动：导杆绕 $O_1$ 的转动。'], '$v_a=rω=20*2=40 #t{cm/s}$', '$v_a=v_e+v_r，v_e=v_asinφ=40*0.5=20 #t{cm/s}$', '$ω_1=#frac{v_e}{O_1A}=#frac{20}{40}=0.5 #t{rad/s}$', ['答：导杆的角速度 $ω_1$ = 0.5 rad/s，逆时针。']],
  rd: ['滑块与导杆不在同一构件上，相对轨迹是直线。', '', '$v_a$ 垂直于曲柄 OA。', '$v_e$ 是导杆上与 A 重合点的速度，垂直于 $O_1A$。', '$O_1A=OA/sin30°$ = 40 cm。', ''],
  ans: '$ω_1$ = 0.5 rad/s（逆时针）。',
  pit: ['$v_e$ 是导杆上与 A 重合点的速度，求 $ω_1$ 时除以 $O_1A$，不是除以 OA。']
});

/* ================= 例 2-3-2 凸轮顶杆机构 ================= */
const CAM = { O: [260, 330], R: 110, e: 50 };
function camPos(t) {   // t：凸轮顺时针转过的角度（度），OC 的方位 ψ = 180° − t
  const ps = (180 - t) * RAD, { e, R } = CAM, yA = e * Math.sin(ps) + Math.sqrt(R * R - e * e * Math.cos(ps) ** 2);
  return { ps, yA, C: pol(...CAM.O, e, 180 - t), A: [CAM.O[0], CAM.O[1] - yA] };
}
function camVel(t) {   // ω = 1，长度单位 px；va 为铅直分量
  const [dy] = der(x => camPos(x / RAD).yA, t * RAD), q = camPos(t);
  const va = [0, dy], ve = [q.yA, 0], vr = add(va, mul(ve, -1));
  return { va, ve, vr, q };
}
reg({
  id: 'e23-2', nav: '例2', short: '凸轮顶杆速度', no: '例 2-3-2',
  tag: '任务三 · 例 2-3-2 · 图 2-3-7', title: '偏心凸轮推动顶杆，求图示瞬时杆 AB 的速度',
  orig: '凸轮顶杆机构如图 2-3-7 所示。凸轮半径为 R，偏心距为 e，以匀角速度 ω 绕轴 O 转动，带动顶杆 AB 在滑槽中上下滑动，杆端 A 始终与凸轮接触，且 OAB 成一直线。求图示瞬时杆 AB 的速度。',
  given: '凸轮半径 R，偏心距 OC = e（图示 OC 水平），ω 匀速（顺时针）', ask: '杆 AB 的速度',
  kp: ['t23-4', 't23-2', 't23-5'],
  sum: ['杆 AB 的速度', '$v_{AB}=eω$（铅直向上）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3],
    kst: { 1: ['t23-4'], 2: ['t23-2'], 3: ['t23-5'] },
    qz: { 1: ['动点取哪一点？', ['顶杆端点 A', '凸轮上与 A 接触的点', '轮心 C'], 0, 'A 相对凸轮沿轮廓圆周运动，相对轨迹明显；凸轮上的接触点不断变化。'] },
    params: { t: { label: '凸轮转角', min: 0, max: 360, step: 1, val: 0, fmt: deg } },
    anim: { k: 't', speed: 50, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 't', 0)], set: setAll(4, 't', 0),
    readout: P => { const q = camVel(P.t); return `$v_{AB}$ = <b>${n2(Math.abs(q.va[1]) / CAM.e)} eω</b>（${q.va[1] >= 0 ? '向上' : '向下'}）`; },
    svg(P) {
      const { O, R } = CAM, q = camVel(P.t), { C, A } = q.q, k = 0.8;
      let s = circ(C, R) + D.fixed(...O) + D.pin(...C, { r: 3 }) + D.rod([A, [A[0], A[1] - 200]]) + guideV(O[0], 90, 130, 8);
      s += D.txt(O[0] + 18, O[1] + 4, 'O') + D.txt(C[0] - 4, C[1] + 22, 'C') + D.txt(A[0] - 16, A[1] + 6, 'A') + D.txt(A[0] + 18, A[1] - 190, 'B');
      s += D.couple(...O, 30, true, 'ω', { c: 'k', lp: [O[0] + 48, O[1] - 26], a1: 60, a2: -30 }) + D.ln(...C, ...A, 'dsh') + D.ln(...C, ...O, 'dsh');
      if (Math.abs(P.t) < 1) s += D.dim(C[0], O[1] + 60, O[0], O[1] + 60, 'e', { off: 12 }) + D.arc(...C, 30, 0, ang(vm(C, A)), 'θ', { lo: 10 });
      s += D.g(para(A, mul(q.ve, k), mul(q.vr, k), { a: { dx: 16, dy: 6 } }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '偏心凸轮半径 R，偏心距 OC = e，以 ω 绕 O 匀速转动，推动顶杆 AB 上下滑动，A 端始终与凸轮接触，O、A、B 共线。图示瞬时 OC 水平，求杆 AB 的速度。'],
      ['一点两系', '杆 AB 平移，各点速度相同，求 A 点的即可。动点：杆端 A；动系：固连于凸轮；定系：固连于机架。'],
      ['三种运动', '绝对运动：A 的铅直直线运动；相对运动：A 沿凸轮轮廓、以 C 为圆心的圆周运动；牵连运动：凸轮绕 O 的定轴转动。'],
      ['速度分析', '$v_e=OA·ω$，垂直于 OA，水平向右；$v_r$ 沿轮廓切线，垂直于 CA；$v_a$ 铅直。θ 为 CA 与 CO 的夹角，$cotθ=#frac{e}{OA}$：$$v_a=v_ecotθ=OA·ω·#frac{e}{OA}=eω$$方向铅直向上。']
    ]
  }],
  write: [['解：动点：杆端 A；动系：凸轮；定系：机架。'], ['绝对运动：铅直直线；相对运动：以 C 为圆心的圆周运动；牵连运动：凸轮绕 O 的转动。'], '$v_e=OA·ω$（水平），$v_r⊥CA$，$v_a$ 铅直', '$v_a=v_ecotθ=OA·ω·#frac{e}{OA}=eω$', ['答：杆 AB 的速度 $v_{AB}=eω$，铅直向上。']],
  rd: ['平移构件上各点速度相同，求一点即可。', '相对轨迹是凸轮的轮廓圆，所以 $v_r$ 垂直于半径 CA。', '牵连点是凸轮上与 A 重合的点，绕 O 转动，$v_e$ 垂直于 OA。', '直角三角形中 $cotθ=e/OA$，OA 约去。', ''],
  ans: '$v_{AB}=eω$，铅直向上。',
  pit: ['$v_r$ 沿凸轮轮廓的切线，垂直于 CA，不是垂直于 OA。']
});

/* ================= 例 2-3-3 曲柄导杆机构的加速度 ================= */
reg({
  id: 'e23-3', nav: '例3', short: '曲柄导杆加速度', no: '例 2-3-3',
  tag: '任务三 · 例 2-3-3 · 图 2-3-10', title: '曲柄导杆机构，求导杆 BC 的加速度',
  orig: '在图 2-3-10 所示曲柄导杆机构中，曲柄 OA 长为 r，以角速度 ω 做匀速转动（转向如图示）。求曲柄与导杆的轴线夹角为 φ 时，导杆 BC 的加速度。',
  given: 'OA = r，ω 为常量；曲柄与导杆轴线的夹角为 φ', ask: '导杆 BC 的加速度',
  kp: ['t23-4', 't23-2', 't23-7'],
  sum: ['导杆 BC 的加速度', '$a_{BC}=rω^2cosφ$'],
  variants: [{
    phn: ['读题', '一点两系', '三种运动', '加速度分析'], ph: [0, 1, 2, 3],
    kst: { 1: ['t23-4'], 2: ['t23-2'], 3: ['t23-7'] },
    qz: { 2: ['牵连运动是什么运动？', ['平移', '定轴转动'], 0, '导杆只沿水平方向往复移动，不转动，可用 $a_a=a_e+a_r$。'] },
    params: { ph: { label: '曲柄转角 φ', min: 0, max: 360, step: 1, val: 40, fmt: deg } },
    anim: { k: 'ph', speed: 50, mode: 'loop' }, tools: [animTool()],
    readout: P => { const c = Math.cos(P.ph * RAD); return `φ = ${Math.round(P.ph)}°：$a_{BC}=rω^2cosφ$ = <b>${n3(Math.abs(c))} rω²</b>（${c >= 0 ? '向左' : '向右'}）`; },
    svg(P) {
      const A = pol(...SY.O, SY.r, P.ph), aa = dirv(P.ph + 180, 90);
      return syFig(P.ph) + D.g(para(A, [aa[0], 0], [0, aa[1]], { n: 'a', a: { dx: 6, dy: 14 }, e: { dy: -12 } }), { s: 3 });
    },
    steps: [
      ['读题', '曲柄 OA = r，以 ω 匀速转动，通过滑块 A 带动导杆在水平方向往复运动，滑块同时在铅直槽 DE 内滑动。求曲柄与导杆轴线夹角为 φ 时导杆 BC 的加速度。'],
      ['一点两系', '动点：滑块 A；动系：固连于导杆（含铅直槽 DE）；定系：固连于基座。'],
      ['三种运动', '绝对运动：A 绕 O 的圆周运动；相对运动：A 沿铅直槽的直线运动；牵连运动：导杆的水平直线平移。'],
      ['加速度分析', '曲柄匀速转动，$a_a=a_a^n=rω^2$，指向 O；$a_e$ 水平，$a_r$ 沿铅直槽。由 $a_a=a_e+a_r$ 作平行四边形：$$a_e=a_acosφ=rω^2cosφ$$导杆平移，这就是导杆 BC 的加速度。']
    ]
  }],
  write: [['解：动点：滑块 A；动系：导杆；定系：基座。牵连运动为平移。'], '$a_a=a_a^n=rω^2$（指向 O），$a_a=a_e+a_r$', '$a_e=a_acosφ=rω^2cosφ$', ['答：导杆 BC 的加速度 $a_{BC}=rω^2cosφ$。']],
  rd: ['导杆做平移，杆 BC 与槽 DE 上各点加速度相同。', '匀速转动只有法向加速度。', '$a_e$ 是 $a_a$ 的水平分量。', ''],
  ans: '$a_{BC}=rω^2cosφ$。',
  pit: ['曲柄匀速转动，$a_a$ 只有法向分量，指向 O。']
});

/* ================= 例 2-3-4 导杆的角加速度 ================= */
reg({
  id: 'e23-4', nav: '例4', short: '导杆角加速度', no: '例 2-3-4',
  tag: '任务三 · 例 2-3-4 · 图 2-3-11', title: '例 2-3-1 的刨床机构，求导杆 O₁B 的角加速度',
  orig: '试求例 2-3-1 所示刨床机构中，导杆 $O_1B$ 在图示瞬时的加速度。',
  given: 'OA = r = 20 cm，ω = 2 rad/s（匀速），φ = 30°；由例 2-3-1，$ω_1$ = 0.5 rad/s（逆时针）', ask: '导杆的角加速度 $α_1$',
  kp: ['t23-3', 't23-8', 't23-5'],
  sum: ['导杆 O₁B 的角加速度', '$α_1$ = 0.866 rad/s²（逆时针）'],
  variants: [{
    phn: PHN, ph: [0, 3, 4, 4, 4],
    kst: { 1: ['t23-5'], 2: ['t23-8'] },
    qz: { 2: ['$a_C$ 的方向如何确定？', ['$v_r$ 顺 $ω_1$ 转向转过 90°', '沿 $v_r$ 方向', '指向 $O_1$'], 0, '平面问题中 $a_C=2ω_1v_r$，垂直于 $v_r$。'] },
    params: { th: { label: '曲柄转角', min: 0, max: 360, step: 1, val: 0, fmt: deg } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: setAll(5, 'th', 0),
    readout: P => { const q = gdAcc(P.th); return `$ω_1$ = ${n3(Math.abs(q.w1))} rad/s，$v_r$ = ${n1(Math.abs(q.vrs))} cm/s，$a_C$ = ${n1(mag(q.ac))} cm/s²，$α_1$ = <b>${n3(Math.abs(q.a1))} rad/s²</b>（${cw(q.a1)}）`; },
    svg(P) {
      const q = gdAcc(P.th), A = gdPos(P.th).A, k = 1.5, u = gdPos(P.th).u;
      let s = gdFig(P.th) + kdot(A, 4);
      s += D.g(vec(A, mul(q.aa, k), { c: 'k', l: 'a_a', lp: add(sp(A, mul(q.aa, k * 0.55)), [0, -10]) }) + vec(A, mul(q.aen, k), { c: 'u', l: 'a_eⁿ', dx: 20, dy: 4 }) + vec(A, mul(q.ar, k), { c: 'r', l: 'a_r', dx: -18 }) + vec(A, mul(q.ac, k), { c: 'g', l: 'a_C', dy: -12 }), { s: 2 });
      s += D.g(vec(A, mul(rot(u), -50), { c: 'u', l: 'a_eᵗ', dash: 1 }), { s: 2, u: 4 }) + D.g(vec(A, mul(q.aet, k), { c: 'r', l: 'a_eᵗ', dx: 10, dy: 12 }), { s: 4 });
      s += D.g(D.ln(...GD.O1, ...sp(GD.O1, mul(rot(u), -130)), 'dsh') + D.txt(...add(sp(GD.O1, mul(rot(u), -144)), [0, 5]), 'x′'), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '例 2-3-1 的刨床机构，求图示瞬时（OA 水平，φ = 30°）导杆 $O_1B$ 的角加速度。已求得 $ω_1$ = 0.5 rad/s（逆时针）。'],
      ['速度分析', '动点：滑块 A；动系：导杆；牵连运动为定轴转动。由速度平行四边形：$$v_r=v_acosφ=40*0.866=34.64 #t{cm/s}$$沿 $O_1A$ 向外。'],
      ['加速度各项', '$a_a=rω^2$ = 80 cm/s²，指向 O；$a_e^n=O_1A·ω_1^2$ = 10 cm/s²，指向 $O_1$；$a_e^t$ 垂直于 $O_1A$，大小待求；$a_r$ 沿 $O_1A$；$a_C=2ω_1v_r$ = 34.64 cm/s²，由 $v_r$ 顺 $ω_1$ 转过 90°。'],
      ['投影', '$a_a=a_e^n+a_e^t+a_r+a_C$。向垂直于 $O_1A$ 的 $O_1x′$ 轴投影，$a_e^n$、$a_r$ 不出现。设 $a_e^t$ 沿 x′ 正向：$$-a_acosφ=a_e^t-a_C$$$$a_e^t=34.64-80*0.866=-34.64 #t{cm/s^2}$$'],
      ['结果', '负号表示 $a_e^t$ 实际指向左上（图示方向）。$$α_1=#frac{|a_e^t|}{O_1A}=#frac{34.64}{40}=0.866 #t{rad/s^2}$$由 $a_e^t$ 的指向，$α_1$ 为逆时针。']
    ]
  }],
  write: [['解：动点：滑块 A；动系：导杆 $O_1B$（定轴转动）。'], '$v_r=v_acosφ=40*0.866=34.64 #t{cm/s}$', '$a_a=a_e^n+a_e^t+a_r+a_C$', '$a_a=rω^2=80 #t{cm/s^2}，a_e^n=O_1A·ω_1^2=10 #t{cm/s^2}，a_C=2ω_1v_r=34.64 #t{cm/s^2}$', ['向 $O_1x′$ 轴投影：'], '$-a_acosφ=a_e^t-a_C，a_e^t=34.64-69.28=-34.64 #t{cm/s^2}$', '$α_1=#frac{|a_e^t|}{O_1A}=#frac{34.64}{40}=0.866 #t{rad/s^2}$', ['答：导杆的角加速度 $α_1$ = 0.866 rad/s²，逆时针。']],
  rd: ['牵连运动为定轴转动，有科氏加速度。', '', '牵连加速度分法向、切向两项，再加 $a_C$。', '', 'x′ 轴垂直于 $O_1A$，消去 $a_e^n$ 和未知的 $a_r$。', '$a_a$ 与 x′ 轴负向夹角为 φ。', '', ''],
  ans: '$α_1$ = 0.866 rad/s²（逆时针）。',
  pit: ['牵连运动为转动时不能漏掉 $a_C$。', '$a_e^n$ 用的是导杆的 $ω_1$ 和 $O_1A$，不是曲柄的 ω 和 OA。']
});

/* ================= 例 2-3-5 凸轮摇杆机构 ================= */
const RK = { O: [200, 200], O1: [200, 300], B: [400, 200], R: 100 };
reg({
  id: 'e23-5', nav: '例5', short: '凸轮摇杆角速度', no: '例 2-3-5',
  tag: '任务三 · 例 2-3-5 · 图 2-3-12', title: '圆盘绕边缘点转动推动 AB 杆，求 AB 的角速度和角加速度',
  orig: '如图 2-3-12 所示一半径为 R 的圆盘，绕通过边缘上一点 $O_1$ 垂直于圆盘平面的轴转动。AB 杆的 B 端用固定铰链支座支承，当圆盘转动时 AB 杆始终与圆盘外缘相接触。在图 2-3-12a 所示瞬时，已知圆盘的角速度为 $ω_0$，角加速度为 $α_0$，其他尺寸如图所示。求该瞬时 AB 杆的角速度以及角加速度。',
  given: '圆盘半径 R，$ω_0$、$α_0$（逆时针）；图示瞬时 $O_1O$ 铅直，O、B 等高，OB = l', ask: 'AB 杆的角速度 ω 和角加速度 α',
  kp: ['t23-4', 't23-2', 't23-5', 't23-8'],
  sum: ['AB 杆的 ω、α', '$ω=#frac{R^2ω_0}{l#sqrt{l^2-R^2}}$；$α=#frac{R^3ω_0^2(2l^2-R^2)}{l^2#sqrt{(l^2-R^2)^3}}-#frac{R}{l}(#frac{Rα_0}{#sqrt{l^2-R^2}}+ω_0^2)$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4, 4, 4],
    kst: { 1: ['t23-4'], 2: ['t23-2'], 3: ['t23-5'], 4: ['t23-8'] },
    qz: { 1: ['动点为什么取圆心 O，不取接触点？', ['接触点在两构件上都不断变化，相对轨迹不明显', '接触点的速度为零'], 0, 'O 到 AB 的距离恒为 R，O 相对 AB 做平行于 AB 的直线运动。'] },
    svg() {
      const { O, O1, B, R } = RK, A = pol(...B, 300, 150), Tp = pol(...B, 173.2, 150);
      let s = circ(O, R) + D.rod([A, B]) + D.fixed(...O1) + D.fixed(...B) + kdot(O, 5);
      s += D.txt(O[0] + 16, O[1] + 22, 'O') + D.txt(O1[0] - 24, O1[1] + 4, 'O_1') + D.txt(B[0] + 4, B[1] - 16, 'B') + D.txt(A[0] - 6, A[1] - 12, 'A');
      s += D.ln(O[0] + 6, O[1], B[0], B[1], 'dsh') + D.arc(...B, 60, 150, 180, 'θ', { lo: 12 }) + D.dim(470, O1[1], 470, O[1], 'R', { off: -12 }) + D.dim(O1[0], 350, B[0], 350, 'l', { off: 12 }) + D.ln(B[0], B[1] + 26, B[0], 360, 'dsh');
      s += D.couple(...O1, 36, false, 'ω_0', { c: 'k', lp: [O1[0] - 58, O1[1] - 6], a1: 110, a2: 200 }) + D.couple(...O1, 36, false, 'α_0', { c: 'k', lp: [O1[0] + 58, O1[1] - 6], a1: -20, a2: 70 });
      s += D.g(D.couple(...B, 34, false, 'ω', { c: 'r', lp: [B[0] + 4, B[1] - 50], a1: 100, a2: 140 }), { s: 3 });
      s += para(O, [0, -46.2], [-80, 46.2], { s: 3, u: 4, a: { dy: 12 } });
      s += D.g(vec(O, [0, -50], { c: 'k', l: 'a_aⁿ', dx: 16 }) + vec(O, [-40, 0], { c: 'k', l: 'a_aᵗ', dy: 12 }) + vec(O, [45, 0], { c: 'u', l: 'a_eⁿ', dy: -10 }) + vec(O, [0, 40], { c: 'u', l: 'a_eᵗ', dx: 14 }) + vec(O, dirv(150, 55), { c: 'r', l: 'a_r' }) + vec(O, dirv(240, 48), { c: 'g', l: 'a_C', dx: -10 }), { s: 4 });
      s += D.g(D.ln(...pol(...O, 40, 240), ...pol(...O, 120, 60), 'dsh') + D.txt(...pol(...O, 132, 60), 'y'), { s: 5 });
      return s;
    },
    steps: [
      ['读图', '圆盘绕边缘点 $O_1$ 转动，$ω_0$、$α_0$ 逆时针；AB 杆 B 端铰接，始终与圆盘相切。图示瞬时 $O_1O$ 铅直，O、B 等高，OB = l，AB 与 OB 夹角为 θ，$sinθ=#frac{R}{l}$。'],
      ['一点两系', '取圆心 O 为动点：O 到 AB 的距离恒为 R，相对 AB 做平行于 AB 的直线运动。动系：固连于 AB；定系：固连于支座。'],
      ['三种运动', '绝对运动：O 以 $O_1$ 为圆心的圆周运动；相对运动：平行于 AB 的直线运动；牵连运动：AB 绕 B 的定轴转动。'],
      ['速度分析', '$v_a=Rω_0$，水平向左；$v_e$ ⊥ OB，$v_r$∥AB：$$v_e=v_atanθ=Rω_0tanθ，v_r=#frac{Rω_0}{cosθ}$$$$ω=#frac{v_e}{OB}=#frac{R^2ω_0}{l#sqrt{l^2-R^2}}$$逆时针。'],
      ['加速度各项', '$a_a^n=Rω_0^2$，指向 $O_1$；$a_a^t=Rα_0$，⊥ $O_1O$；$a_e^n=lω^2$，指向 B；$a_e^t=lα$，⊥ OB（设向上）；$a_r$∥AB；$a_C=2ωv_r$，⊥ AB。$$a_a^n+a_a^t=a_e^n+a_e^t+a_r+a_C$$'],
      ['投影', '向垂直于 AB 的 y 轴投影，$a_r$ 不出现，$a_C$ 与 y 轴反向：$$-Rω_0^2cosθ-Rα_0sinθ=lω^2sinθ+lαcosθ-2ωv_r$$'],
      ['解出 α', '代入 ω、$v_r$：$$α=#frac{R^3ω_0^2(2l^2-R^2)}{l^2#sqrt{(l^2-R^2)^3}}-#frac{R}{l}(#frac{Rα_0}{#sqrt{l^2-R^2}}+ω_0^2)$$α 为正时与所设 $a_e^t$ 的转向（顺时针）一致。']
    ]
  }],
  write: [['解：动点：圆心 O；动系：AB 杆；定系：支座。$sinθ=R/l$。'], '$v_a=Rω_0，v_e=v_atanθ=Rω_0tanθ，v_r=#frac{Rω_0}{cosθ}$', '$ω=#frac{v_e}{l}=#frac{R^2ω_0}{l#sqrt{l^2-R^2}}$（逆时针）', '$a_a^n+a_a^t=a_e^n+a_e^t+a_r+a_C，a_C=2ωv_r$', ['向垂直于 AB 的 y 轴投影：'], '$-Rω_0^2cosθ-Rα_0sinθ=lω^2sinθ+lαcosθ-2ωv_r$', '$α=#frac{R^3ω_0^2(2l^2-R^2)}{l^2#sqrt{(l^2-R^2)^3}}-#frac{R}{l}(#frac{Rα_0}{#sqrt{l^2-R^2}}+ω_0^2)$', ['答：ω、α 如上。']],
  rd: ['接触点的相对轨迹不明显，改取圆心 O。', '$v_a$ 是对角线，$v_e$、$v_r$ 是两条边。', 'OB = l，$tanθ=R/#sqrt{l^2-R^2}$。', '绝对加速度、牵连加速度都各有切向、法向两项。', 'y 轴垂直于 AB，消去未知的 $a_r$。', '$a_C$ 与 y 轴反向，取负号。', '', ''],
  ans: '$ω=#frac{R^2ω_0}{l#sqrt{l^2-R^2}}$（逆时针）；$α=#frac{R^3ω_0^2(2l^2-R^2)}{l^2#sqrt{(l^2-R^2)^3}}-#frac{R}{l}(#frac{Rα_0}{#sqrt{l^2-R^2}}+ω_0^2)$。',
  pit: ['动点不要取接触点；取到 AB 距离不变的圆心 O。', '投影轴选垂直于 $a_r$ 的方向，可消去一个未知量。']
});

/* ================= 思考与练习 1～4 ================= */
reg({
  id: 'h23-1', nav: '1', short: '动点选择与牵连速度', no: '第 1 题', think: 1,
  tag: 'P126 · 第 1 题 · 问答题', title: '动点的选用原则；什么是牵连速度；动系上任一点的速度是否就是牵连速度？',
  orig: '动点的选用原则是什么？什么是牵连速度？动系上任一点的速度是否就是动点的牵连速度？', given: '', ask: '回答',
  kp: ['t23-4', 't23-3'],
  sum: ['动系上任一点的速度是否为牵连速度', '不是，只有牵连点（与动点重合的点）的速度才是'],
  variants: [{
    kst: { 0: ['t23-4'], 1: ['t23-3'] },
    qz: { 1: ['动系上任一点的速度是否就是动点的牵连速度？', ['是', '不是'], 1, '动系不做平移时，其上各点的速度各不相同。'] },
    steps: [
      ['动点的选用原则', '动点相对动系要有相对运动，动点与动系不能选在同一构件上；动点的相对轨迹要明显。常取两构件的连接点或接触点为动点。'],
      ['牵连速度', '某瞬时动系上与动点重合的点（牵连点）相对定系的速度称为牵连速度 $v_e$。动系上其他点的速度一般与它不同；只有动系平移时，各点速度才相同。']
    ]
  }],
  write: [['答：（1）动点相对动系应有相对运动，动点与动系不在同一构件上，且相对轨迹应明显。'], ['（2）某瞬时动系上与动点重合的点相对定系的速度称为牵连速度。'], ['（3）不是。只有牵连点的速度才是牵连速度；动系平移时各点速度相同，才可用任一点的速度。']],
  ans: '原则：动点相对动系有相对运动、不在同一构件上、相对轨迹明显。牵连速度是牵连点相对定系的速度。动系上任一点的速度一般不是牵连速度。', pit: []
});
reg({
  id: 'h23-2', nav: '2', short: '地球自转与科氏加速度', no: '第 2 题', think: 1,
  tag: 'P126 · 第 2 题 · 问答题', title: '考虑地球自转，在地球上运动的物体是否都有科氏加速度？',
  orig: '如果考虑地球的自转，在地球上任何地方运动的物体（视质点）是否都有科氏加速度出现？为什么？', given: '', ask: '判断并说明理由',
  kp: ['t23-8'],
  sum: ['地球上运动的物体是否都有科氏加速度', '不一定；相对速度与地轴平行时为零'],
  variants: [{
    kst: { 0: ['t23-8'] },
    qz: { 1: ['在地球上运动的物体是否都有科氏加速度？', ['都有', '不一定'], 1, '$a_C=2ωv_rsinθ$，θ = 0° 或 180° 时为零。'] },
    steps: [
      ['分析', '以地球为动系，牵连运动是绕地轴的转动，ω 沿地轴。物体相对地面的速度为 $v_r$：$$a_C=2ω*v_r，a_C=2ωv_rsinθ$$θ 为 ω 与 $v_r$ 的夹角。'],
      ['结论', '不一定。$v_r$ 与地轴平行时（例如在赤道上沿南北方向运动），θ = 0° 或 180°，$a_C=0$；其余情况都有科氏加速度。']
    ]
  }],
  write: [['答：不一定。取地球为动系，$a_C=2ω*v_r$，大小 $2ωv_rsinθ$。当物体的相对速度与地轴平行（如在赤道上沿南北方向运动）时，$a_C=0$；其他情况都有科氏加速度。']],
  ans: '不一定。相对速度与地轴平行时（如在赤道上沿南北方向运动）$a_C=0$。', pit: []
});
reg({
  id: 'h23-3', nav: '3', short: '绝对速度为零', no: '第 3 题', think: 1,
  tag: 'P126 · 第 3 题 · 问答题', title: '某瞬时 $v_a=0$，是否 $v_r=0$ 及 $v_e=0$？',
  orig: '某瞬时动点的绝对速度 $v_a=0$，是否动点的相对速度 $v_r=0$ 及牵连速度 $v_e=0$？为什么？', given: '', ask: '判断并说明理由',
  kp: ['t23-5'],
  sum: ['$v_a=0$ 时 $v_r$、$v_e$ 是否为零', '不一定，二者可等值反向'],
  variants: [{
    kst: { 0: ['t23-5'] },
    qz: { 0: ['$v_a=0$ 时，$v_r$、$v_e$ 是否一定为零？', ['一定都为零', '不一定'], 1, '$v_e+v_r=0$ 只要求二者等值反向。'] },
    svg() {
      let s = '<rect x="40" y="150" width="380" height="24" class="body"/>' + circ([52, 162], 12) + circ([408, 162], 12) + D.hatch(20, 196, 440, 196, 1);
      s += '<rect x="210" y="96" width="34" height="54" class="body"/>' + D.txt(227, 86, 'M');
      s += D.af(330, 140, 70, 0, { c: 'u', g: 0, l: 'v_e', lp: [410, 136] }) + D.af(210, 122, 70, 180, { c: 'r', g: 0, l: 'v_r', lp: [126, 118] });
      return s;
    },
    steps: [
      ['分析', '由速度合成定理 $v_a=v_e+v_r=0$，只能得出 $v_e=-v_r$，即二者大小相等、方向相反，不能得出二者都为零。'],
      ['举例', '传送带以速度 $v_e$ 向右运行，人以相同的速率相对传送带向左走：$v_r=-v_e$，人相对地面静止，$v_a=0$，但 $v_e$、$v_r$ 都不为零。']
    ]
  }],
  write: [['答：不一定。$v_a=v_e+v_r=0$ 只说明 $v_e$ 与 $v_r$ 等值反向，二者可以都不为零，例如人在运行的传送带上以相同速率反向行走。']],
  ans: '不一定。$v_e$ 与 $v_r$ 等值反向时 $v_a=0$。', pit: []
});
// 第 4 题图 a：曲柄 + 弧形槽平移构件
const Q4A = { O: [70, 330], A: [220, 230], Cc: [420, 330] };
function q4a() {
  const { O, A, Cc } = Q4A, Rr = mag(vm(Cc, A)), a1 = ang(vm(Cc, A));
  const arc = (r, aa, bb) => { const p = pol(...Cc, r, aa), q = pol(...Cc, r, bb); return `M${f(p[0])},${f(p[1])} A${f(r)},${f(r)} 0 0 1 ${f(q[0])},${f(q[1])}`; };
  let s = `<path d="${arc(Rr, 140, 215)}" class="slot"/><path d="${arc(Rr, 140, 215)}" class="slotI"/>` + D.rod([[Cc[0] - Rr + 18, 330], [480, 330]]) + guideH(330, 300, 330, 9) + guideH(330, 400, 430, 9);
  s += D.rod([O, A]) + blk(A, a1 - 90, 22, 16) + D.fixed(...O) + D.pin(...A, { r: 4 }) + D.txt(O[0] - 16, O[1] - 6, 'O') + D.txt(A[0] + 22, A[1] + 14, 'A');
  const va = dirv(ang(vm(O, A)) + 90, 80), et = dirv(a1 + 90);
  s += D.g(D.ln(...sp(A, va), ...sp(A, [-60, 0]), 'dsh') + D.ln(...sp(A, [-60, 0]), ...sp(A, dirv(a1 - 90, 70)), 'dsh') + vec(A, va, { c: 'k', l: 'v_a' }) + vec(A, [-60, 0], { c: 'u', l: 'v_e', dy: -8 }) + vec(A, dirv(a1 - 90, 70), { c: 'r', l: 'v_r' }), { dk: 1 });
  const dd = crs([-1, 0], et), ka = crs(va, et) / dd, kb = crs([-1, 0], va) / dd;
  s += para(A, [-ka, 0], mul(et, kb), { s: 1, a: { dx: 10 } });
  return s;
}
// 第 4 题图 b：折杆绕 O 转动，小环 M 套在固定水平杆上
const Q4B = { O: [440, 60], Kc: [240, 140], y: 250 };
function q4b() {
  const { O, Kc, y } = Q4B, M = [Kc[0] + (y - Kc[1]) / Math.tan(60 * RAD), y], E = pol(...Kc, 230, -60);
  let s = D.rod([[50, y], [480, y]]) + D.wall(50, y - 40, y + 40, 1) + D.wall(480, y - 40, y + 40, -1) + D.rod([O, Kc, E]) + D.fixed(...O, 180) + D.txt(O[0] + 10, O[1] + 24, 'O');
  s += `<ellipse cx="${f(M[0])}" cy="${y}" rx="9" ry="13" class="body"/>` + D.txt(M[0] + 22, y + 24, 'M') + D.ln(...O, ...M, 'dsh');
  const ur = dirv(120), uw = dirv(210);
  s += D.g(D.ln(...sp(M, mul(uw, 60)), ...sp(M, [-104, 0]), 'dsh') + D.ln(...sp(M, mul(ur, 60)), ...sp(M, [-104, 0]), 'dsh') + vec(M, [-104, 0], { c: 'k', l: 'v_a', dy: -12 }) + vec(M, mul(uw, 60), { c: 'u', l: 'v_e' }) + vec(M, mul(ur, 60), { c: 'r', l: 'v_r' }), { dk: 1 });
  const ue = unit(rot(vm(O, M))), va = [-60, 0], dd = crs(ue, ur), a = crs(va, ur) / dd, b = crs(ue, va) / dd;
  s += para(M, mul(ue, a), mul(ur, b), { s: 1, a: { dy: 14 } }) + D.g(D.rt(...M, ang(vm(M, O)), ang(mul(ue, a)), 9), { s: 1 });
  return s;
}
reg({
  id: 'h23-4', nav: '4', short: '速度平行四边形找错', no: '第 4 题', think: 1,
  tag: 'P126 · 第 4 题 · 图 2-3-14', title: '图中的速度平行四边形有无错误？错在哪里？',
  orig: '图 2-3-14 中的速度平行四边形有无错误？错在哪里？', given: '', ask: '判断并改正',
  kp: ['t23-5', 't23-3', 't23-6'],
  sum: ['速度平行四边形的错误', 'a）$v_e$ 被画成对角线，应以 $v_a$ 为对角线；b）$v_e$ 应垂直于 OM，不是垂直于折杆'],
  variants: [{
    label: '图 a', kst: { 1: ['t23-5'] },
    qz: { 0: ['图 a 中哪个矢量被画成了对角线？', ['$v_e$', '$v_a$', '$v_r$'], 0, '速度平行四边形的对角线必须是绝对速度 $v_a$。'] },
    svg: q4a,
    steps: [
      ['读图', '曲柄 OA 绕 O 转动，A 端滑块在弧形槽内滑动，带槽构件沿水平导轨平移。动点：滑块 A；动系：带槽构件。'],
      ['错误与改正', '有错。$v_a$ ⊥ OA、$v_e$ 水平、$v_r$ 沿槽的切线，方位都对，但图中把 $v_e$ 画成了对角线。应以 $v_a$ 为对角线：$v_a=v_e+v_r$。']
    ]
  }, {
    label: '图 b', kst: { 1: ['t23-3'] },
    qz: { 0: ['图 b 中 $v_e$ 的方位对吗？', ['对，垂直于折杆', '不对，应垂直于 OM'], 1, '牵连点是折杆上与 M 重合的点，它绕 O 转动，速度垂直于 OM。'] },
    svg: q4b,
    steps: [
      ['读图', '折杆绕 O 转动，小环 M 同时套在折杆和固定水平杆上。动点：小环 M；动系：折杆。'],
      ['错误与改正', '有错。$v_e$ 是折杆上与 M 重合点的速度，该点绕 O 转动，$v_e$ 应垂直于 O、M 的连线，图中却画成垂直于折杆。$v_a$ 沿水平杆、$v_r$ 沿折杆，方位正确。']
    ]
  }],
  write: [['答：都有错误。a）$v_a$、$v_e$、$v_r$ 方位正确，但把 $v_e$ 画成了对角线，应以 $v_a$ 为对角线。'], ['b）牵连点绕 O 转动，$v_e$ 应垂直于 OM，图中画成垂直于折杆是错的。']],
  ans: 'a）应以 $v_a$ 为平行四边形的对角线；b）$v_e$ 应垂直于 OM。', pit: ['对角线只能是绝对速度。', '牵连速度垂直于牵连点的转动半径。']
});

/* ================= 第 5 题 滑块摇杆机构 ================= */
const Q5 = { O1: [150, 120], O2: [150, 280], a: 160 };   // 8 px = 1 cm
function q5pos(ps, b) {
  const { O1, O2, a } = Q5, u = dirv(ps);
  if (!b) { const A = sp(O1, mul(u, a)); return { A, s1: a, be: ang(vm(O2, A)), l2: mag(vm(O2, A)) }; }
  const L2 = 2 * a * Math.cos(30 * RAD), w = vm(O2, O1), bb = 2 * dot(w, u), cc = dot(w, w) - L2 * L2, s1 = (-bb + Math.sqrt(bb * bb - 4 * cc)) / 2, A = sp(O1, mul(u, s1));
  return { A, s1, be: ang(vm(O2, A)), l2: L2 };
}
function q5vel(ps, b) {   // ω1 = 3 rad/s（逆时针），速度 cm/s
  const q = q5pos(ps, b), [dbe] = der(x => q5pos(x / RAD, b).be * RAD, ps * RAD), w2 = dbe * 3;
  const u2 = dirv(q.be), u1 = dirv(ps);
  if (!b) { const va = dirv(ps + 90, q.s1 / 8 * 3), vr = mul(u2, dot(va, u2)), ve = add(va, mul(vr, -1)); return { q, w2, va, ve, vr }; }
  const ve = dirv(ps + 90, q.s1 / 8 * 3), va = dirv(q.be + 90, q.l2 / 8 * w2), vr = add(va, mul(ve, -1));
  return { q, w2, va, ve, vr };
}
function q5svg(P, b) {
  const { O1, O2 } = Q5, v = q5vel(P.ps, b), { A, be } = v.q;
  let s = D.ln(...O1, ...O2, 'dsh') + D.fixed(...O1, 90) + D.fixed(...O2, 90);
  s += b ? D.rod([O1, sp(O1, dirv(P.ps, 330))]) + D.rod([O2, A]) + blk(A, P.ps, 30, 18) : D.rod([O1, A]) + D.rod([O2, sp(O2, dirv(be, 320))]) + blk(A, be, 30, 18);
  s += D.pin(...O1) + D.pin(...O2) + D.pin(...A, { r: 4 }) + D.txt(O1[0] + 22, O1[1] + 24, 'O_1') + D.txt(O2[0] + 28, O2[1] + 8, 'O_2') + D.txt(...add(pol(...A, 26, (b ? P.ps : be) - 90), [0, 5]), 'A');
  s += D.couple(...O1, 26, false, 'ω_1', { c: 'k', lp: [O1[0] + 2, O1[1] - 36], a1: 60, a2: 170 }) + D.dim(100, O1[1], 100, O2[1], 'a', { off: 12 });
  if (Math.abs(P.ps - 30) < 1) s += D.arc(...O2, 50, 60, 90, '30°', { lo: 14 }) + D.arc(...A, 40, 210, 240, '30°', { lo: b ? 30 : 16 });
  s += para(A, mul(v.ve, 1.2), mul(v.vr, 1.2), { s: 2 });
  return s;
}
const q5steps = b => [
  ['读图', '$O_1O_2=a$ = 20 cm，$ω_1$ = 3 rad/s（逆时针）。图示瞬时 $O_1O_2$ 铅直，$∠O_2=∠A$ = 30°，△$O_1O_2A$ 为等腰三角形：$O_1A=a$ = 20 cm，$O_2A=2acos30°$ = 34.64 cm。'],
  b ? ['一点两系', '滑块与 $O_2A$ 铰接，沿 $O_1A$ 滑动。动点：滑块 A（在 $O_2A$ 上）；动系：杆 $O_1A$；定系：机架。绝对运动：绕 $O_2$ 的圆周；相对运动：沿 $O_1A$ 的直线；牵连运动：绕 $O_1$ 的转动。']
    : ['一点两系', '滑块与 $O_1A$ 铰接，沿 $O_2A$ 滑动。动点：滑块 A（在 $O_1A$ 上）；动系：摇杆 $O_2A$；定系：机架。绝对运动：绕 $O_1$ 的圆周；相对运动：沿 $O_2A$ 的直线；牵连运动：绕 $O_2$ 的转动。'],
  b ? ['速度分析', '$v_e=O_1A·ω_1$ = 60 cm/s，⊥ $O_1A$；$v_a$ ⊥ $O_2A$，$v_r$ 沿 $O_1A$。$v_a$ 与 $v_e$ 夹角 30°，$v_a$ 为对角线：$$v_a=#frac{v_e}{cos30°}=#frac{60}{0.866}=69.28 #t{cm/s}$$']
    : ['速度分析', '$v_a=O_1A·ω_1$ = 60 cm/s，⊥ $O_1A$；$v_e$ ⊥ $O_2A$，$v_r$ 沿 $O_2A$。$v_a$ 与 $v_e$ 夹角 30°：$$v_e=v_acos30°=60*0.866=51.96 #t{cm/s}$$'],
  b ? ['结果', '$$ω_2=#frac{v_a}{O_2A}=#frac{69.28}{34.64}=2 #t{rad/s}$$逆时针。'] : ['结果', '$$ω_2=#frac{v_e}{O_2A}=#frac{51.96}{34.64}=1.5 #t{rad/s}$$逆时针。']
];
const q5var = b => ({
  label: b ? '图 b' : '图 a', phn: ['读题', '一点两系', '速度分析', '结果'], ph: [0, 1, 2, 3],
  kst: { 1: ['t23-4'], 2: ['t23-6'] },
  qz: { 1: [b ? '图 b 中动点取在哪个构件上？' : '图 a 中动点取在哪个构件上？', ['$O_1A$', '$O_2A$'], b ? 1 : 0, b ? '滑块与 $O_2A$ 铰接，相对 $O_1A$ 滑动。' : '滑块与 $O_1A$ 铰接，相对 $O_2A$ 滑动。'] },
  params: { ps: { label: 'O₁A 的转角', min: 0, max: 110, step: 1, val: 30, fmt: deg } },
  anim: { k: 'ps', speed: 20, mode: 'bounce' }, tools: [animTool(), jumpTool('回到图示位置', 'ps', 30)], set: setAll(4, 'ps', 30),
  readout: P => { const v = q5vel(P.ps, b); return `$v_a$ = ${n1(mag(v.va))} cm/s，$v_e$ = ${n1(mag(v.ve))} cm/s，$ω_2$ = <b>${n3(Math.abs(v.w2))} rad/s</b>（${cw(v.w2)}）`; },
  svg: P => q5svg(P, b), steps: q5steps(b),
  write: b ? [['b）动点：滑块 A（在 $O_2A$ 上）；动系：$O_1A$。'], '$v_e=O_1A·ω_1=20*3=60 #t{cm/s}$', '$v_a=#frac{v_e}{cos30°}=69.28 #t{cm/s}$', '$ω_2=#frac{v_a}{O_2A}=#frac{69.28}{34.64}=2 #t{rad/s}$', ['答：$ω_2$ = 2 rad/s，逆时针。']]
    : [['a）动点：滑块 A（在 $O_1A$ 上）；动系：$O_2A$。'], '$v_a=O_1A·ω_1=20*3=60 #t{cm/s}$', '$v_e=v_acos30°=51.96 #t{cm/s}$', '$ω_2=#frac{v_e}{O_2A}=#frac{51.96}{34.64}=1.5 #t{rad/s}$', ['答：$ω_2$ = 1.5 rad/s，逆时针。']],
  rd: ['滑块铰接在哪根杆上，动点就取在哪根杆上。', b ? '$O_1A$ 是动系，$v_e$ 由 $ω_1$ 求。' : '$v_a$ 由曲柄 $O_1A$ 的转动求出。', b ? '$v_a$ 为对角线，$v_e$ 是它在垂直于 $O_1A$ 方向的分量。' : '$v_e$ 是 $v_a$ 在垂直于 $O_2A$ 方向的分量。', b ? '$v_a$ 是 $O_2A$ 上 A 点的速度。' : '$v_e$ 是 $O_2A$ 上与 A 重合点的速度。', ''],
  ans: b ? 'b）$ω_2$ = 2 rad/s（逆时针）。' : 'a）$ω_2$ = 1.5 rad/s（逆时针）。'
});
reg({
  id: 'h23-5', nav: '5', short: '滑块摇杆角速度', no: '第 5 题',
  tag: 'P126 · 第 5 题 · 图 2-3-15', title: '两种滑块摇杆机构，求图示位置杆 O₂A 的角速度',
  orig: '如图 2-3-15 所示两种滑块摇杆机构中，已知两轴间的距离 $O_1O_2=a$ = 20 cm，$ω_1$ = 3 rad/s。求图示位置时杆 $O_2A$ 的角速度。',
  given: '$O_1O_2=a$ = 20 cm，$ω_1$ = 3 rad/s（逆时针）；图示 $∠O_2=∠A$ = 30°', ask: '$O_2A$ 的角速度 $ω_2$',
  kp: ['t23-4', 't23-5', 't23-6'],
  sum: ['杆 O₂A 的角速度', 'a）$ω_2$ = 1.5 rad/s；b）$ω_2$ = 2 rad/s'],
  variants: [q5var(0), q5var(1)],
  ans: 'a）$ω_2$ = 1.5 rad/s；b）$ω_2$ = 2 rad/s，均为逆时针。',
  pit: ['两图结构相似，动点、动系不同：滑块铰接在哪根杆上，动点就取在哪根杆上。']
});

/* ================= 第 6 题 ================= */
const Q6 = { B: [300, 220], r: 60 };
function q6pos(bt) {   // bt：AG 在 B 右侧向下与水平线的夹角（度）
  const { B, r } = Q6, xD = 2 * r * Math.cos(30 * RAD), Dp = [B[0] + xD, B[1] + xD * Math.tan(bt * RAD)], A = pol(...B, 2 * r, 180 - bt), O = [B[0] - xD, B[1]];
  return { Dp, A, O, th: ang(vm(O, A)) };
}
function q6vel(bt) {   // v = 1（向下），r = 1；返回 ω_AB、ω_OC（逆时针为正，单位 v/r）
  const xD = 2 * Math.cos(30 * RAD), btr = bt * RAD, wAB = -(Math.cos(btr) ** 2) / xD;   // dβ/dt = cos²β/xD，β 增大为顺时针
  const [dth] = der(x => q6pos(x / RAD).th * RAD, btr), wOC = dth * (-wAB);
  return { wAB, wOC };
}
reg({
  id: 'h23-6', nav: '6', short: '杆 OC 的角速度', no: '第 6 题',
  tag: 'P127 · 第 6 题 · 图 2-3-16', title: '杆 ED 等速下滑，求图示瞬时杆 OC 的角速度',
  orig: '如图 2-3-16 所示机构中，杆 ED 以等速 v 沿铅直滑道向下运动。在图示瞬时，杆 CO 铅直，杆 CO 平行于杆 ED，AB = BD = 2r。试求此时杆的角速度。',
  given: 'ED 以 v 匀速向下；图示 CO 铅直，AG 与水平线成 30°，AB = BD = 2r，O 与 B 等高', ask: '杆 OC 的角速度 $ω_{OC}$',
  kp: ['t23-4', 't23-3', 't23-5'],
  sum: ['杆 OC 的角速度', '$ω_{OC}=#frac{#sqrt{3}v}{4r}$（顺时针）'],
  variants: [{
    phn: ['读题', '第一次合成', '第二次合成', '结果'], ph: [0, 1, 2, 3],
    kst: { 1: ['t23-4', 't23-3'], 2: ['t23-5'] },
    qz: { 1: ['求 AG 的角速度时，动点取哪一点？', ['杆 ED 上的 D', '杆 AG 上的 D'], 0, 'D 处套筒与 ED 铰接，沿 AG 滑动；ED 的运动已知。'] },
    params: { bt: { label: 'AG 与水平线的夹角', min: 18, max: 42, step: 0.5, val: 30, fmt: v => n1(v) + '°' } },
    anim: { k: 'bt', speed: 6, mode: 'bounce' }, tools: [animTool(), jumpTool('回到图示位置', 'bt', 30)], set: setAll(4, 'bt', 30),
    readout: P => { const q = q6vel(P.bt); return `$ω_{AB}$ = ${n3(Math.abs(q.wAB))} v/r（顺时针），$ω_{OC}$ = <b>${n3(Math.abs(q.wOC))} v/r</b>（${cw(q.wOC)}）`; },
    svg(P) {
      const { B, r } = Q6, { Dp, A, O, th } = q6pos(P.bt), G = pol(...B, 2 * r + 70, -P.bt), Cp = pol(...O, 190, th);
      let s = D.rod([A, G]) + D.rod([O, Cp]) + D.rod([Dp, [Dp[0], Dp[1] - 210]]) + guideV(Dp[0], 70, 130, 8) + blk(A, th, 18, 30) + blk(Dp, -P.bt, 30, 20) + D.fixed(...O) + D.fixed(...B);
      s += D.pin(...A, { r: 4 }) + D.pin(...Dp, { r: 4 }) + D.ln(O[0] + 6, O[1], B[0] + 160, B[1], 'dsh') + D.arc(...B, 54, -P.bt, 0, (P.bt % 1 ? n1(P.bt) : Math.round(P.bt)) + '°', { lo: 18 });
      s += D.txt(O[0] - 18, O[1] + 2, 'O') + D.txt(A[0] - 24, A[1] + 4, 'A') + D.txt(B[0] - 2, B[1] - 16, 'B') + D.txt(Dp[0] - 4, Dp[1] + 30, 'D') + D.txt(...add(pol(...G, 14, -P.bt), [0, 5]), 'G') + D.txt(Cp[0] + 14, Cp[1] + 4, 'C') + D.txt(Dp[0] + 20, Dp[1] - 196, 'E');
      s += D.af(Dp[0] + 34, Dp[1] - 120, 50, 270, { g: 0, l: 'v', lp: [Dp[0] + 48, Dp[1] - 80] });
      const q = q6vel(P.bt), kv_ = 90, bDir = dirv(-P.bt), va = [0, -kv_], vr = mul(bDir, dot(va, bDir)), ve = add(va, mul(vr, -1));
      s += para(Dp, ve, vr, { s: 1 });
      const vA = mul(rot(vm(B, A)), q.wAB / r * kv_), uO = unit(vm(O, A)), vr2 = mul(uO, dot(vA, uO)), ve2 = add(vA, mul(vr2, -1));
      s += para(A, ve2, vr2, { s: 2, a: { dy: -6 } });
      return s;
    },
    steps: [
      ['读图', 'ED 以 v 匀速向下，D 处套筒套在 AG 上；AG 绕固定铰 B 转动，A 端套筒套在 OC 上。图示瞬时 OC 铅直，AG 与水平线成 30°，AB = BD = 2r，O 与 B 等高。'],
      ['第一次合成：求 ω_AB', '动点：ED 上的 D；动系：AG；定系：机架。$v_a=v$，铅直向下；$v_e$ ⊥ BD，$v_r$ 沿 BD：$$v_e=vcos30°=#frac{#sqrt{3}}{2}v，ω_{AB}=#frac{v_e}{BD}=#frac{#sqrt{3}v}{4r}$$顺时针。'],
      ['第二次合成：A 点', '动点：AG 上的 A；动系：OC；定系：机架。$v_a=AB·ω_{AB}=#frac{#sqrt{3}}{2}v$，⊥ AB；$v_e$ ⊥ OC（水平），$v_r$ 沿 OC：$$v_e=v_asin30°=#frac{#sqrt{3}}{4}v$$'],
      ['结果', '$OA=AB·sin30°=r$：$$ω_{OC}=#frac{v_e}{OA}=#frac{#sqrt{3}v}{4r}$$由 $v_e$ 向右，$ω_{OC}$ 为顺时针。']
    ]
  }],
  write: [['解：（1）动点：ED 上的 D；动系：AG。'], '$v_e=vcos30°=#frac{#sqrt{3}}{2}v，ω_{AB}=#frac{v_e}{BD}=#frac{#sqrt{3}v}{4r}$', ['（2）动点：AG 上的 A；动系：OC。'], '$v_a=AB·ω_{AB}=#frac{#sqrt{3}}{2}v，v_e=v_asin30°=#frac{#sqrt{3}}{4}v$', '$ω_{OC}=#frac{v_e}{OA}=#frac{#sqrt{3}v}{4r}$', ['答：$ω_{OC}=#frac{#sqrt{3}v}{4r}$，顺时针。']],
  rd: ['ED 平移，D 的绝对速度就是 v。', '$v_e$ 是 v 在垂直于 BD 方向的分量。', '', 'A 的绝对速度由 AG 绕 B 转动求出，垂直于 AB。', 'OA 是 A 到 O 的铅直距离 $2rsin30°=r$。', ''],
  ans: '$ω_{OC}=#frac{#sqrt{3}v}{4r}$（顺时针）。',
  pit: ['要做两次速度合成：先由 D 求 AG 的角速度，再由 A 求 OC 的角速度。']
});

/* ================= 第 7 题 平底顶杆凸轮 ================= */
const Q7 = { O: [240, 330], R: 100, e: 40 };
reg({
  id: 'h23-7', nav: '7', short: '平底顶杆凸轮', no: '第 7 题',
  tag: 'P127 · 第 7 题 · 图 2-3-17', title: '平底顶杆凸轮机构，求 φ = 0° 时顶杆的速度',
  orig: '平底顶杆凸轮机构如图 2-3-17 所示，顶杆 AB 可沿导槽上下移动，偏心圆盘绕轴 O 转动，轴 O 位于顶杆轴线上。工作时顶杆的平底始终接触凸轮表面。该凸轮半径为 R，偏心距 OC = e，凸轮绕轴 O 转动的角速度 ω，OC 与水平线成夹角 φ。求当 φ = 0° 时，顶杆的速度。',
  given: '凸轮半径 R，OC = e，角速度 ω（逆时针），φ = 0°', ask: '顶杆 AB 的速度',
  kp: ['t23-4', 't23-5'],
  sum: ['顶杆的速度', '$v_{AB}=eω$（向上）'],
  variants: [{
    phn: ['读题', '一点两系', '速度分析'], ph: [0, 1, 2],
    kst: { 1: ['t23-4'], 2: ['t23-5'] },
    qz: { 1: ['动点取哪一点？', ['轮心 C', '凸轮与平底的接触点'], 0, '接触点在凸轮和平底上都在变化；C 到平底的距离恒为 R，相对顶杆做水平直线运动。'] },
    params: { ph: { label: '转角 φ', min: 0, max: 360, step: 1, val: 0, fmt: deg } },
    anim: { k: 'ph', speed: 50, mode: 'loop' }, tools: [animTool(), jumpTool('回到 φ = 0°', 'ph', 0)], set: setAll(3, 'ph', 0),
    readout: P => { const c = Math.cos(P.ph * RAD); return `$v_{AB}=eωcosφ$ = <b>${n3(Math.abs(c))} eω</b>（${c >= 0 ? '向上' : '向下'}）`; },
    svg(P) {
      const { O, R, e } = Q7, C = pol(...O, e, P.ph), yb = C[1] - R;
      let s = circ(C, R) + `<rect x="${O[0] - 130}" y="${f(yb - 16)}" width="260" height="16" class="body"/>` + D.rod([[O[0], yb - 16], [O[0], yb - 170]]) + guideV(O[0], 40, 90, 8) + D.fixed(...O) + kdot(C, 5);
      s += D.ln(...O, ...C, 'ln') + D.ln(O[0] - 140, O[1], O[0] + 140, O[1], 'dsh') + D.txt(O[0] - 16, O[1] - 8, 'O') + D.txt(C[0] + 4, C[1] - 12, 'C') + D.txt(O[0] + 18, yb - 160, 'A') + D.txt(O[0] + 140, yb - 22, 'B');
      if (Math.abs(P.ph) > 4 && Math.abs(P.ph - 360) > 4) s += D.arc(...O, 26, 0, P.ph > 180 ? P.ph - 360 : P.ph, 'φ', { lo: 10 });
      s += D.couple(...O, 70, false, 'ω', { c: 'k', lp: [O[0] - 70, O[1] - 76], a1: 100, a2: 150 });
      const va = dirv(P.ph + 90, 80), ve = [0, va[1]], vr = [va[0], 0];
      s += para(C, ve, vr, { s: 2, a: { dx: 16, dy: 6 }, e: { dx: -16, dy: 6 } });
      return s;
    },
    steps: [
      ['读题', '偏心圆盘半径 R，OC = e，以 ω 绕 O 转动；平底顶杆 AB 沿导槽上下移动，平底始终与凸轮接触，O 在顶杆轴线上。求 φ = 0° 时顶杆的速度。'],
      ['一点两系', '动点：轮心 C；动系：固连于顶杆；定系：机架。C 到平底的距离恒为 R，相对运动是平行于平底的水平直线运动；绝对运动：C 绕 O 的圆周；牵连运动：顶杆的铅直平移。'],
      ['速度分析', '$v_a=eω$，⊥ OC；$v_e$ 铅直，$v_r$ 水平：$$v_e=v_acosφ=eωcosφ$$φ = 0° 时 OC 水平，$v_a$ 铅直向上，$v_r=0$：$$v_{AB}=v_e=eω$$']
    ]
  }],
  write: [['解：动点：轮心 C；动系：顶杆 AB（平移）；定系：机架。'], '$v_a=eω（⊥OC），v_a=v_e+v_r$', '$v_e=v_acosφ=eωcosφ$', '$φ=0° 时，v_{AB}=v_e=eω$', ['答：φ = 0° 时顶杆的速度为 eω，向上。']],
  rd: ['C 到平底的距离不变，相对轨迹是水平直线。', '', '$v_e$ 是 $v_a$ 的铅直分量。', ''],
  ans: '$v_{AB}=eω$（向上）。', pit: ['顶杆平移，顶杆上各点的速度就是牵连速度。']
});

/* ================= 第 8 题 ================= */
const Q8 = { O1: [120, 80], O2: [400, 80], r: 110, xC: 260 };
reg({
  id: 'h23-8', nav: '8', short: '平行四边形机构 CD 杆', no: '第 8 题',
  tag: 'P127 · 第 8 题 · 图 2-3-18', title: '平行四边形机构带动 CD 杆，求 φ = 60° 时 CD 的速度和加速度',
  orig: '如图 2-3-18 所示机构中，$O_1A=O_2B$ = 100 mm，又 $O_1O_2=AB$，且杆 $O_1A$ 以匀角速度 ω = 2 rad/s 绕 $O_1$ 轴转动。AB 杆上有一套筒 C，此筒与 CD 杆相铰接，机构的各构件都在同一铅垂面内，求当 φ = 60° 时，CD 杆的速度和加速度。',
  given: '$O_1A=O_2B$ = 100 mm，$O_1O_2=AB$；ω = 2 rad/s（匀速，逆时针），φ = 60°', ask: 'CD 杆的速度和加速度',
  kp: ['t23-2', 't23-5', 't23-7'],
  sum: ['CD 杆的速度和加速度', 'v = 0.1 m/s，a = 0.346 m/s²（均向上）'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 4],
    kst: { 1: ['t23-2'], 2: ['t23-5'], 3: ['t23-7'] },
    qz: { 1: ['杆 AB 做什么运动？', ['曲线平移', '定轴转动'], 0, '$O_1ABO_2$ 是平行四边形，AB 始终水平，各点轨迹是半径 100 mm 的圆。'] },
    params: { ph: { label: '转角 φ', min: 25, max: 155, step: 1, val: 60, fmt: deg } },
    anim: { k: 'ph', speed: 25, mode: 'bounce' }, tools: [animTool(), jumpTool('回到 φ = 60°', 'ph', 60)], set: setAll(4, 'ph', 60),
    readout: P => { const c = Math.cos(P.ph * RAD), sn = Math.sin(P.ph * RAD); return `$v_{CD}=O_1A·ωcosφ$ = <b>${n3(Math.abs(0.2 * c))} m/s</b>（${c >= 0 ? '向上' : '向下'}），$a_{CD}=O_1A·ω^2sinφ$ = <b>${n3(0.4 * sn)} m/s²</b>（向上）`; },
    svg(P) {
      const { O1, O2, r, xC } = Q8, A = pol(...O1, r, -P.ph), Bp = pol(...O2, r, -P.ph), C = [xC, A[1]];
      let s = D.ln(O1[0], O1[1], O2[0] + 40, O2[1], 'dsh') + D.rod([O1, A]) + D.rod([O2, Bp]) + D.rod([A, Bp]) + D.rod([C, [xC, C[1] + 210]]) + guideV(xC, 260, 300, 8) + blk(C, 0, 30, 20);
      s += D.fixed(...O1, 180) + D.fixed(...O2, 180) + D.pin(...A) + D.pin(...Bp) + D.pin(...C, { r: 3 });
      s += D.txt(O1[0] - 22, O1[1] + 4, 'O_1') + D.txt(O2[0] + 26, O2[1] + 4, 'O_2') + D.txt(A[0] - 16, A[1] + 6, 'A') + D.txt(Bp[0] + 16, Bp[1] + 6, 'B') + D.txt(xC - 24, C[1] + 26, 'C') + D.txt(xC + 16, C[1] + 206, 'D');
      s += D.arc(...O2, 36, -P.ph, 0, 'φ', { lo: 12 }) + D.couple(...O1, 30, false, 'ω', { c: 'k', lp: [O1[0] - 44, O1[1] + 40], a1: -140, a2: -100 });
      const ve = dirv(90 - P.ph, 90), va = [0, ve[1]];
      s += para(C, ve, [-ve[0], 0], { s: 2, u: 3, r: { lp: [C[0] + ve[0] * -0.5, C[1] - 12] } });
      const ae = dirv(180 - P.ph, 100);
      s += para(C, ae, [-ae[0], 0], { s: 3, n: 'a', r: { dy: -16 } });
      return s;
    },
    steps: [
      ['读题', '$O_1A=O_2B$ = 100 mm，$O_1O_2=AB$，$O_1A$ 以 ω = 2 rad/s 匀速转动。AB 上的套筒 C 与铅直杆 CD 铰接。求 φ = 60° 时 CD 杆的速度和加速度。'],
      ['一点两系', '$O_1ABO_2$ 为平行四边形，AB 做曲线平移。动点：CD 上的 C；动系：杆 AB；定系：机架。绝对运动：铅直直线；相对运动：沿 AB 的水平直线；牵连运动：AB 的曲线平移。'],
      ['速度分析', '$v_e=v_A=O_1A·ω$ = 0.2 m/s，⊥ $O_1A$；$v_a$ 铅直，$v_r$ 水平：$$v_a=v_ecosφ=0.2*0.5=0.1 #t{m/s}$$向上。'],
      ['加速度分析', 'ω 不变，$a_e=a_A=O_1A·ω^2$ = 0.4 m/s²，沿 A 指向 $O_1$；$a_a$ 铅直，$a_r$ 水平。由 $a_a=a_e+a_r$：$$a_a=a_esinφ=0.4*0.866=0.346 #t{m/s^2}$$向上。']
    ]
  }],
  write: [['解：动点：CD 上的 C；动系：AB（曲线平移）；定系：机架。'], '$v_e=v_A=O_1A·ω=0.1*2=0.2 #t{m/s}$', '$v_a=v_ecosφ=0.2cos60°=0.1 #t{m/s}$', '$a_e=a_A=O_1A·ω^2=0.1*2^2=0.4 #t{m/s^2}$', '$a_a=a_esinφ=0.4sin60°=0.346 #t{m/s^2}$', ['答：CD 杆的速度 0.1 m/s、加速度 0.346 m/s²，均铅直向上。']],
  rd: ['AB 平移，牵连速度、牵连加速度就是 A 点的。', '', '$v_e$ 垂直于 $O_1A$，与铅直线夹角为 φ。', 'A 做匀速圆周运动，只有法向加速度。', '$a_e$ 沿 $AO_1$，与水平线夹角为 φ。', ''],
  ans: '$v_{CD}$ = 0.1 m/s，$a_{CD}$ = 0.346 m/s²（均向上）。',
  pit: ['AB 是曲线平移，$a_e$ 是 A 点的法向加速度，不为零。']
});

/* ================= 第 9 题 ================= */
const Q9 = { O: [120, 340], r: 160, xb: 380 };
reg({
  id: 'h23-9', nav: '9', short: '曲柄推动滑杆', no: '第 9 题',
  tag: 'P127 · 第 9 题 · 图 2-3-19', title: '曲柄推动滑杆 BC 上升，求 θ = 30° 时 BC 的速度和加速度',
  orig: '如图 2-3-19 所示，曲柄 OA 长 0.40 m，以匀角速度 ω = 0.5 rad/s 绕 O 轴逆时针方向转动，通过曲柄的 A 端推动滑杆 BC 沿铅垂方向上升。试求曲柄 OA 与水平线的夹角 θ = 30° 时，滑杆 BC 的速度和加速度。',
  given: 'OA = 0.40 m，ω = 0.5 rad/s（匀速，逆时针），θ = 30°', ask: '滑杆 BC 的速度和加速度',
  kp: ['t23-4', 't23-5', 't23-7'],
  sum: ['滑杆 BC 的速度和加速度', 'v = 0.173 m/s（向上），a = 0.05 m/s²（向下）'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 4],
    kst: { 1: ['t23-4'], 2: ['t23-5'], 3: ['t23-7'] },
    params: { th: { label: '转角 θ', min: 5, max: 75, step: 1, val: 30, fmt: deg } }, vb: '40 30 440 450',
    anim: { k: 'th', speed: 15, mode: 'bounce' }, tools: [animTool(), jumpTool('回到 θ = 30°', 'th', 30)], set: setAll(4, 'th', 30),
    readout: P => { const c = Math.cos(P.th * RAD), sn = Math.sin(P.th * RAD); return `$v_{BC}=OA·ωcosθ$ = <b>${n3(0.2 * c)} m/s</b>（向上），$a_{BC}=OA·ω^2sinθ$ = <b>${n3(0.1 * sn)} m/s²</b>（向下）`; },
    svg(P) {
      const { O, r, xb } = Q9, A = pol(...O, r, P.th), y0 = A[1];
      let s = `<path d="M${xb},${f(y0 - 300)} L${xb + 30},${f(y0 - 300)} L${xb + 30},${f(y0 + 300)} L${xb},${f(y0 + 300)} L${xb},${f(y0)} L170,${f(y0)} L180,${f(y0 - 40)} L${xb},${f(y0 - 70)} Z" class="body"/>`;
      s += guideV(xb + 15, 50, 100, 23) + guideV(xb + 15, 420, 470, 23) + D.rod([O, A]) + D.fixed(...O) + D.pin(...A, { r: 4 }) + D.ln(...O, O[0] + 200, O[1], 'dsh');
      s += D.txt(O[0] - 18, O[1] + 2, 'O') + D.txt(A[0] + 4, A[1] + 22, 'A') + D.txt(176, y0 - 50, 'B') + D.txt(xb + 46, y0 + 120, 'C') + D.arc(...O, 50, 0, P.th, 'θ', { lo: 12 });
      s += D.couple(...O, 30, false, 'ω', { c: 'k', lp: [O[0] - 40, O[1] - 30], a1: 100, a2: 170 });
      const va = dirv(P.th + 90, 90), aa = dirv(P.th + 180, 90);
      s += para(A, [0, va[1]], [va[0], 0], { s: 2, u: 3 }) + para(A, [0, aa[1]], [aa[0], 0], { s: 3, n: 'a', a: { lp: add(sp(A, mul(aa, 0.5)), [8, -12]) } });
      return s;
    },
    steps: [
      ['读题', '曲柄 OA = 0.4 m，以 ω = 0.5 rad/s 逆时针匀速转动，A 端推动滑杆 BC 沿铅直方向运动。求 θ = 30° 时 BC 的速度和加速度。'],
      ['一点两系', '动点：曲柄端点 A；动系：滑杆 BC；定系：机架。绝对运动：绕 O 的圆周；相对运动：沿滑杆水平底面的直线；牵连运动：BC 的铅直平移。'],
      ['速度分析', '$v_a=OA·ω$ = 0.2 m/s，⊥ OA；$v_e$ 铅直，$v_r$ 水平：$$v_e=v_acosθ=0.2*0.866=0.173 #t{m/s}$$向上。'],
      ['加速度分析', '$a_a=OA·ω^2$ = 0.1 m/s²，指向 O；$a_e$ 铅直，$a_r$ 水平。由 $a_a=a_e+a_r$：$$a_e=a_asinθ=0.1*0.5=0.05 #t{m/s^2}$$向下，滑杆在减速上升。']
    ]
  }],
  write: [['解：动点：曲柄端点 A；动系：滑杆 BC（平移）；定系：机架。'], '$v_a=OA·ω=0.4*0.5=0.2 #t{m/s}$', '$v_{BC}=v_e=v_acosθ=0.2cos30°=0.173 #t{m/s}$', '$a_a=OA·ω^2=0.4*0.5^2=0.1 #t{m/s^2}$', '$a_{BC}=a_e=a_asinθ=0.1sin30°=0.05 #t{m/s^2}$', ['答：滑杆 BC 的速度 0.173 m/s，向上；加速度 0.05 m/s²，向下。']],
  rd: ['A 在滑杆底面上滑动，相对轨迹是水平直线。', '', '$v_e$ 是 $v_a$ 的铅直分量。', '匀速转动，$a_a$ 只有法向分量，指向 O。', '$a_a$ 的铅直分量向下。', ''],
  ans: '$v_{BC}$ = 0.173 m/s（向上），$a_{BC}$ = 0.05 m/s²（向下）。',
  pit: ['$a_a$ 指向 O，其铅直分量向下，滑杆在减速上升。']
});

/* ================= 第 10 题 ================= */
const Q10 = { B: [150, 100], y: 300, k: 2.5 };
function q10(x) {   // x：A 到 B 的水平距离（mm），vA = 160 mm/s
  const r = [x, -80], L = mag(r), w = 160 * 80 / (L * L), al = -2 * 160 * 160 * 80 * x / (L ** 4);
  const u = unit(r), va = [160, 0], vrs = dot(va, u), vr = mul(u, vrs), ve = add(va, mul(vr, -1)), n = rot(u);
  const aen = mul(u, -L * w * w), aet = mul(n, L * al), ac = mul(n, 2 * w * vrs), ar = add(mul(aen, -1), mul(aet, -1), mul(ac, -1));
  return { L, w, al, va, vr, ve, aen, aet, ac, ar, vrs };
}
reg({
  id: 'h23-10', nav: '10', short: '轮心带动杆 AC', no: '第 10 题',
  tag: 'P127 · 第 10 题 · 图 2-3-20', title: '轮心 A 匀速运动，求图示瞬时杆 AC 的角速度和角加速度',
  orig: '如图 2-3-20 所示平面机构中，已知轮心 A 的速度 $v_A$ = 160 mm/s，加速度 $a_A=0$。试求图示瞬时杆 AC 的角速度和角加速度。',
  given: '$v_A$ = 160 mm/s（向右），$a_A=0$；图示 A 在 B 右下方，水平距离 60 mm，铅直距离 80 mm', ask: '杆 AC 的角速度和角加速度',
  kp: ['t23-4', 't23-5', 't23-8'],
  sum: ['杆 AC 的角速度和角加速度', '$ω_{AC}$ = 1.28 rad/s（逆时针），$α_{AC}$ = 2.46 rad/s²（顺时针）'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 4, 4],
    kst: { 1: ['t23-4'], 2: ['t23-5'], 3: ['t23-8'] },
    qz: { 1: ['动系固连于哪个构件？', ['套筒 B', '杆 AC', '轮 A'], 0, '杆 AC 做平面运动；套筒绕 B 定轴转动，角速度与 AC 相同，A 相对套筒沿直线运动。'] },
    params: { x: { label: 'A 到 B 的水平距离', min: 20, max: 140, step: 1, val: 60, fmt: v => Math.round(v) + ' mm' } },
    anim: { k: 'x', speed: 30, mode: 'bounce' }, tools: [animTool(), jumpTool('回到图示位置', 'x', 60)], set: setAll(5, 'x', 60),
    readout: P => { const q = q10(P.x); return `AB = ${n1(q.L)} mm：$ω_{AC}$ = <b>${n3(q.w)} rad/s</b>（逆时针），$α_{AC}$ = <b>${n3(Math.abs(q.al))} rad/s²</b>（${cw(q.al)}）`; },
    svg(P) {
      const { B, y, k } = Q10, A = [B[0] + P.x * k, y], q = q10(P.x), be = ang(vm(A, B)), Cp = pol(...A, 400, be);
      let s = D.hatch(20, y + 60, 560, y + 60, 1) + circ(A, 60) + D.rod([A, Cp]) + blk(B, be, 34, 20) + D.hatch(B[0] - 34, B[1] - 26, B[0] - 34, B[1] + 20, 1) + D.ln(B[0] - 34, B[1], B[0], B[1], 'ln') + D.pin(...B, { r: 4 }) + D.pin(...A, { r: 4 });
      s += D.txt(A[0] + 6, A[1] + 24, 'A') + D.txt(B[0] + 8, B[1] - 20, 'B') + D.txt(...add(pol(...Cp, 14, be), [0, 5]), 'C') + D.ln(B[0], B[1] + 24, B[0], y + 60, 'dsh') + D.ln(B[0], y, A[0] - 60, y, 'dsh');
      if (Math.abs(P.x - 60) < 1) s += D.dim(B[0], y + 90, A[0], y + 90, '60', { off: 12 }) + D.dim(80, B[1], 80, y, '80', { off: 12 });
      const kv_ = 0.5, ka = 0.3;
      s += para(A, mul(q.ve, kv_), mul(q.vr, kv_), { u: 3, a: { dy: -8 } });
      s += D.g(vec(A, mul(q.aen, ka), { c: 'u', l: 'a_eⁿ' }) + vec(A, mul(q.aet, ka), { c: 'u', l: 'a_eᵗ' }) + vec(A, mul(q.ar, ka), { c: 'r', l: 'a_r' }) + vec(A, mul(q.ac, ka), { c: 'g', l: 'a_C' }), { s: 3 });
      return s;
    },
    steps: [
      ['读图', '轮心 A 以 $v_A$ = 160 mm/s 向右匀速运动；杆 AC 铰接于 A，穿过可绕固定轴 B 转动的套筒。图示 A 在 B 右下方，水平距离 60 mm，铅直距离 80 mm，AB = 100 mm。'],
      ['一点两系', '动点：杆端 A；动系：固连于套筒 B（与 AC 角速度相同）；定系：机架。绝对运动：水平直线；相对运动：沿 BA 的直线；牵连运动：套筒绕 B 的定轴转动。'],
      ['速度分析', '$v_a$ = 160 mm/s，向右；$v_r$ 沿 BA，$v_e$ ⊥ BA。BA 与水平线成 β，sinβ = 0.8，cosβ = 0.6：$$v_e=v_asinβ=128 #t{mm/s}，v_r=v_acosβ=96 #t{mm/s}$$$$ω_{AC}=#frac{v_e}{AB}=1.28 #t{rad/s}$$逆时针。'],
      ['加速度分析', '$a_a=0$。$a_e^n=AB·ω^2$ = 163.8 mm/s²，指向 B；$a_e^t$ ⊥ BA；$a_r$ 沿 BA；$a_C=2ωv_r$ = 245.8 mm/s²，⊥ BA。向垂直于 BA 的轴投影：$$0=a_e^t+a_C ⇒ a_e^t=-245.8 #t{mm/s^2}$$'],
      ['结果', '$$α_{AC}=#frac{|a_e^t|}{AB}=#frac{245.8}{100}=2.46 #t{rad/s^2}$$$a_e^t$ 与 $a_C$ 反向，$α_{AC}$ 为顺时针。']
    ]
  }],
  write: [['解：动点：杆端 A；动系：套筒 B；定系：机架。AB = 100 mm。'], '$v_e=v_asinβ=160*0.8=128 #t{mm/s}，v_r=v_acosβ=96 #t{mm/s}$', '$ω_{AC}=#frac{v_e}{AB}=#frac{128}{100}=1.28 #t{rad/s}$（逆时针）', '$0=a_e^n+a_e^t+a_r+a_C，a_C=2ω_{AC}v_r=2*1.28*96=245.8 #t{mm/s^2}$', ['向垂直于 BA 的轴投影：'], '$0=a_e^t+a_C，a_e^t=-245.8 #t{mm/s^2}$', '$α_{AC}=#frac{245.8}{100}=2.46 #t{rad/s^2}$（顺时针）', ['答：$ω_{AC}$ = 1.28 rad/s，逆时针；$α_{AC}$ = 2.46 rad/s²，顺时针。']],
  rd: ['套筒与杆 AC 一起转动，角速度、角加速度相同。', '$v_r$ 是 $v_a$ 沿 BA 的分量，$v_e$ 是垂直分量。', '', '$a_A=0$，所以 $a_a=0$。', '', '$a_e^n$、$a_r$ 都沿 BA，投影为零。', '', ''],
  ans: '$ω_{AC}$ = 1.28 rad/s（逆时针），$α_{AC}$ = 2.46 rad/s²（顺时针）。',
  pit: ['杆 AC 做平面运动，动系要固连于绕 B 定轴转动的套筒。', '轮心匀速，但 AC 的角加速度不为零。']
});

/* ================= 第 11 题 ================= */
reg({
  id: 'h23-11', nav: '11', short: '小车上转动的圆轮', no: '第 11 题',
  tag: 'P127 · 第 11 题 · 图 2-3-21', title: '小车匀加速，车上圆轮按 φ = t² 转动，求 t = 1 s 时 A 点的绝对加速度',
  orig: '如图 2-3-21 小车以匀加速度 a = 0.492 m/s² 水平向右运动，车上有一半径 r = 0.2 m 的圆轮绕 O 轴按 $φ=t^2$（t 以 s 计，φ 以 rad 计）的规律转动。在 t = 1 s 时，轮缘上 A 点的位置如图所示，求此时 A 点的绝对加速度。',
  given: 'a = 0.492 m/s²（向右），r = 0.2 m，$φ=t^2$（逆时针）；t = 1 s 时 OA 在水平线下方 30°', ask: 'A 点的绝对加速度',
  kp: ['t23-2', 't23-7'],
  sum: ['A 点的绝对加速度', '$a_a$ ≈ 0.746 m/s²（近似铅直向上）'],
  variants: [{
    phn: ['读题', '一点两系', '相对加速度', '合成'], ph: [0, 1, 2, 3],
    kst: { 1: ['t23-2'], 2: ['t23-7'] },
    qz: { 1: ['牵连运动是什么运动？', ['平移', '定轴转动'], 0, '小车做直线平移，$a_e=a$，没有科氏加速度。'] },
    params: { t: { label: '时间 t', min: 0.3, max: 1.4, step: 0.01, val: 1, fmt: v => n2(v) + ' s' } },
    anim: { k: 't', speed: 0.2, mode: 'bounce' }, tools: [animTool(), jumpTool('回到 t = 1 s', 't', 1)], set: setAll(4, 't', 1),
    readout: P => { const ph = -30 * RAD + P.t * P.t - 1, w = 2 * P.t, an = 0.2 * w * w, at = 0.4, ax = 0.492 - an * Math.cos(ph) - at * Math.sin(ph), ay = -an * Math.sin(ph) + at * Math.cos(ph); return `ω = ${n2(w)} rad/s，α = 2 rad/s²：$a_{ax}$ = ${n3(ax).replace('-', '−')}，$a_{ay}$ = ${n3(ay).replace('-', '−')}，$a_a$ = <b>${n3(Math.hypot(ax, ay))} m/s²</b>`; },
    svg(P) {
      const O = [240, 150], r = 100, phd = -30 + (P.t * P.t - 1) / RAD, A = pol(...O, r, phd), w = 2 * P.t, k = 100;
      let s = '<rect x="80" y="300" width="320" height="22" class="body"/>' + circ([140, 342], 20) + circ([340, 342], 20) + D.hatch(40, 362, 440, 362, 1) + '<path d="M228,150 L228,300 L252,300 L252,150 Z" class="body"/>';
      s += circ(O, r) + D.pin(...O, { r: 4 }) + D.ln(...O, ...A, 'ln') + kdot(A, 5) + D.txt(O[0] - 18, O[1] - 8, 'O') + D.txt(...add(pol(...A, 18, phd), [0, 5]), 'A');
      s += D.couple(...O, 40, false, 'ω', { c: 'k', lp: [O[0] - 30, O[1] - 52], a1: 60, a2: 160 }) + D.af(430, 270, 60, 0, { g: 0, l: 'a', lp: [470, 260] });
      if (Math.abs(P.t - 1) < 0.01) s += D.ln(O[0] + 6, O[1], O[0] + 130, O[1], 'dsh') + D.arc(...O, 60, -30, 0, '30°', { lo: 18 });
      const ae = [0.492 * k, 0], an = dirv(phd + 180, 0.2 * w * w * k), atv = dirv(phd + 90, 0.4 * k), aa = add(ae, an, atv);
      s += D.g(vec(A, an, { c: 'r', l: 'a_rⁿ', lp: add(sp(A, mul(an, 0.6)), [0, 20]) }) + vec(A, atv, { c: 'r', l: 'a_rᵗ' }), { s: 2 }) + D.g(vec(A, ae, { c: 'u', l: 'a_e' }) + vec(A, aa, { c: 'k', l: 'a_a', dx: 16 }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '小车以 a = 0.492 m/s² 向右匀加速运动；车上半径 r = 0.2 m 的圆轮按 $φ=t^2$ 绕 O 逆时针转动。t = 1 s 时 A 在 O 右下方，OA 与水平线成 30°。求 A 的绝对加速度。'],
      ['一点两系', '动点：轮缘上的 A；动系：固连于小车；定系：地面。牵连运动为平移，$a_a=a_e+a_r$，$a_e=a$ = 0.492 m/s²，水平向右。'],
      ['相对加速度', 'A 相对小车做圆周运动：$ω=#frac{dφ}{dt}=2t$ = 2 rad/s，$α=#frac{d^2φ}{dt^2}$ = 2 rad/s²。$$a_r^t=rα=0.4 #t{m/s^2}，a_r^n=rω^2=0.8 #t{m/s^2}$$$a_r^n$ 指向 O，$a_r^t$ ⊥ OA。'],
      ['合成', '取 x 向右、y 向上：$$a_{ax}=a_e-a_r^ncos30°+a_r^tsin30°=0.492-0.693+0.2≈0$$$$a_{ay}=a_r^nsin30°+a_r^tcos30°=0.4+0.346=0.746 #t{m/s^2}$$$a_a$ ≈ 0.746 m/s²，近似铅直向上。']
    ]
  }],
  write: [['解：动点：轮缘上的 A；动系：小车（平移）；定系：地面。'], '$a_a=a_e+a_r^t+a_r^n$，$a_e=0.492 #t{m/s^2}$', '$ω=2t=2 #t{rad/s}，α=2 #t{rad/s^2}，a_r^t=rα=0.4 #t{m/s^2}，a_r^n=rω^2=0.8 #t{m/s^2}$', '$a_{ax}=0.492-0.8cos30°+0.4sin30°≈0$', '$a_{ay}=0.8sin30°+0.4cos30°=0.746 #t{m/s^2}$', ['答：$a_a$ ≈ 0.746 m/s²，近似铅直向上。']],
  rd: ['小车平移，没有科氏加速度。', '', 'φ = t² 对 t 求导得 ω、α，t = 1 s 代入。', '$a_r^n$ 指向 O，$a_r^t$ 与 α 转向一致。', '', ''],
  ans: '$a_a$ ≈ 0.746 m/s²（近似铅直向上）。',
  pit: ['$a_r$ 有切向、法向两项，ω、α 都要由 φ = t² 求导，代入 t = 1 s。']
});

/* ================= 第 12 题 ================= */
const Q12 = { O: [80, 150], k: 1.2 };
function q12(ph) {   // 曲杆顺时针转，ω = 0.5 rad/s；mm 单位
  const OM = 100 / Math.cos(ph * RAD), [dx, ddx] = der(p => 100 / Math.cos(p), ph * RAD), v = dx * 0.5, a = ddx * 0.25;
  const e2 = dirv(90 - ph), ve = [0, -OM * 0.5], b = -ve[1] / e2[1], vr = mul(e2, b);
  const aen = [-OM * 0.25, 0], ac = mul(rot(vr), -2 * 0.5), c = -(aen[1] + ac[1]) / e2[1], ar = mul(e2, c);
  return { OM, v, a, ve, vr, aen, ac, ar, aa: [a, 0], va: [v, 0] };
}
reg({
  id: 'h23-12', nav: '12', short: '曲杆上的小环 M', no: '第 12 题',
  tag: 'P127 · 第 12 题 · 图 2-3-22', title: '曲杆 OBC 转动带动小环 M，求 φ = 60° 时 M 的速度和加速度',
  orig: '如图 2-3-22 所示，曲杆 OBC 绕 O 轴转动，使套在其上的小环 M 沿固定直杆 OA 滑动。已知 OB = 100 mm，OB 与 BC 垂直，曲柄以匀角速度 ω = 0.5 rad/s 转动。求当 φ = 60° 时，小环 M 的速度和加速度。',
  given: 'OB = 100 mm，OB⊥BC，ω = 0.5 rad/s（匀速，顺时针），φ = 60°', ask: '小环 M 的速度和加速度',
  kp: ['t23-4', 't23-5', 't23-8'],
  sum: ['小环 M 的速度和加速度', 'v = 0.173 m/s，a = 0.35 m/s²（均沿 OA 指向 A）'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 4],
    kst: { 1: ['t23-4'], 2: ['t23-5'], 3: ['t23-8'] },
    qz: { 3: ['$a_C$ 的方向？', ['$v_r$ 顺 ω 转向（顺时针）转过 90°', '$v_r$ 逆时针转过 90°'], 0, '$a_C$ 由 $v_r$ 顺牵连角速度 ω 的转向转过 90° 得到。'] },
    params: { ph: { label: '转角 φ', min: 30, max: 65, step: 1, val: 60, fmt: deg } },
    anim: { k: 'ph', speed: 10, mode: 'bounce' }, tools: [animTool(), jumpTool('回到 φ = 60°', 'ph', 60)], set: setAll(4, 'ph', 60),
    readout: P => { const q = q12(P.ph); return `OM = ${n1(q.OM)} mm：$v_M$ = <b>${n1(q.v)} mm/s</b>，$a_M$ = <b>${n1(q.a)} mm/s²</b>（沿 OA 指向 A）`; },
    svg(P) {
      const { O, k } = Q12, q = q12(P.ph), Bp = pol(...O, 100 * k, -P.ph), M = [O[0] + q.OM * k, O[1]], Cp = pol(...Bp, 100 * k * Math.tan(P.ph * RAD) + 80, 90 - P.ph), Aend = [O[0] + 340, O[1]];
      let s = D.rod([O, Aend]) + D.wall(O[0] - 12, O[1] - 36, O[1] + 36, 1) + D.wall(Aend[0] + 12, O[1] - 36, O[1] + 36, -1) + D.rod([O, Bp, Cp]) + D.pin(...O) + D.pin(...Aend) + D.rt(...Bp, 90 - P.ph, 180 - P.ph, 9);
      s += `<ellipse cx="${f(M[0])}" cy="${O[1]}" rx="8" ry="13" class="body"/>` + D.txt(O[0] + 2, O[1] - 16, 'O') + D.txt(Aend[0] - 4, Aend[1] - 16, 'A') + D.txt(Bp[0] - 6, Bp[1] + 24, 'B') + D.txt(...add(pol(...Cp, 14, 90 - P.ph), [0, 5]), 'C') + D.txt(M[0] - 8, M[1] + 30, 'M');
      s += D.arc(...O, 40, -P.ph, 0, 'φ', { lo: 12 }) + D.couple(...O, 70, true, 'ω', { c: 'k', lp: pol(...O, 92, -88), a1: -35, a2: -80 });
      const kv_ = 0.7, ka = 0.35;
      s += para(M, mul(q.ve, kv_), mul(q.vr, kv_), { s: 2, u: 3, a: { dy: -12 } });
      s += D.g(vec(M, mul(q.aen, ka), { c: 'u', l: 'a_eⁿ', dy: -12 }) + vec(M, mul(q.ac, ka), { c: 'g', l: 'a_C' }) + vec(M, mul(q.ar, ka), { c: 'r', l: 'a_r' }) + vec(M, mul(q.aa, ka), { c: 'k', l: 'a_a', dy: 14 }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '曲杆 OBC 绕 O 以 ω = 0.5 rad/s 匀速转动，OB = 100 mm，OB⊥BC；小环 M 套在 BC 和固定直杆 OA 上。求 φ = 60° 时 M 的速度和加速度。'],
      ['一点两系', '动点：小环 M；动系：曲杆 OBC；定系：机架。绝对运动：沿 OA 的直线；相对运动：沿 BC 的直线；牵连运动：曲杆绕 O 的定轴转动。'],
      ['速度分析', '$OM=#frac{OB}{cos60°}$ = 200 mm。$v_e=OM·ω$ = 100 mm/s，⊥ OM；$v_a$ 沿 OA，$v_r$ 沿 BC，BC 与 OA 成 30°：$$v_r=#frac{v_e}{sin30°}=200 #t{mm/s}，v_a=v_rcos30°=173.2 #t{mm/s}$$'],
      ['加速度分析', '$a_e^n=OM·ω^2$ = 50 mm/s²，指向 O；$a_e^t=0$；$a_C=2ωv_r$ = 200 mm/s²，⊥ BC；$a_r$ 沿 BC。沿 $a_C$ 方向投影：$$a_acos60°=-a_e^ncos60°+a_C$$$$a_a=#frac{200-25}{0.5}=350 #t{mm/s^2}$$']
    ]
  }],
  write: [['解：动点：小环 M；动系：曲杆 OBC；定系：机架。$OM=#frac{OB}{cos60°}=200 #t{mm}$'], '$v_e=OM·ω=100 #t{mm/s}，v_r=#frac{v_e}{sin30°}=200 #t{mm/s}$', '$v_a=v_rcos30°=173.2 #t{mm/s}=0.173 #t{m/s}$', '$a_e^n=OM·ω^2=50 #t{mm/s^2}，a_C=2ωv_r=200 #t{mm/s^2}$', '$a_acos60°=-a_e^ncos60°+a_C，a_a=350 #t{mm/s^2}=0.35 #t{m/s^2}$', ['答：小环 M 的速度 0.173 m/s，加速度 0.35 m/s²，均沿 OA 指向 A。']],
  rd: ['M 同时在两根杆上，取曲杆为动系。', '$v_e$ 垂直于 OM（铅直），$v_a$ 水平，$v_r$ 与水平成 30°。', '', 'ω 不变，$a_e^t=0$。', '沿 $a_C$ 方向（垂直于 BC）投影，消去 $a_r$。', ''],
  ans: '$v_M$ = 0.173 m/s，$a_M$ = 0.35 m/s²（均沿 OA 指向 A）。',
  pit: ['牵连运动为转动，别漏 $a_C$。', '$v_e$ 用的转动半径是 OM，不是 OB。']
});

/* ================= 第 13 题 ================= */
reg({
  id: 'h23-13', nav: '13', short: '连杆搭在直角上', no: '第 13 题',
  tag: 'P128 · 第 13 题 · 图 2-3-23', title: '曲柄带动连杆 AB 始终与角 D 接触，求 AB 的角速度和角加速度',
  orig: '如图 2-3-23 所示，曲柄 AO 长为 l，绕轴 O 转动，连杆 AB 始终与角 D 保持接触。在图示位置时，曲柄 AO 的角速度为 $ω_0$，角加速度为 $α_0$，转向如图所示。试求此时连杆 AB 的角速度和角加速度。',
  given: 'AO = l，图示 AO 铅直，AB 与水平线成 30°；$ω_0$ 逆时针，$α_0$ 顺时针', ask: '连杆 AB 的角速度和角加速度',
  kp: ['t23-4', 't23-5', 't23-8'],
  sum: ['连杆 AB 的 ω、α', '$ω_{AB}=#frac{ω_0}{4}$（逆时针），$α_{AB}=#frac{α_0}{4}-#frac{#sqrt{3}}{8}ω_0^2$（顺时针）'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 4, 4, 4],
    kst: { 1: ['t23-4'], 2: ['t23-5'], 3: ['t23-8'] },
    qz: { 1: ['连杆 AB 做平面运动，动系怎样取？', ['固连于在 D 处随 AB 转动的套筒', '固连于连杆 AB'], 0, 'AB 始终通过 D，相当于穿过 D 处一个随它转动的套筒；套筒绕 D 定轴转动，角速度、角加速度与 AB 相同。'] },
    svg() {
      const O = [100, 300], l = 130, A = [100, 170], Dp = [100 + l * Math.sqrt(3), 300], Bp = pol(...A, 2 * l + 80, -30);
      let s = D.hatch(230, 300, Dp[0], 300, 1) + D.hatch(Dp[0], 300, Dp[0], 360, -1) + D.ln(O[0] + 6, O[1], 230, O[1], 'dsh') + D.rod([O, A]) + D.rod([A, Bp]) + D.fixed(...O) + D.pin(...A) + D.rt(...O, 90, 0, 10);
      s += D.txt(O[0] - 18, O[1] + 2, 'O') + D.txt(A[0] - 16, A[1] - 6, 'A') + D.txt(Dp[0] + 16, Dp[1] + 24, 'D') + D.txt(...add(pol(...Bp, 14, -30), [0, 5]), 'B') + D.arc(...Dp, 50, 150, 180, '30°', { lo: 20 });
      s += D.couple(100, 255, 22, false, 'ω_0', { c: 'k', lp: [54, 274], a1: 150, a2: 210 }) + D.couple(100, 255, 22, true, 'α_0', { c: 'k', lp: [146, 274], a1: 30, a2: -30 });
      const va = [-90, 0], u = dirv(-30), vr = mul(u, dot(va, u)), ve = add(va, mul(vr, -1));
      s += para(A, ve, vr, { s: 2, u: 3, a: { dy: -10 } });
      const n = dirv(240), k = 60;
      s += D.g(vec(A, [k * 0.6, 0], { c: 'k', l: 'a_aᵗ', dy: -12 }) + vec(A, [0, -k], { c: 'k', l: 'a_aⁿ', dx: 16 }) + vec(A, mul(u, k / 8 * 2), { c: 'u', l: 'a_eⁿ', dy: 16 }) + vec(A, mul(n, k * 0.433), { c: 'g', l: 'a_C', dx: -14 }) + vec(A, mul(u, -50), { c: 'r', l: 'a_r' }), { s: 3 });
      s += D.g(D.ln(...pol(...A, 30, 60), ...pol(...A, 110, 240), 'dsh') + D.txt(...pol(...A, 124, 240), 'n'), { s: 4 });
      return s;
    },
    steps: [
      ['读图', '曲柄 AO = l，绕 O 转动；连杆 AB 铰接于 A，始终与直角边 D 接触。图示 AO 铅直，AB 与水平线成 30°，$AD=#frac{l}{sin30°}=2l$。$ω_0$ 逆时针，$α_0$ 顺时针。'],
      ['一点两系', 'AB 始终通过 D，设想 D 处有随 AB 转动的套筒。动点：曲柄端点 A；动系：固连于该套筒（绕 D 转动，ω、α 与 AB 相同）；定系：地面。相对运动：A 沿 AD 的直线。'],
      ['速度分析', '$v_a=lω_0$，水平向左；$v_e$ ⊥ AD，$v_r$ 沿 AD：$$v_e=v_asin30°=#frac{lω_0}{2}，v_r=v_acos30°=#frac{#sqrt{3}}{2}lω_0$$$$ω_{AB}=#frac{v_e}{AD}=#frac{ω_0}{4}$$逆时针。'],
      ['加速度各项', '$a_a^t=lα_0$，水平向右；$a_a^n=lω_0^2$，指向 O；$a_e^n=AD·ω_{AB}^2=#frac{lω_0^2}{8}$，指向 D；$a_e^t$ ⊥ AD；$a_r$ 沿 AD；$a_C=2ω_{AB}v_r=#frac{#sqrt{3}}{4}lω_0^2$，⊥ AD，指向左下。'],
      ['投影', '向垂直于 AD、指向左下的 n 轴投影，$a_e^n$、$a_r$ 不出现。设 $a_e^t$ 沿 n：$$-a_a^tsin30°+a_a^ncos30°=a_e^t+a_C$$$$a_e^t=#frac{#sqrt{3}}{4}lω_0^2-#frac{1}{2}lα_0$$'],
      ['结果', '$$α_{AB}=#frac{a_e^t}{AD}=#frac{#sqrt{3}}{8}ω_0^2-#frac{α_0}{4}$$$a_e^t$ 沿 n 时为逆时针。题图 $α_0$ 为顺时针，写成 $α_{AB}=#frac{α_0}{4}-#frac{#sqrt{3}}{8}ω_0^2$（顺时针）。']
    ]
  }],
  write: [['解：动点：曲柄端点 A；动系：D 处随 AB 转动的套筒；定系：地面。AD = 2l。'], '$v_e=v_asin30°=#frac{lω_0}{2}，v_r=v_acos30°=#frac{#sqrt{3}}{2}lω_0$', '$ω_{AB}=#frac{v_e}{AD}=#frac{ω_0}{4}$（逆时针）', '$a_a^t+a_a^n=a_e^t+a_e^n+a_r+a_C，a_C=2ω_{AB}v_r=#frac{#sqrt{3}}{4}lω_0^2$', ['向垂直于 AD 的 n 轴投影：'], '$-lα_0sin30°+lω_0^2cos30°=a_e^t+#frac{#sqrt{3}}{4}lω_0^2$', '$α_{AB}=#frac{a_e^t}{AD}=#frac{α_0}{4}-#frac{#sqrt{3}}{8}ω_0^2$（顺时针）', ['答：$ω_{AB}=#frac{ω_0}{4}$，逆时针；$α_{AB}=#frac{α_0}{4}-#frac{#sqrt{3}}{8}ω_0^2$，顺时针。']],
  rd: ['套筒绕 D 定轴转动，与 AB 的角速度、角加速度相同。', '$v_a$ 垂直于 AO，即水平。', '', '曲柄有角加速度，$a_a$ 有切向、法向两项。', 'n 轴垂直于 AD，$a_e^n$、$a_r$ 都不出现。', '', '', ''],
  ans: '$ω_{AB}=#frac{ω_0}{4}$（逆时针），$α_{AB}=#frac{α_0}{4}-#frac{#sqrt{3}}{8}ω_0^2$（顺时针）。',
  pit: ['AB 做平面运动，不能直接作动系；用 D 处随 AB 转动的套筒作动系。', '$ω_0$、$α_0$ 转向相反，$a_a^t$ 与 $v_a$ 反向。']
});

/* ================= 第 14 题 牛头刨床 ================= */
const Q14 = { O2: [200, 420], O1: [200, 420 - 138.56], s: 0.4 };   // 0.4 px = 1 mm
function q14(t) {   // t：曲柄顺时针转过的角度（度），图示位置 t = 0
  const pos = x => { const A = sp(Q14.O1, dirv(-x, 80)); return ang(vm(Q14.O2, A)) * RAD; };
  const [db, ddb] = der(x => pos(x / RAD), t * RAD), w2 = db * 2, a2 = ddb * 4;   // t 每秒增加 2 rad
  const be = pos(t) / RAD, A = sp(Q14.O1, dirv(-t, 80)), rho = mag(vm(Q14.O2, A)) / 0.4, u = dirv(be), n = rot(u);
  const va = mul(rot(dirv(-t)), -400), vrs = dot(va, u), vr = mul(u, vrs), ve = add(va, mul(vr, -1));
  const aa = dirv(180 - t, 800), aen = mul(u, -rho * w2 * w2), aet = mul(n, rho * a2), ac = mul(n, 2 * w2 * vrs), ar = add(aa, mul(aen, -1), mul(aet, -1), mul(ac, -1));
  const L = 650 / Math.sin(60 * RAD), vB = mul(n, L * w2), aB = add(mul(n, L * a2), mul(u, -L * w2 * w2));
  return { be, A, rho, u, va, vr, ve, aa, aen, aet, ac, ar, w2, a2, L, vB, aB, Bp: sp(Q14.O2, mul(u, L * 0.4)) };
}
reg({
  id: 'h23-14', nav: '14', short: '牛头刨床滑枕', no: '第 14 题',
  tag: 'P128 · 第 14 题 · 图 2-3-24', title: '牛头刨床机构，求图示位置滑枕 CD 的速度和加速度',
  orig: '牛头刨床机构如图 2-3-24 所示。已知曲柄 $O_1A$ = 200 mm，角速度 $ω_1$ = 2 rad/s，角加速度 $α_1=0$。试求图示位置时滑枕 CD 的速度和加速度。',
  given: '$O_1A$ = 200 mm，$ω_1$ = 2 rad/s（顺时针），$α_1=0$；图示 $O_1A$ 水平，$O_2B$ 与铅直线成 30°，B 高出 $O_2$ 650 mm', ask: '滑枕 CD 的速度和加速度',
  kp: ['t23-4', 't23-5', 't23-8', 't23-7'],
  sum: ['滑枕 CD 的速度和加速度', '$v_{CD}$ = 0.325 m/s（向右），$a_{CD}$ = 0.657 m/s²（向左）'],
  variants: [{
    phn: ['读题', 'A 点速度', 'A 点加速度', 'B 点速度', 'B 点加速度'], ph: [0, 1, 2, 3, 4], vb: '70 50 400 410',
    kst: { 1: ['t23-4', 't23-5'], 2: ['t23-8'], 3: ['t23-7'] },
    qz: { 3: ['求滑枕速度时，动点、动系怎样取？', ['动点：摇杆端的滑块 B；动系：滑枕 CD', '动点：滑块 A；动系：滑枕 CD'], 0, 'B 端滑块与摇杆铰接，在滑枕的铅直槽内滑动。'] },
    params: { t: { label: '曲柄转角', min: 0, max: 360, step: 1, val: 0, fmt: deg } },
    anim: { k: 't', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 't', 0)], set: setAll(5, 't', 0),
    readout: P => { const q = q14(P.t); return `$ω_2$ = ${n3(Math.abs(q.w2))} rad/s（${cw(q.w2)}），$α_2$ = ${n3(Math.abs(q.a2))} rad/s²（${cw(q.a2)}）<br>$v_{CD}$ = <b>${n1(Math.abs(q.vB[0]))} mm/s</b>（${q.vB[0] >= 0 ? '向右' : '向左'}），$a_{CD}$ = <b>${n1(Math.abs(q.aB[0]))} mm/s²</b>（${q.aB[0] >= 0 ? '向右' : '向左'}）`; },
    svg(P) {
      const { O1, O2 } = Q14, q = q14(P.t), Bp = q.Bp, yR = 96;
      let s = D.rod([[Bp[0] - 210, yR], [Bp[0] + 210, yR]]) + guideH(yR, 120, 160, 10) + guideH(yR, 240, 280, 10) + D.rod([[Bp[0], yR + 6], [Bp[0], 205]]) + D.rod([O2, Bp]) + D.rod([O1, q.A]);
      s += blk(Bp, 90, 18, 26) + blk(q.A, q.be, 30, 18) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...Bp, { r: 4 }) + D.pin(...q.A, { r: 4 });
      s += D.txt(O1[0] - 24, O1[1] + 2, 'O_1') + D.txt(O2[0] - 24, O2[1] + 2, 'O_2') + D.txt(...add(pol(...q.A, 30, q.be - 50), [0, 5]), 'A') + D.txt(Bp[0] + 24, Bp[1] + 6, 'B') + D.txt(Bp[0] + 100, yR - 14, 'D') + D.txt(Bp[0] - 100, yR - 14, 'C');
      s += D.couple(...O1, 24, true, 'ω_1', { c: 'k', lp: [O1[0] - 34, O1[1] - 30], a1: 160, a2: 70 });
      if (Math.abs(P.t) < 1 || Math.abs(P.t - 360) < 1) s += D.dim(110, O2[1], 110, Bp[1], '650', { off: 14 }) + D.ln(O2[0], O2[1] - 26, O2[0], O2[1] - 90, 'dsh') + D.arc(...O2, 46, 60, 90, '30°', { lo: 14 });
      const kv_ = 0.2, ka = 0.1, ka2 = 0.15;
      s += para(q.A, mul(q.ve, kv_), mul(q.vr, kv_), { s: 1, u: 2 });
      s += D.g(vec(q.A, mul(q.aa, ka2), { c: 'k', l: 'a_a', lp: add(sp(q.A, mul(q.aa, ka2 * 0.55)), [0, -10]) }) + vec(q.A, mul(q.aen, ka2), { c: 'u', l: 'a_eⁿ', dx: 22, dy: 2 }) + vec(q.A, mul(q.aet, ka2), { c: 'u', l: 'a_eᵗ', lp: add(sp(q.A, mul(q.aet, ka2 * 0.5)), [q.u[0] * 18, -q.u[1] * 18 + 5]) }) + vec(q.A, mul(q.ar, ka2), { c: 'r', l: 'a_r', dx: -18 }) + vec(q.A, mul(q.ac, ka2), { c: 'g', l: 'a_C', dy: -14 }), { s: 2, u: 3 });
      s += para(Bp, [q.vB[0] * kv_, 0], [0, q.vB[1] * kv_], { s: 3, u: 4, a: { dx: 12 } });
      s += para(Bp, [q.aB[0] * ka, 0], [0, q.aB[1] * ka], { s: 4, n: 'a', a: { dy: -14 }, e: { dy: 14 } });
      return s;
    },
    steps: [
      ['读图', '曲柄 $O_1A$ = 200 mm，以 $ω_1$ = 2 rad/s 顺时针匀速转动，A 处滑块套在摇杆 $O_2B$ 上；B 端滑块在滑枕 CD 的铅直槽内滑动。图示 $O_1A$ 水平，$O_2B$ 与铅直线成 30°，B 高出 $O_2$ 650 mm。'],
      ['A 点速度', '动点：滑块 A；动系：摇杆 $O_2B$。$O_2A=#frac{O_1A}{sin30°}$ = 400 mm。$v_a=O_1A·ω_1$ = 400 mm/s，铅直向下：$$v_e=v_asin30°=200 #t{mm/s}，v_r=v_acos30°=346.4 #t{mm/s}$$$$ω_2=#frac{v_e}{O_2A}=0.5 #t{rad/s}$$顺时针。'],
      ['A 点加速度', '$a_a=O_1A·ω_1^2$ = 800 mm/s²，指向 $O_1$；$a_e^n=O_2A·ω_2^2$ = 100 mm/s²；$a_C=2ω_2v_r$ = 346.4 mm/s²，⊥ $O_2B$。向垂直于 $O_2B$ 的轴投影：$$a_acos30°=a_e^t+a_C ⇒ a_e^t=346.4 #t{mm/s^2}$$$$α_2=#frac{a_e^t}{O_2A}=0.866 #t{rad/s^2}$$逆时针。'],
      ['B 点速度', '动点：滑块 B；动系：滑枕 CD（平移）。$O_2B=#frac{650}{cos30°}$ = 750.6 mm，$v_a=O_2B·ω_2$ = 375.3 mm/s，⊥ $O_2B$；$v_e$ 水平，$v_r$ 铅直：$$v_{CD}=v_e=v_acos30°=325 #t{mm/s}$$向右。'],
      ['B 点加速度', '$a_a^t=O_2B·α_2$ = 650 mm/s²，$a_a^n=O_2B·ω_2^2$ = 187.6 mm/s²。由 $a_a=a_e+a_r$，向水平方向投影：$$a_{CD}=a_a^tcos30°+a_a^nsin30°=562.9+93.8=656.7 #t{mm/s^2}$$向左。']
    ]
  }],
  write: [['解：（1）动点：滑块 A；动系：摇杆 $O_2B$。$O_2A$ = 400 mm。'], '$v_a=400 #t{mm/s}，v_e=v_asin30°=200 #t{mm/s}，v_r=v_acos30°=346.4 #t{mm/s}，ω_2=0.5 #t{rad/s}$', '$a_acos30°=a_e^t+a_C：800*0.866=a_e^t+2*0.5*346.4，a_e^t=346.4 #t{mm/s^2}，α_2=0.866 #t{rad/s^2}$', ['（2）动点：滑块 B；动系：滑枕 CD。$O_2B$ = 750.6 mm。'], '$v_{CD}=O_2B·ω_2cos30°=375.3*0.866=325 #t{mm/s}$', '$a_{CD}=O_2B·α_2cos30°+O_2B·ω_2^2sin30°=562.9+93.8=656.7 #t{mm/s^2}$', ['答：$v_{CD}$ = 0.325 m/s，向右；$a_{CD}$ = 0.657 m/s²，向左。']],
  rd: ['第一次合成求摇杆的 $ω_2$、$α_2$，牵连运动为转动，有 $a_C$。', '', '投影轴垂直于 $O_2B$，消去 $a_e^n$ 和 $a_r$。', '第二次合成：滑枕平移，没有 $a_C$。', '$v_e$ 是 B 点速度的水平分量。', 'B 点切向、法向加速度的水平分量都向左。', ''],
  ans: '$v_{CD}$ = 0.325 m/s（向右），$a_{CD}$ = 0.657 m/s²（向左）。',
  pit: ['要做两次合成：先在 A 处求摇杆的 $ω_2$、$α_2$，再在 B 处求滑枕的运动。', 'A 处牵连运动为转动，要加 $a_C$；B 处牵连运动为平移，不加。']
});

})();
