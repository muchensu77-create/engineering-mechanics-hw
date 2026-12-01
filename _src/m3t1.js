/* ================= 模块三 任务一 质点动力学的基本方程：知识点、例题、作业 ================= */
(() => {
taskDesc('t31', '质点的受力与运动变化的关系。基本方程 $ma=ΣF$，按直角坐标或自然轴投影，解已知运动求力、已知力求运动两类问题。');

const PHN = ['读题', '取研究对象', '受力与运动分析', '列方程', '求解'];
const dot = (x, y, r = 5, o) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="kdot"${at(o)}/>`;
const rect = (x, y, w, h, o) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" class="body"${at(o)}/>`;
const circ = (x, y, r, cls = 'body', o) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" class="${cls}"${at(o)}/>`;
const poly = (pts, cls = 'body', o) => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" class="${cls}"${at(o)}/>`;
const path = (pts, cls = 'trace', o) => pts.length > 1 ? `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ',' + f(p[1])).join(' ')}" class="${cls}"${at(o)}/>` : '';
const arr = (x, y, len, deg, o = {}) => Math.abs(len) > 3 ? D.af(x, y, Math.abs(len), len < 0 ? deg + 180 : deg, o) : '';
const ground = (x1, x2, y, o) => D.hatch(x1, y, x2, y, 1, o);
const spring = (x, y1, y2, n = 8, w = 12) => { const p = [[x, y1], [x, y1 + 6]], h = (y2 - y1 - 12) / n; for (let i = 0; i < n; i++) p.push([x + (i % 2 ? -w : w), y1 + 6 + h * (i + 0.5)]); p.push([x, y2 - 6], [x, y2]); return path(p, 'rope'); };
const sgn = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
// 按钮选情形 + 播放：draw(k, t) 返回 [svg, 读数]
function caseW(el, vb, labels, draw, dt, tmax) {
  el.innerHTML = wbox(`<svg class="dg" viewBox="${vb}"></svg>`, labels.map((t, i) => `<button class="btn" data-k="${i}">${t}</button>`).join('') + '<button class="btn wplay">播放</button>', 1);
  const svg = el.querySelector('svg'), ro = el.querySelector('.wro'), pb = el.querySelector('.wplay');
  let k = 0, t = 0, raf = 0;
  const show = () => { const r = draw(k, t); svg.innerHTML = r[0]; ro.innerHTML = T(r[1] || ''); markSy(ro); el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', +b.dataset.k === k)); };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; t = 0; show(); });
  const tick = () => { if (!el.isConnected) return; t += dt; if (t > tmax) t = 0; show(); raf = requestAnimationFrame(tick); };
  pb.onclick = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; pb.textContent = '播放'; } else { pb.textContent = '暂停'; raf = requestAnimationFrame(tick); } };
  show();
}
const PLAY = '<button class="btn wplay">播放</button>';

/* ---------- 知识点 ---------- */
kp({
  id: 't31-1', task: 't31', title: '第一定律（惯性定律）',
  sum: '不受力作用的质点（包括受平衡力系作用的质点），保持静止或匀速直线运动。质点保持原有速度不变的性质称为惯性。',
  how: '合力为零时，速度的大小和方向都不变；速度的大小或方向改变，质点必受合力作用。',
  w(el) {
    caseW(el, '0 0 440 250', ['不受力', '受平衡力系', '受侧向恒力'], (k, t) => {
      const P = u => [40 + 330 * u, k === 2 ? 200 - 150 * u * u : 150];
      let s = k === 1 ? ground(20, 420, 164) : '';
      for (let u = 0; u <= t + 1e-6; u += 0.1) s += dot(...P(u), 3);
      const [x, y] = P(t), vy = k === 2 ? 300 * t : 0, dv = angOf([330, -vy]);
      s += circ(x, y, 13) + D.af(x, y, 46 + vy * 0.08, dv, { c: 'g', g: 14, dash: 1, l: 'v' });
      if (k === 1) s += D.af(x, y, 40, 270, { g: 13, l: 'G', lp: [x + 18, y + 62] }) + D.af(x, y + 13, 40, 90, { g: 13, l: 'F_N', lp: [x - 26, y - 46] });
      if (k === 2) s += D.af(x, y, 40, 90, { g: 13, l: 'F', lp: [x - 20, y - 52] });
      return [s, ['ΣF = 0：相等时间内走过相等的距离，<b>v 的大小和方向都不变</b>，做匀速直线运动。', 'G 与 $F_N$ 平衡，ΣF = 0：仍做<b>匀速直线运动</b>。', 'ΣF = F ≠ 0：速度方向不断改变，轨迹弯向 F 一侧。'][k]];
    }, 0.006, 1);
  }
});
kp({
  id: 't31-2', task: 't31', title: '第二定律',
  sum: '$ma=F$：质点的质量与加速度的乘积等于作用于质点的力，加速度的方向与力的方向相同。受多个力时 F 为合力。',
  how: '质量是质点惯性的度量。重力 $W=mg$，g 取 9.8 m/s²；1 N = 1 kg·m/s²。',
  w(el) {
    const w = sliderW(el, '0 0 520 200', [
      { k: 'F', label: '合力 F', min: 0, max: 10, step: 1, val: 6, fmt: v => v + ' N' },
      { k: 'm', label: '质量 m', min: 1, max: 5, step: 0.5, val: 2, fmt: v => n1(v) + ' kg' },
      { k: 't', label: '时间 t', min: 0, max: 2, step: 0.01, val: 0, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      const a = P.F / P.m, x = a * P.t * P.t / 2, v = a * P.t, X = 30 + 16 * x, h = 24 + 6 * P.m, y = 160;
      let s = ground(10, 500, y) + rect(X, y - h, 46, h) + D.txt(X + 23, y - h / 2 + 6, 'm');
      s += arr(X + 46, y - h / 2, P.F * 6, 0, { l: 'F' }) + arr(X + 23, y - h - 16, a * 8, 0, { c: 'r', l: 'a', lp: [X + 23 + a * 8 + 12, y - h - 10] });
      return [s, `$a=#frac{F}{m}$ = ${P.F} / ${n1(P.m)} = <b>${n1(a)} m/s²</b>，方向与 F 相同。<br>t = ${P.t.toFixed(2)} s：v = at = ${n1(v)} m/s，x = ${n1(x)} m`];
    }, PLAY);
    playW(w, 't', 0.01, 2, 0);
  }
});
kp({
  id: 't31-3', task: 't31', title: '第三定律（作用与反作用定律）',
  sum: '两物体间的作用力与反作用力总是大小相等、方向相反，沿同一直线，同时分别作用在这两个物体上。',
  how: '对静止和运动的物体都成立。两力作用在不同物体上，不能互相抵消；物体是否加速看它自己所受的合力。',
  w(el) {
    sliderW(el, '0 0 380 200', [
      { k: 'F', label: '人推车的力 F', min: 20, max: 100, step: 10, val: 60, fmt: v => v + ' N' },
      { k: 'R', label: '车受的阻力', min: 0, max: 60, step: 10, val: 40, fmt: v => v + ' N' }
    ], P => {
      const y = 180;
      let s = ground(20, 360, y) + circ(80, 64, 12) + path([[82, 76], [96, 130], [84, y]], 'rope') + path([[96, 130], [112, y]], 'rope') + path([[88, 100], [150, 112]], 'rope');
      s += rect(150, 90, 170, 66) + circ(185, y - 12, 12) + circ(285, y - 12, 12) + D.note(235, 128, '车');
      s += D.af(150, 106, P.F * 0.8, 0, { l: 'F', lp: [150 + P.F * 0.8 + 12, 100] }) + D.af(146, 124, P.F * 0.8, 180, { l: 'F′', lp: [146 - P.F * 0.8 - 14, 132] });
      s += arr(320, 146, P.R * 0.8, 180, { c: 'u', l: 'F_f', lp: [320 - P.R * 0.8 - 14, 140] });
      const a = (P.F - P.R) / 50;
      return [s, `F = F′ = <b>${P.F} N</b>，分别作用在车和人上。<br>车：ΣF = F − $F_f$ = ${P.F - P.R} N，m = 50 kg，a = <b>${a.toFixed(2)} m/s²</b>${a > 0 ? '，加速' : a < 0 ? '，减速' : ''}`];
    });
  }
});
kp({
  id: 't31-4', task: 't31', title: '直角坐标形式的运动微分方程',
  sum: '$m#frac{d^2x}{dt^2}=ΣF_{ix}$，$m#frac{d^2y}{dt^2}=ΣF_{iy}$，$m#frac{d^2z}{dt^2}=ΣF_{iz}$。',
  how: '力按坐标分量给出、轨迹未知时用它；各轴方程分别列、分别积分。',
  w(el) {
    const w = sliderW(el, '0 0 440 310', [
      { k: 'v', label: '初速度 v₀', min: 5, max: 20, step: 1, val: 14, fmt: v => v + ' m/s' },
      { k: 'a', label: '抛射角', min: 10, max: 75, step: 1, val: 45, fmt: v => v + '°' },
      { k: 't', label: '时间 t', min: 0, max: 4, step: 0.01, val: 0.8, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      const g = 9.8, k = 8.5, O = [40, 230], vx = P.v * Math.cos(P.a * RAD), vy0 = P.v * Math.sin(P.a * RAD), Tf = 2 * vy0 / g, t = Math.min(P.t, Tf);
      const X = vx * t, Y = vy0 * t - g * t * t / 2, vy = vy0 - g * t, M = [O[0] + k * X, O[1] - k * Y], pts = [];
      for (let i = 0; i <= 40; i++) { const u = Tf * i / 40; pts.push([O[0] + k * vx * u, O[1] - k * (vy0 * u - g * u * u / 2)]); }
      let s = ground(20, 430, O[1]) + D.arrow(O[0], O[1], O[0], 30, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 36] }) + D.txt(O[0] - 12, O[1] + 18, 'O') + path(pts, 'dsh');
      s += D.af(...M, vx * 3, 0, { c: 'g', dash: 1, g: 0, l: 'v_x' }) + arr(...M, vy * 3, 90, { c: 'g', dash: 1, l: 'v_y', lp: [M[0] - 20, M[1] - vy * 3 - (vy > 0 ? 2 : -14)] });
      s += D.af(...M, 36, 270, { g: 6, l: 'mg', lp: [M[0] + 4, M[1] + 62] }) + dot(...M, 6);
      return [s, `$m#frac{d^2x}{dt^2}=0$ ⇒ $v_x$ = ${n1(vx)} m/s 不变；$m#frac{d^2y}{dt^2}=-mg$ ⇒ $v_y$ = ${n1(vy)} m/s<br>x = ${n1(X)} m，y = ${n1(Y)} m${P.t >= Tf ? '（已落地）' : ''}`];
    }, PLAY);
    playW(w, 't', 0.01, 4, 0);
  }
});
kp({
  id: 't31-5', task: 't31', title: '自然形式的运动微分方程',
  sum: '$m#frac{dv}{dt}=ΣF_{iτ}$，$m#frac{v^2}{ρ}=ΣF_{in}$。$F_{iτ}$、$F_{in}$ 为各力在切线、法线上的投影。',
  how: '轨迹已知（如圆周）时用它。切向方程管速度大小的变化，法向方程管速度方向的变化，法向合力指向曲率中心。',
  w(el) {
    const w = sliderW(el, '0 0 420 330', [
      { k: 'v', label: '速度 v', min: 1, max: 4, step: 0.1, val: 3, fmt: v => n1(v) + ' m/s' },
      { k: 'ft', label: '切向力 Fτ', min: -4, max: 4, step: 0.5, val: 2, fmt: v => n1(v) + ' N' },
      { k: 'p', label: '位置', min: 0, max: 360, step: 1, val: 30, fmt: v => Math.round(v) + '°' }
    ], P => {
      const O = [210, 165], R = 100, M = pol(...O, R, P.p), Fn = P.v * P.v, td = P.p + 90;
      const V0 = pol(...M, 16, P.p), Vt = pol(...V0, P.v * 18, td);
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="dsh"/>` + D.pin(...O, { r: 3 });
      s += D.af(...V0, P.v * 18, td, { c: 'g', dash: 1, l: 'v', lp: pol(...Vt, 18, P.p).map((v, i) => v + (i ? 5 : 0)) });
      s += arr(...M, P.ft * 12, td, { c: 'k', l: 'F_{τ}', lp: pol(...M, P.ft * 12 + Math.sign(P.ft) * 20, td).map((v, i) => v + (i ? 5 : 0)) }) + D.af(...M, Fn * 5, P.p + 180, { l: 'F_n' }) + dot(...M, 6);
      return [s, `m = 2 kg，ρ = 2 m。<br>法向 $m#frac{v^2}{ρ}=ΣF_n$ ⇒ $F_n$ = <b>${n1(Fn)} N</b>，指向圆心<br>切向 $m#frac{dv}{dt}=ΣF_τ$ ⇒ $#frac{dv}{dt}$ = <b>${n1(P.ft / 2)} m/s²</b>，${P.ft > 0 ? '速度增大' : P.ft < 0 ? '速度减小' : '速度大小不变'}`];
    }, PLAY);
    playW(w, 'p', 1, 360, 0);
  }
});
kp({
  id: 't31-6', task: 't31', title: '第一类基本问题：已知运动求力',
  sum: '已知质点的运动，求作用于质点的力。',
  how: '取质点画受力图；由运动方程求两次导数得加速度，代入运动微分方程，解代数方程。',
  w(el) {
    const w = sliderW(el, '0 0 360 320', [{ k: 't', label: '时间 t', min: 0, max: 1, step: 0.01, val: 0, fmt: v => v.toFixed(2) + ' s' }], P => {
      const y = 0.2 * Math.cos(2 * Math.PI * P.t), a = -0.2 * (2 * Math.PI) ** 2 * Math.cos(2 * Math.PI * P.t), F = 10 * (9.8 + a), top = 170 - 300 * y;
      let s = D.hatch(150, 22, 290, 22, -1) + circ(220, 50, 18) + D.pin(220, 50, { r: 4 }) + D.ln(238, 50, 238, top, 'rope') + rect(208, top, 60, 50);
      s += D.ln(150, 195, 330, 195, 'dsh') + D.note(334, 199, 'y = 0', { a: 'start' });
      s += D.af(238, top, F * 0.4, 90, { g: 0, c: 'u', l: 'F_T', lp: [222, top - F * 0.4 + 4] }) + D.af(238, top + 50, 39, 270, { g: 0, l: 'mg', lp: [262, top + 92] });
      s += arr(300, top + 25, a * 5, 90, { c: 'r', l: 'a', lp: [316, top + 25 - a * 5] });
      return [s, `运动方程 $y=0.2cos2πt$（m），m = 10 kg<br>$a=#frac{d^2y}{dt^2}=-0.2(2π)^2cos2πt$ = ${n1(a)} m/s²<br>$F_T-mg=ma$ ⇒ $F_T$ = 10 × (9.8 + (${n1(a)})) = <b>${n1(F)} N</b>`];
    }, PLAY);
    playW(w, 't', 0.006, 1, 0);
  }
});
kp({
  id: 't31-7', task: 't31', title: '第二类基本问题：已知力求运动',
  sum: '已知作用于质点的力，求质点的运动。',
  how: '列运动微分方程后积分，积分常数由运动初始条件确定。同一微分方程，初始条件不同，运动不同。',
  w(el) {
    const w = sliderW(el, '0 0 440 360', [
      { k: 'v', label: '水平初速度 v₀', min: 0, max: 12, step: 1, val: 6, fmt: v => v + ' m/s' },
      { k: 't', label: '时间 t', min: 0, max: 2, step: 0.01, val: 0.6, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      const O = [50, 70], k = 13, tr = v => { const p = []; for (let i = 0; i <= 30; i++) { const t = 2 * i / 30; p.push([O[0] + k * v * t, O[1] + k * 4.9 * t * t]); } return p; };
      let s = D.arrow(O[0], O[1], 420, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [428, O[1] + 5] }) + D.arrow(O[0], O[1], O[0], 20, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 26] }) + D.txt(O[0] - 12, O[1] + 18, 'O');
      [0, 4, 8, 12].forEach(v => { if (v !== P.v) s += path(tr(v), 'dsh'); });
      s += path(tr(P.v));
      const M = [O[0] + k * P.v * P.t, O[1] + k * 4.9 * P.t * P.t];
      s += D.af(...M, 34, 270, { g: 6, l: 'mg', lp: [M[0] + 22, M[1] + 38] }) + dot(...M, 6);
      return [s, `同一方程 $m#frac{d^2x}{dt^2}=0$，$m#frac{d^2y}{dt^2}=-mg$<br>初始条件 $x_0=y_0=0$，$v_{x0}$ = ${P.v} m/s，$v_{y0}=0$：x = ${P.v}t，y = −4.9t²${P.v ? '，抛物线' : '，铅直直线运动'}`];
    }, PLAY);
    playW(w, 't', 0.008, 2, 0);
  }
});

/* ---------- 任务实施：粉碎机滚筒 ---------- */
const DR = { C: [230, 230], R: 150, th0: 40, rb: 11 };
function drumPos(u) {
  const { C, R, th0, rb } = DR, rr = R - rb;
  if (u <= 1) { const th = 180 - (180 - th0) * u; return { p: pol(...C, rr, 90 + th), th, fly: false }; }
  const t0 = th0 * RAD, v = Math.sqrt(Math.cos(t0)), x0 = -Math.sin(t0), y0 = Math.cos(t0), vx = v * Math.cos(t0), vy = v * Math.sin(t0);
  const q = t => [x0 + vx * t, y0 + vy * t - t * t / 2];
  let Th = 0.05; while (Th < 10) { const z = q(Th); if (z[0] * z[0] + z[1] * z[1] >= 1) break; Th += 0.01; }
  const z = q(Th * Math.min(1, u - 1)), tr = [];
  for (let i = 0; i <= 30; i++) { const w = q(Th * i / 30); tr.push([C[0] + rr * w[0], C[1] - rr * w[1]]); }
  return { p: [C[0] + rr * z[0], C[1] - rr * z[1]], th: null, fly: true, tr };
}
reg({
  id: 'e31-0', nav: '实施', short: '粉碎机滚筒转速', no: '任务实施',
  tag: '任务一 · 任务描述与实施 · 图 3-1-1、图 3-1-5',
  title: '铁球在 θ = θ₀ 时脱离筒壁，求滚筒每分钟的转数 n',
  orig: '粉碎机滚筒半径为 R，绕通过中心的水平轴匀速转动，筒内铁球由筒壁上的凸棱带着上升。为了使铁球获得粉碎矿石的能量，铁球应在 $θ=θ_0$ 时（图 3-1-1）才掉下来。求滚筒每分钟的转数 n。',
  given: '滚筒半径 R，匀速转动；铁球在 $θ=θ_0$ 处脱离筒壁（θ 从铅直线量起）', ask: '每分钟转数 n',
  kp: ['t31-5', 't31-2'],
  sum: ['滚筒每分钟转数', '$n=9.549#sqrt{#frac{g}{R}cosθ_0}$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4, 4],
    kst: { 1: ['t31-2'], 3: ['t31-5'] },
    qz: { 4: ['铁球脱离筒壁的条件是什么？', ['法向约束力 $F_N=0$', '速度为零', '切向约束力为零'], 0, '脱离前筒壁对球有压力；压力减到零时球开始离开。'] },
    params: { u: { label: '铁球位置', min: 0, max: 2, step: 0.01, val: 0.5, fmt: v => v <= 1 ? `θ = ${Math.round(180 - (180 - DR.th0) * v)}°` : '下落中' } },
    anim: { k: 'u', speed: 0.4, mode: 'loop' }, tools: [animTool()],
    set: { 0: { u: 0.5 }, 4: { u: 1 }, 5: { u: 1.7 } },
    readout: P => { const q = drumPos(P.u); if (q.fly) return '$F_N$ = 0，铁球脱离筒壁，沿抛物线落下。'; const v = Math.cos(DR.th0 * RAD) - Math.cos(q.th * RAD); return `θ = ${Math.round(q.th)}°：$F_N=mg(cosθ_0-cosθ)$ = <b>${v.toFixed(2)} mg</b>（图中 θ₀ = 40°）`; },
    svg(P) {
      const { C, R, th0, rb } = DR, q = drumPos(P.u), M = q.p;
      let s = circ(...C, R + 12) + circ(...C, R, 'hole');
      for (let a = 0; a < 360; a += 15) s += poly([pol(...C, R, a - 5), pol(...C, R - 10, a), pol(...C, R, a + 5)], 'sup');
      s += D.ln(C[0], C[1] + R + 24, C[0], C[1] - R - 40, 'dsh') + D.ln(C[0] - R - 24, C[1], C[0] + R + 24, C[1], 'dsh') + D.pin(...C, { r: 4 });
      s += D.ln(...C, ...pol(...C, R + 30, 90 + th0), 'dsh') + D.arc(...C, R + 30, 90, 90 + th0, 'θ_0', { lo: 14 });
      s += D.couple(...C, R + 26, true, 'ω', { c: 'k', a1: 205, a2: 160, lp: pol(...C, R + 50, 185) });
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R - rb}" class="trace"${at({ s: 2, u: 5 })}/>`;
      if (!q.fly) {
        if (q.th < 178) s += D.ln(...C, ...M, 'dsh h', { s: 2 }) + D.arc(...C, 44, 90, 90 + q.th, 'θ', { s: 2, lo: 12 });
        const N = 46 * (Math.cos(th0 * RAD) - Math.cos(q.th * RAD)), Ft = 46 * Math.sin(q.th * RAD);
        s += D.g(D.af(...M, 40, 270, { g: rb, l: 'mg' }) + arr(...M, N, 270 + q.th, { c: 'u', g: rb, l: 'F_N' }) + arr(...M, Ft, q.th, { c: 'u', g: rb, l: 'F' }), { s: 1 });
      } else s += path(q.tr, 'trace', { s: 4 });
      s += circ(...M, rb, 'body') + dot(...M, 3);
      return s;
    },
    steps: [
      ['读题', '滚筒半径 R，匀速转动，铁球被凸棱带着沿筒壁上升，到 $θ=θ_0$ 处脱离筒壁落下。求每分钟转数 n。'],
      ['取铁球', '视铁球为质点。上升过程中受重力 mg、筒壁的法向约束力 $F_N$（指向中心）和凸棱的切向约束力 F。'],
      ['运动分析', '未脱离前铁球随筒壁做匀速圆周运动，速度等于筒壁的速度：$$v=Rω，ω=#frac{2πn}{60} ⇒ v=#frac{πn}{30}R$$加速度只有法向分量 $#frac{v^2}{R}$，指向中心。'],
      ['列方程', '已知轨迹是圆，用自然形式。主法线方向（指向中心为正）：$$m#frac{v^2}{R}=F_N+mgcosθ$$代入 v 得 $$n=#frac{30}{πR}[#frac{R}{m}(F_N+mgcosθ)]^{#frac{1}{2}}$$'],
      ['脱离条件', '$θ=θ_0$ 时铁球离开筒壁，$F_N=0$：$$n=#frac{30}{π}#sqrt{#frac{g}{R}cosθ_0}=9.549#sqrt{#frac{g}{R}cosθ_0}$$'],
      ['讨论', '$θ_0$ 越小，要求 n 越大。$n=9.549#sqrt{#frac{g}{R}}$ 时 $θ_0=0$，铁球紧贴筒壁转过最高点，起不到粉碎作用。']
    ]
  }],
  write: [['解：取铁球为研究对象，受重力 mg、筒壁法向约束力 $F_N$ 和切向约束力 F。脱离前做匀速圆周运动，列主法线方向的运动微分方程：'], '$m#frac{v^2}{R}=F_N+mgcosθ$', '$v=Rω=#frac{πn}{30}R$', ['$θ=θ_0$ 时铁球脱离筒壁，$F_N=0$：'], '$#frac{π^2n^2R}{900}=gcosθ_0$', '$n=#frac{30}{π}#sqrt{#frac{g}{R}cosθ_0}=9.549#sqrt{#frac{g}{R}cosθ_0}$', ['答：滚筒每分钟转数 $n=9.549#sqrt{#frac{g}{R}cosθ_0}$。']],
  rd: ['F 沿切线，在主法线方程中不出现。', '法向加速度指向中心，mg 在该方向的投影为 $mgcosθ$。', 'n 的单位是 r/min，$ω=#frac{2πn}{60}$。', '脱离瞬时约束力为零，这是临界条件。', '由 $v^2=gRcosθ_0$ 解出 n。', '$#frac{30}{π}$ = 9.549。'],
  ans: '$n=9.549#sqrt{#frac{g}{R}cosθ_0}$（r/min）。',
  pit: ['θ 从铅直线量起，重力在法线上的投影是 $mgcosθ$。', '转数 n 与角速度的换算：$ω=#frac{πn}{30}$。']
});

/* ---------- 例 3-1-1 曲柄连杆 ---------- */
const CR = { O: [90, 220], r: 80, l: 280 };
function crank(phi) {
  const { O, r, l } = CR, A = pol(...O, r, phi), sb = r * Math.sin(phi * RAD) / l, B = [O[0] + r * Math.cos(phi * RAD) + l * Math.sqrt(1 - sb * sb), O[1]];
  return { A, B, beta: Math.asin(sb) / RAD };
}
reg({
  id: 'e31-1', nav: '例1', short: '曲柄连杆的杆力', no: '例 3-1-1',
  tag: '任务一 · 例 3-1-1 · 图 3-1-3', title: '曲柄连杆机构：求 φ = 0 和 φ = π/2 时连杆 AB 所受的力',
  orig: '曲柄连杆机构如图 3-1-3 所示。曲柄 OA 以匀角速度 ω 转动，OA = r，OB = l，当 λ = r/l 比较小时，以 O 为坐标原点，滑块 B 的运动方程可近似写为 $x=l(1-#frac{λ^2}{4})+r(cosωt+#frac{λ}{4}cos2ωt)$。如滑块的质量为 m，忽略摩擦及连杆 AB 的质量，试求当 φ = ωt = 0 和 φ = π/2 时，连杆 AB 所受的力。',
  given: 'OA = r，AB = l，λ = r/l；ω 为常量；滑块质量 m；运动方程 $x=l(1-#frac{λ^2}{4})+r(cosωt+#frac{λ}{4}cos2ωt)$', ask: 'φ = 0、φ = π/2 时连杆 AB 所受的力',
  kp: ['t31-6', 't31-4', 't31-2'],
  sum: ['连杆 AB 所受的力', 'φ = 0：$F=mrω^2(1+λ)$（拉）；φ = π/2：$F=#frac{mr^2ω^2}{#sqrt{l^2-r^2}}$（压）'],
  variants: [{
    phn: ['读题', '取研究对象', '求加速度', '列方程', '求解'], ph: [0, 1, 2, 3, 4, 4],
    kst: { 1: ['t31-6'], 2: ['t31-4'], 3: ['t31-2'] },
    qz: { 1: ['连杆 AB 对滑块的力沿什么方向？', ['沿 AB', '沿 x 轴', '铅直'], 0, 'AB 不计质量、两端铰接，是二力杆。'] },
    params: { phi: { label: '转角 φ = ωt', min: 0, max: 360, step: 1, val: 30, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'phi', speed: 60, mode: 'loop' }, tools: [animTool()],
    set: { 0: { phi: 30 }, 4: { phi: 0 }, 5: { phi: 90 } },
    readout: P => { const lam = CR.r / CR.l, c = P.phi * RAD, ax = -(Math.cos(c) + lam * Math.cos(2 * c)), cb = Math.sqrt(1 - (lam * Math.sin(c)) ** 2), F = -ax / cb; return `图中 λ = ${lam.toFixed(2)}。φ = ${Math.round(P.phi)}°：$a_x$ = ${sgn(ax)} $rω^2$，F = <b>${sgn(F)} $mrω^2$</b>（${F >= 0 ? '拉力' : '压力'}）`; },
    svg(P) {
      const { O } = CR, { A, B, beta } = crank(P.phi);
      let s = D.hatch(250, O[1] - 15, 490, O[1] - 15, -1) + D.hatch(250, O[1] + 15, 490, O[1] + 15, 1);
      s += D.arrow(O[0] - 30, O[1], 530, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [540, O[1] + 5] }) + D.arrow(O[0], O[1] + 30, O[0], 90, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 96] });
      s += D.fixed(...O) + D.rod([O, A], { dk: 1, du: 4 }) + D.rod([A, B], { dk: 1, du: 4 }) + `<rect x="${f(B[0] - 22)}" y="${f(B[1] - 13)}" width="44" height="26" class="body"/>` + D.pin(...O) + D.pin(...A) + D.pin(...B);
      s += D.txt(O[0] - 16, O[1] - 8, 'O') + D.txt(...pol(...A, 18, P.phi + 40), 'A') + D.txt(B[0] + 4, B[1] - 22, 'B');
      if (P.phi > 8 && P.phi < 352) s += D.arc(...O, 30, 0, P.phi, 'φ', { lo: 12 });
      s += D.couple(...O, 52, false, 'ω', { c: 'k', a1: 100, a2: 150, lp: [O[0] - 50, O[1] - 46] });
      if (Math.abs(beta) > 4) s += D.arc(...B, 44, beta > 0 ? 180 - beta : 180, beta > 0 ? 180 : 180 - beta, 'β', { lo: 12 });
      const dBA = angOf([A[0] - B[0], A[1] - B[1]]);
      s += D.g(D.af(...B, 60, dBA, { c: 'u', g: 14, l: 'F' }) + D.af(...B, 40, 270, { g: 13, l: 'mg', lp: [B[0] + 22, B[1] + 66] }) + D.af(...B, 40, 90, { c: 'u', g: 13, l: 'F_N', lp: [B[0] + 24, B[1] - 50] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '曲柄 OA = r 匀速转动，连杆 AB = l，λ = r/l。滑块 B 的运动方程：$$x=l(1-#frac{λ^2}{4})+r(cosωt+#frac{λ}{4}cos2ωt)$$求 φ = 0 和 φ = π/2 时连杆 AB 所受的力。'],
      ['取滑块 B', '已知运动求力，属第一类基本问题。滑块受重力 mg、导轨约束力 $F_N$ 和连杆的力 F。连杆不计质量，为二力杆，F 沿 AB，设为拉力。'],
      ['求加速度', '运动方程对时间求两次导数：$$a_x=#frac{d^2x}{dt^2}=-rω^2(cosωt+λcos2ωt)$$'],
      ['列方程', 'x 方向的运动微分方程（F 与 x 轴负向夹角 β）：$$ma_x=-Fcosβ$$'],
      ['φ = 0', 'β = 0，$a_x=-rω^2(1+λ)$：$$F=mrω^2(1+λ)$$正值，AB 受拉。'],
      ['φ = π/2', '$a_x=rω^2λ$，$cosβ=#frac{#sqrt{l^2-r^2}}{l}$：$$mrω^2λ=-F#frac{#sqrt{l^2-r^2}}{l}$$$$F=-#frac{mr^2ω^2}{#sqrt{l^2-r^2}}$$负值，AB 受压。']
    ]
  }],
  write: [['解：取滑块 B，受 mg、$F_N$ 和连杆拉力 F（AB 为二力杆）。'], '$a_x=#frac{d^2x}{dt^2}=-rω^2(cosωt+λcos2ωt)$', '$ma_x=-Fcosβ$', ['（1）φ = 0：β = 0，$a_x=-rω^2(1+λ)$'], '$F=mrω^2(1+λ)$（拉力）', ['（2）φ = π/2：$a_x=rω^2λ$，$cosβ=#frac{#sqrt{l^2-r^2}}{l}$'], '$F=-#frac{mrω^2λl}{#sqrt{l^2-r^2}}=-#frac{mr^2ω^2}{#sqrt{l^2-r^2}}$（压力）'],
  rd: ['二力杆的力沿两铰连线。', '求两次导数，$cos2ωt$ 的导数带出系数 4。', '只列 x 方向即可，y 方向含 $F_N$，不需要。', '', 'φ = 0 时 A、B 都在 x 轴上。', '', 'λl = r，负号说明实际是压力。'],
  ans: 'φ = 0 时 $F=mrω^2(1+λ)$，AB 受拉；φ = π/2 时 $F=#frac{mr^2ω^2}{#sqrt{l^2-r^2}}$，AB 受压。',
  pit: ['F 与 x 轴不平行，投影要乘 cosβ。', '设拉力求出负值，说明受压。']
});

/* ---------- 例 3-1-2 电场中的带电质点 ---------- */
reg({
  id: 'e31-2', nav: '例2', short: '电场中的质点轨迹', no: '例 3-1-2',
  tag: '任务一 · 例 3-1-2 · 图 3-1-4', title: '带电质点进入交变电场，求运动轨迹',
  orig: '质量为 m 的质点带有电荷 e，以速度 $v_0$ 进入强度按 E = Acoskt 变化的均匀电场中，初速度方向与电场强度垂直，如图 3-1-4 所示。质点在电场中受力 F = −eE 作用。已知常数 A、k，忽略质点的重力，试求质点的运动轨迹。',
  given: '质量 m，电荷 e，初速度 $v_0$ 垂直于电场；E = Acoskt，F = −eE；不计重力', ask: '运动轨迹',
  kp: ['t31-7', 't31-4'],
  sum: ['质点的运动轨迹', '$y=#frac{eA}{mk^2}[cos(#frac{k}{v_0}x)-1]$，余弦曲线'],
  variants: [{
    phn: ['读题', '受力分析', '列方程', '积分求解', '求轨迹'], ph: [0, 1, 2, 3, 3, 4],
    kst: { 1: ['t31-7'], 2: ['t31-4'] },
    qz: { 3: ['积分常数由什么确定？', ['运动初始条件', '力的大小', '质点的质量'], 0, 't = 0 时的速度和位置确定积分常数。'] },
    params: { kt: { label: '时间 kt', min: 0, max: 9.4, step: 0.02, val: 1.2, fmt: v => (v / Math.PI).toFixed(2) + 'π' } },
    anim: { k: 'kt', speed: 2, mode: 'loop' }, tools: [animTool()],
    set: { 0: { kt: 1.2 }, 5: { kt: 6.3 } },
    readout: P => { const c = Math.cos(P.kt); return `kt = ${(P.kt / Math.PI).toFixed(2)}π：E = ${sgn(c)} A，$F_y=-eAcoskt$ = <b>${sgn(-c)} eA</b>`; },
    svg(P) {
      const O = [80, 110], Ay = 70, X = 300 / (2 * Math.PI), c = Math.cos(P.kt);
      let s = D.ln(50, 30, 600, 30, 'frm') + D.ln(50, 290, 600, 290, 'frm') + D.note(560, 22, '平板电容器');
      for (let x = 100; x <= 580; x += 40) s += D.ln(x, 36, x, 284, 'dsh') + (Math.abs(c) > 0.08 ? D.af(x, c > 0 ? 268 : 52, 30 * Math.abs(c), c > 0 ? 90 : 270, { c: 'g', h: 8, w: 3.5 }) : '');
      s += D.note(588, 160, 'E', { a: 'start' });
      s += D.arrow(O[0], O[1], 610, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [618, O[1] + 5] }) + D.arrow(O[0], O[1], O[0], 44, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 50] }) + D.txt(O[0] - 14, O[1] + 18, 'O');
      const pts = []; for (let i = 0; i <= 60; i++) { const t = 9.4 * i / 60; pts.push([O[0] + X * t, O[1] + Ay * (1 - Math.cos(t))]); }
      s += path(pts, 'trace', { s: 4 });
      const M = [O[0] + X * P.kt, O[1] + Ay * (1 - Math.cos(P.kt))], vy = Math.sin(P.kt);
      s += D.af(O[0], O[1] - 18, 40, 0, { c: 'k', l: 'v_0', lp: [O[0] + 50, O[1] - 26] });
      s += arr(...M, -c * 40, 90, { c: 'u', g: 7, l: 'F' }) + D.af(...M, 44, angOf([X, Ay * vy]), { c: 'g', dash: 1, g: 7, l: 'v', s: 3 }) + dot(...M, 6);
      return s;
    },
    steps: [
      ['读题', '质量 m、电荷 e 的质点以 $v_0$ 垂直于电场方向进入电场，E = Acoskt，受力 F = −eE，不计重力。求运动轨迹。'],
      ['受力分析', '已知力求运动，属第二类基本问题。取初始位置 O 为原点，x 沿 $v_0$，y 沿电场方向：$$F_x=F_z=0，F_y=-eAcoskt$$z 方向的力和初速度都为零，轨迹在 Oxy 平面内。'],
      ['列运动微分方程', '$$m#frac{dv_x}{dt}=0，m#frac{dv_y}{dt}=-eAcoskt$$'],
      ['积分求速度', 't = 0 时 $v_x=v_0$，$v_y=0$，以此为下限积分：$$v_x=v_0，v_y=-#frac{eA}{mk}sinkt$$'],
      ['积分求运动方程', 't = 0 时 x = y = 0，再积分一次：$$x=v_0t，y=#frac{eA}{mk^2}(coskt-1)$$'],
      ['求轨迹', '消去 t：$$y=#frac{eA}{mk^2}[cos(#frac{k}{v_0}x)-1]$$轨迹为余弦曲线。若 $v_0=0$，则 x = 0，质点做直线运动：微分方程相同，初始条件不同，运动不同。']
    ]
  }],
  write: [['解：取质点，$F_x=F_z=0$，$F_y=-eAcoskt$，运动在 Oxy 平面内。'], '$m#frac{dv_x}{dt}=0，m#frac{dv_y}{dt}=-eAcoskt$', ['t = 0 时 $v_x=v_0$，$v_y=0$，积分得'], '$v_x=v_0，v_y=-#frac{eA}{mk}sinkt$', ['t = 0 时 x = y = 0，再积分得'], '$x=v_0t，y=#frac{eA}{mk^2}(coskt-1)$', ['消去 t 得轨迹方程：'], '$y=#frac{eA}{mk^2}[cos(#frac{k}{v_0}x)-1]$'],
  rd: ['先判断哪些方向有力。', '各轴分别列方程。', '', '积分常数由初始条件定。', '', '这就是运动方程。', '', '轨迹方程不含 t。'],
  ans: '$y=#frac{eA}{mk^2}[cos(#frac{k}{v_0}x)-1]$，轨迹为余弦曲线。',
  pit: ['积分时用定积分，以初始条件为下限，不要漏掉积分常数。']
});

/* ---------- 思考题 1～6 ---------- */
reg({
  id: 'h31-1', nav: '1', short: '合力方向与运动方向', think: 1, no: '第 1 题',
  tag: 'P150 · 第 1 题', title: '质点受到的合力方向是否决定质点的运动方向？', orig: '质点受到的合力方向是否决定质点的运动方向？', given: '', ask: '判断并说明理由',
  kp: ['t31-2', 't31-1'], sum: ['合力方向是否决定运动方向', '不决定，合力方向决定加速度方向'],
  variants: [{
    qz: { 0: ['合力方向决定的是什么方向？', ['加速度方向', '速度方向'], 0, ''] }, kst: { 0: ['t31-2'] },
    params: { t: { label: '时间', min: 0, max: 1, step: 0.01, val: 0.25, fmt: v => v.toFixed(2) } }, anim: { k: 't', speed: 0.3, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const O = [40, 240], vx = 320, vy = 360, g = 720, x = O[0] + vx * P.t, y = O[1] - (vy * P.t - g * P.t * P.t / 2), pts = [];
      for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([O[0] + vx * u, O[1] - (vy * u - g * u * u / 2)]); }
      let s = ground(20, 400, 244) + path(pts, 'dsh') + D.af(x, y, 44, 270, { g: 6, l: 'mg', lp: [x + 22, y + 46] }) + D.af(x, y, 50, angOf([vx, -(vy - g * P.t)]), { c: 'g', dash: 1, g: 6, l: 'v' }) + dot(x, y, 6);
      return s;
    },
    steps: [['解答', '不决定。由 ma = F，合力方向决定的是加速度的方向；运动方向是速度方向，还与初速度有关。斜抛物体的合力 mg 始终铅直向下，速度沿轨迹切线，方向不断变化。']]
  }],
  write: [['答：不决定。合力方向决定加速度方向，速度方向还与初始条件有关。如斜抛物体，合力铅直向下，运动方向沿轨迹切线不断改变。']],
  ans: '不决定。合力方向决定加速度方向，不决定速度（运动）方向。', pit: []
});
reg({
  id: 'h31-2', nav: '2', short: '速度大是否力就大', think: 1, no: '第 2 题',
  tag: 'P150 · 第 2 题', title: '是否质点的速度越大所受的力就越大？', orig: '是否质点的速度越大所受的力就越大？', given: '', ask: '判断并说明理由',
  kp: ['t31-1', 't31-2'], sum: ['速度越大力越大吗', '不是，力与加速度对应，与速度大小无关'],
  variants: [{
    qz: { 0: ['质点速度很大，所受合力一定很大吗？', ['不一定', '一定'], 0, ''] }, kst: { 0: ['t31-1'] },
    steps: [['解答', '不是。由 ma = F，力决定的是加速度，与速度大小无关。做匀速直线运动的质点，速度可以很大，所受合力却为零。']]
  }],
  write: [['答：不是。力与加速度成正比，与速度大小无关。匀速直线运动的质点速度再大，合力也为零。']],
  ans: '不是。力决定加速度，与速度大小无关。', pit: []
});
reg({
  id: 'h31-3', nav: '3', short: '推车的力与车给人的力', think: 1, no: '第 3 题',
  tag: 'P150 · 第 3 题', title: '“你推车的力比车给你的力大，否则车就不能加速前进。”这句话对吗？', orig: '“你推车的力比车给你的力大，否则车就不能加速前进。”这句话对吗？', given: '', ask: '判断并说明理由',
  kp: ['t31-3', 't31-2'], sum: ['推车的力是否大于车给人的力', '不对，两力等值反向'],
  variants: [{
    qz: { 0: ['人推车的力与车推人的力相比？', ['大小相等', '推车的力大', '车推人的力大'], 0, '作用力与反作用力。'] }, kst: { 0: ['t31-3'] },
    svg() {
      const y = 180;
      let s = ground(20, 380, y) + circ(80, 64, 12) + path([[82, 76], [96, 130], [84, y]], 'rope') + path([[96, 130], [112, y]], 'rope') + path([[88, 100], [150, 112]], 'rope');
      s += rect(150, 90, 170, 66) + circ(185, y - 12, 12) + circ(285, y - 12, 12);
      s += D.af(150, 106, 56, 0, { l: 'F', lp: [218, 100] }) + D.af(146, 124, 56, 180, { l: 'F′', lp: [80, 134] }) + D.af(320, 146, 40, 180, { c: 'u', l: 'F_f', lp: [264, 140] });
      return s;
    },
    steps: [['解答', '不对。人推车的力 F 与车推人的力 F′ 是作用力与反作用力，大小总相等。两力作用在不同物体上。车加速前进，是因为车受的推力 F 大于车受的阻力 $F_f$，车所受合力向前。']]
  }],
  write: [['答：不对。人推车与车推人的力是作用力与反作用力，大小相等、方向相反。车能加速，是因为作用在车上的推力大于车受的阻力。']],
  ans: '不对。两力是作用力与反作用力，总相等；车加速是因为推力大于车受的阻力。', pit: ['判断物体是否加速，只看作用在这个物体上的力。']
});
reg({
  id: 'h31-4', nav: '4', short: '需要几个初始条件', think: 1, no: '第 4 题',
  tag: 'P151 · 第 4 题', title: '求质点运动方程需要几个初始条件？',
  orig: '质点在空间运动，已知作用力。为求质点的运动方程需要几个运动的初始条件？若质点在平面内运动呢？若质点沿给定的轨道运动呢？', given: '', ask: '空间、平面、给定轨道三种情况',
  kp: ['t31-7', 't31-4', 't31-5'], sum: ['所需初始条件个数', '空间 6 个，平面 4 个，给定轨道 2 个'],
  variants: [{
    qz: { 0: ['质点在空间运动，需要几个初始条件？', ['6 个', '3 个', '2 个'], 0, '3 个二阶微分方程，各积分两次。'] }, kst: { 0: ['t31-7'] },
    steps: [['解答', '每个二阶运动微分方程积分两次，出现 2 个积分常数。<br>空间运动：3 个方程，需 6 个初始条件（$x_0$、$y_0$、$z_0$ 和 $v_{x0}$、$v_{y0}$、$v_{z0}$）。<br>平面内运动：2 个方程，需 4 个。<br>沿给定轨道运动：只需切向方程，需 2 个（初始弧坐标 $s_0$ 和初速度 $v_0$）。']]
  }],
  write: [['答：空间运动需 6 个初始条件（三个初坐标、三个初速度分量）；平面内运动需 4 个；沿给定轨道运动需 2 个（初始弧坐标和初速度）。']],
  ans: '空间 6 个，平面 4 个，沿给定轨道 2 个。', pit: []
});
const P5 = [[40, 0], [270, -52], [500, -90]];
reg({
  id: 'h31-5', nav: '5', short: '同力不同初速度', think: 1, no: '第 5 题',
  tag: 'P151 · 第 5 题 · 图 3-1-6', title: '三个质量相同的质点受相同的力 F，运动情况是否相同？',
  orig: '三个质量相同的质点，在某瞬时的速度分别如图 3-1-6 所示，若对它们作用了大小、方向相同的力 F，问质点的运动情况是否相同？', given: '三质点质量相同，受相同的力 F（水平向右），初速度 $v_0$ 方向不同', ask: '运动情况是否相同',
  kp: ['t31-7', 't31-2'], sum: ['运动情况是否相同', '加速度相同，运动不同：a 直线，b、c 曲线'],
  variants: [{
    qz: { 0: ['三个质点的加速度相同吗？', ['相同', '不同'], 0, '$a=#frac{F}{m}$，F、m 都相同。'] }, kst: { 0: ['t31-7'] },
    params: { t: { label: '时间', min: 0, max: 1, step: 0.01, val: 0.4, fmt: v => v.toFixed(2) } }, anim: { k: 't', speed: 0.35, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      let s = '';
      P5.forEach(([x0, d], i) => {
        const y0 = 60, v = [70 * Math.cos(d * RAD), -70 * Math.sin(d * RAD)], ax = 120, pos = t => [x0 + v[0] * t + ax * t * t / 2, y0 + v[1] * t];
        const pts = []; for (let k = 0; k <= 20; k++) pts.push(pos(k / 20));
        const M = pos(P.t);
        s += path(pts, 'trace') + D.ai(x0, y0, 50, 0, { g: 5, l: 'F', lp: [x0 - 34, y0 - 12] }) + D.af(x0, y0 - 2, 50, d, { c: 'g', g: 8, l: 'v_0' }) + circ(x0, y0, 4, 'pinc') + dot(...M, 5) + D.note(x0 + 30, 220, 'abc'[i] + '）');
      });
      return s;
    },
    steps: [['解答', '加速度相同：$a=#frac{F}{m}$，大小、方向都一样。但初速度不同，运动不同：a）$v_0$ 与 F 同向，做匀加速直线运动；b）、c）$v_0$ 与 F 不共线，做曲线运动，且轨迹各不相同。']]
  }],
  write: [['答：三者加速度相同，但初速度不同，运动情况不同。a 做匀加速直线运动；b、c 做曲线运动，轨迹各不相同。']],
  ans: '加速度相同，运动情况不同：a 直线运动，b、c 曲线运动。', pit: ['质点的运动由力和初始条件共同决定。']
});
const P6 = {
  a: { M: [120, 140], d: 40, c: -50, a1: 175, a2: 75, ok: 0 },
  b: { M: [130, 140], d: 150, c: 150, a1: -85, a2: 25, ok: 1 },
  c: { M: [130, 170], d: 40, c: 130, a1: -95, a2: -5, ok: 0 }
};
function p6svg(k) {
  const { M, d, c, a1, a2 } = P6[k], rho = 120, O = pol(...M, rho, c), pts = [];
  for (let i = 0; i <= 30; i++) pts.push(pol(...O, rho, a1 + (a2 - a1) * i / 30));
  return path(pts, 'ln') + D.ai(...M, 60, d, { g: 6, l: 'F', lp: pol(...pol(...M, 50, d + 180), 18, d + 90).map((v, i) => v + (i ? 5 : 0)) }) + D.af(...M, 60, d, { c: 'r', g: 6, l: 'a' }) + circ(...M, 5, 'pinc') + D.txt(...pol(...M, 22, d - 90).map((v, i) => v + (i ? 6 : 0)), 'M');
}
reg({
  id: 'h31-6', nav: '6', short: '力与轨迹的关系', think: 1, no: '第 6 题',
  tag: 'P151 · 第 6 题 · 图 3-1-7', title: '质点沿曲线运动时，所受的力能否出现图示情况？',
  orig: '如图 3-1-7 所示，当质点 M 沿曲线运动时，质点上所受的力能否出现图示的各种情况？', given: '', ask: '逐一判断',
  kp: ['t31-5', 't31-2'], sum: ['力能否出现图示情况', 'a）、c）不可能；b）可能'],
  variants: ['a', 'b', 'c'].map(k => ({
    label: '图 ' + k, svg: () => p6svg(k), vb: `${P6[k].M[0] - 150} ${P6[k].M[1] - 130} 300 260`, kst: { 0: ['t31-5'] },
    qz: { 0: [`图 ${k} 的情况可能出现吗？`, ['可能', '不可能'], P6[k].ok ? 0 : 1, P6[k].ok ? '力指向轨迹凹的一侧。' : '力沿切线，没有法向分量。'] },
    steps: [['判断', P6[k].ok ? 'F 与 a 同向，且指向轨迹凹的一侧，有法向分量 $F_n=m#frac{v^2}{ρ}$，<b>可能</b>。' : 'F 与 a 同向，但都沿轨迹切线，法向分量为零。由 $m#frac{v^2}{ρ}=F_n=0$，曲线运动中 v ≠ 0 时不成立，<b>不可能</b>（只有 v = 0 的瞬时例外）。']]
  })),
  write: [['答：a）不可能，力沿切线，法向分量为零，不能使轨迹弯曲；b）可能，力指向轨迹凹侧；c）不可能，理由同 a。']],
  ans: 'a）、c）不可能；b）可能。', pit: ['曲线运动中，力（加速度）必有指向轨迹凹侧的法向分量。']
});

/* ---------- 第 7 题 吊篮 ---------- */
reg({
  id: 'h31-7', nav: '7', short: '吊篮中重物的约束力', no: '第 7 题',
  tag: 'P151 · 第 7 题 · 图 3-1-8', title: '卷扬机以匀加速 a 提升重物，求重物受吊篮的约束力',
  orig: '如图 3-1-8 所示，卷扬机启动时以匀加速 a 将质量为 m 的重物 A 向上提升，试求重物 A 受到吊篮的约束力。', given: '重物质量 m，向上的加速度 a', ask: '吊篮对重物 A 的约束力',
  kp: ['t31-6', 't31-2'], sum: ['重物受吊篮的约束力', '$F_N=m(g+a)$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4], kst: { 1: ['t31-6'], 3: ['t31-2'] },
    svg() {
      let s = D.wall(60, 60, 260, 1) + D.wall(240, 60, 260, -1) + rect(80, 120, 140, 130, { dk: 1 }) + D.ln(150, 30, 150, 120, 'rope', { dk: 1 }) + circ(150, 30, 4, 'pinc') + D.af(150, 30, 34, 90, { c: 'k', g: 4, l: 'a', lp: [166, 4] });
      s += rect(125, 200, 50, 50) + D.txt(150, 232, 'A');
      const X = 380, Y = 160;
      s += D.g(rect(X - 25, Y - 25, 50, 50) + D.txt(X, Y + 7, 'A') + D.af(X, Y + 25, 50, 270, { l: 'mg', lp: [X + 24, Y + 72] }) + D.af(X, Y - 25, 50, 90, { c: 'u', l: 'F_N', lp: [X + 26, Y - 66] }) + D.af(X + 50, Y, 40, 90, { c: 'r', g: 0, l: 'a', lp: [X + 64, Y - 34] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '重物 A 放在吊篮里，随吊篮以匀加速度 a 向上运动。求吊篮对 A 的约束力。'],
      ['取重物 A', '已知运动（加速度 a）求力，属第一类基本问题。取 A 为质点。'],
      ['受力分析', 'A 受重力 mg（向下）和吊篮底面的约束力 $F_N$（向上），加速度 a 向上。'],
      ['列方程', '取向上为正：$$ma=F_N-mg$$'],
      ['求解', '$$F_N=m(g+a)=mg(1+#frac{a}{g})$$大于重力 mg，处于超重状态。']
    ]
  }],
  write: [['解：取重物 A，受重力 mg 和吊篮约束力 $F_N$，加速度 a 向上。'], '$ma=F_N-mg$', '$F_N=m(g+a)$', ['答：重物受吊篮的约束力 $F_N=m(g+a)$，铅直向上。']],
  rd: ['', '取加速度方向为正，方程右边是合力。', '', ''],
  ans: '$F_N=m(g+a)=mg(1+#frac{a}{g})$，铅直向上。', pit: ['加速上升时约束力大于重力。']
});

/* ---------- 第 8 题 弹簧连接的两物块 ---------- */
const TT8 = 0.25;
reg({
  id: 'h31-8', nav: '8', short: '简谐振动与支撑面压力', no: '第 8 题',
  tag: 'P151 · 第 8 题 · 图 3-1-9', title: '重物 A 做铅垂简谐振动，求系统对支撑面压力的最大值和最小值',
  orig: '重物 A、B 的质量分别为 $m_A$ = 20 kg、$m_B$ = 40 kg，用无重弹簧连接，如图 3-1-9 所示。重物 A 按 $y=Hcos(#frac{2π}{T}t)$ 的规律做铅垂简谐振动，其中振幅 H = 1 cm，周期 T = 0.25 s。求系统对支撑面压力的最大值和最小值。',
  given: '$m_A$ = 20 kg，$m_B$ = 40 kg；$y=Hcos(#frac{2π}{T}t)$，H = 1 cm，T = 0.25 s', ask: '支撑面压力的最大值和最小值',
  kp: ['t31-6', 't31-4', 't31-3'], sum: ['支撑面压力的最大值、最小值', '$F_{Nmax}$ = 714.3 N，$F_{Nmin}$ = 461.7 N'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4], kst: { 1: ['t31-6'], 2: ['t31-4'], 3: ['t31-3'] },
    qz: { 4: ['压力最大时 A 在什么位置？', ['最低点', '最高点', '平衡位置'], 0, '最低点 A 的加速度向上且最大。'] },
    params: { t: { label: '时间 t', min: 0, max: TT8, step: 0.001, val: 0.03, fmt: v => v.toFixed(3) + ' s' } }, anim: { k: 't', speed: 0.12, mode: 'loop' }, tools: [animTool()],
    set: { 4: { t: TT8 / 2 } },
    readout: P => { const c = Math.cos(2 * Math.PI * P.t / TT8), a = -0.01 * (2 * Math.PI / TT8) ** 2 * c, N = 60 * 9.8 + 20 * a; return `y = ${(c).toFixed(2)} cm，$a_A$ = ${n1(a)} m/s²，$F_N=(m_A+m_B)g+m_Aa_A$ = <b>${n1(N)} N</b>`; },
    svg(P) {
      const c = Math.cos(2 * Math.PI * P.t / TT8), yA = 90 - 30 * c, a = -c;
      let s = ground(40, 340, 300) + rect(80, 250, 180, 50) + D.txt(110, 282, 'B') + rect(110, yA - 40, 120, 40) + D.txt(135, yA - 14, 'A') + spring(170, yA, 250);
      s += D.ln(250, 90, 300, 90, 'dsh') + D.note(304, 94, 'y = 0', { a: 'start' }) + arr(250, yA - 20, a * 36, 90, { c: 'r', l: 'a_A', lp: [272, yA - 20 - a * 36] });
      s += D.g(D.af(170, 300, 50, 90, { c: 'u', g: 0, l: 'F_N', lp: [196, 268] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', 'A 做铅垂简谐振动，B 静止在支撑面上，弹簧不计质量。求支撑面受的压力的最大值和最小值。'],
      ['分别取 A、B', '已知 A 的运动求力，属第一类问题。A 受重力 $m_Ag$ 和弹簧力 F；B 受重力 $m_Bg$、弹簧力 F′（F′ = F，第三定律）和支撑面约束力 $F_N$。'],
      ['求 A 的加速度', '$$a_A=#frac{d^2y}{dt^2}=-H(#frac{2π}{T})^2cos(#frac{2π}{T}t)$$最大值 $H(#frac{2π}{T})^2=0.01*(#frac{2π}{0.25})^2=6.317 #t{m/s^2}$'],
      ['列方程', 'A：$$m_Aa_A=F-m_Ag$$B 静止：$$F_N-F-m_Bg=0$$相加得 $$F_N=(m_A+m_B)g+m_Aa_A$$'],
      ['求解', 'A 在最低点时 $a_A$ = +6.317 m/s²：$$F_{Nmax}=60*9.8+20*6.317=714.3 #t{N}$$A 在最高点时 $a_A$ = −6.317 m/s²：$$F_{Nmin}=588-126.3=461.7 #t{N}$$系统对支撑面的压力与 $F_N$ 等值反向。']
    ]
  }],
  write: [['解：取 A，$m_Aa_A=F-m_Ag$；取 B，$F_N-F-m_Bg=0$。相加得'], '$F_N=(m_A+m_B)g+m_Aa_A$', '$a_A=#frac{d^2y}{dt^2}=-H(#frac{2π}{T})^2cos(#frac{2π}{T}t)$，$|a_A|_{max}=0.01*(#frac{2π}{0.25})^2=6.317 #t{m/s^2}$', '$F_{Nmax}=60*9.8+20*6.317=714.3 #t{N}$', '$F_{Nmin}=60*9.8-20*6.317=461.7 #t{N}$', ['答：系统对支撑面压力的最大值为 714.3 N，最小值为 461.7 N。']],
  rd: ['弹簧不计质量，两端的力相等。', '', 'H = 1 cm = 0.01 m。', '对应 A 在最低点。', '对应 A 在最高点。', ''],
  ans: '$F_{Nmax}$ = 714.3 N，$F_{Nmin}$ = 461.7 N。', pit: ['振幅 H 换成 m。', 'B 静止，只有 A 有加速度。']
});

/* ---------- 第 9 题 转动的小球 ---------- */
reg({
  id: 'h31-9', nav: '9', short: '旋转小球两杆的力', no: '第 9 题',
  tag: 'P151 · 第 9 题 · 图 3-1-10', title: '小球随铅直轴匀速转动，求两杆所受的力',
  orig: '如图 3-1-10 所示，质量为 m 的小球 M 用两根长度均为 l 的细杆与铅直轴连接，AB = 2b。球和杆以匀角速度 ω 绕 AB 转动。设细杆质量可以不计，两端铰链连接，试求两杆所受的力。',
  given: '小球质量 m；两杆长均为 l，AB = 2b；匀角速度 ω；杆重不计，两端铰接', ask: '杆 AM、BM 所受的力',
  kp: ['t31-5', 't31-6'], sum: ['两杆所受的力', '$F_{AM}=#frac{ml}{2b}(bω^2+g)$，$F_{BM}=#frac{ml}{2b}(bω^2-g)$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4], kst: { 1: ['t31-6'], 3: ['t31-5'] },
    qz: { 1: ['两根细杆是什么构件？', ['二力杆', '受三个力的构件'], 0, '杆重不计，两端铰接，中间无载荷。'] },
    params: { ph: { label: '转角', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } }, anim: { k: 'ph', speed: 90, mode: 'loop' }, tools: [animTool()],
    set: { 1: { ph: 0 } },
    svg(P) {
      const X = 150, A = [X, 90], B = [X, 270], r = 130, M = [X + r * Math.cos(P.ph * RAD), 180 + 22 * Math.sin(P.ph * RAD)];
      let s = D.hatch(X - 14, 20, X - 14, 340, 1) + D.hatch(X + 14, 20, X + 14, 60, -1) + D.hatch(X + 14, 300, X + 14, 340, -1) + D.rod([[X, 20], [X, 340]]);
      s += `<ellipse cx="${X}" cy="180" rx="${r}" ry="22" class="dsh"/>` + D.rod([A, M]) + D.rod([B, M]) + D.pin(...A) + D.pin(...B) + circ(...M, 10) + D.txt(A[0] - 18, A[1], 'A') + D.txt(B[0] - 18, B[1] + 6, 'B') + D.txt(M[0] + 22, M[1] - 10, 'M');
      s += D.couple(X, 140, 30, false, 'ω', { c: 'k', a1: 200, a2: 340, lp: [X + 40, 118] });
      const dA = angOf([A[0] - M[0], A[1] - M[1]]), dB = angOf([B[0] - M[0], B[1] - M[1]]);
      s += D.g(D.af(...M, 56, dA, { c: 'u', g: 10, l: 'F_A' }) + D.af(...M, 56, dB, { c: 'u', g: 10, l: 'F_B' }) + D.af(...M, 40, 270, { g: 10, l: 'mg', lp: [M[0] + 22, M[1] + 60] }), { s: 1 });
      s += D.g(D.af(M[0] + 14, M[1] - 30, 40, 180, { c: 'r', g: 0, l: 'a_n', lp: [M[0] - 34, M[1] - 40] }), { s: 2 });
      s += D.dim(X - 150, A[1], X - 150, B[1], '2b', { off: 12 });
      return s;
    },
    steps: [
      ['读题', '小球 M 用两根长 l 的细杆与铅直轴铰接，AB = 2b，随轴以匀角速度 ω 转动。求两杆所受的力。'],
      ['取小球 M', '两杆不计质量、两端铰接，为二力杆，设均受拉：$F_A$ 沿 MA，$F_B$ 沿 MB。小球还受重力 mg。'],
      ['运动分析', 'M 在水平面内做匀速圆周运动，半径 $r=#sqrt{l^2-b^2}$，只有法向加速度 $a_n=rω^2$，指向转轴。设杆与铅直线夹角 θ：$cosθ=#frac{b}{l}$，$sinθ=#frac{r}{l}$。'],
      ['列方程', '法向（指向转轴）：$$F_Asinθ+F_Bsinθ=mrω^2$$铅直方向（加速度为零）：$$F_Acosθ-F_Bcosθ-mg=0$$'],
      ['求解', '代入 sinθ、cosθ：$$F_A+F_B=mlω^2，F_A-F_B=#frac{mgl}{b}$$$$F_A=#frac{ml}{2b}(bω^2+g)，F_B=#frac{ml}{2b}(bω^2-g)$$杆受的力与之等值反向，均为拉力（$F_B$ 在 $bω^2>g$ 时为拉力）。']
    ]
  }],
  write: [['解：取小球 M，两杆为二力杆，设受拉。M 做匀速圆周运动，$r=#sqrt{l^2-b^2}$，$a_n=rω^2$。'], '$F_A#frac{r}{l}+F_B#frac{r}{l}=mrω^2$', '$F_A#frac{b}{l}-F_B#frac{b}{l}-mg=0$', '$F_{AM}=#frac{ml}{2b}(bω^2+g)$，$F_{BM}=#frac{ml}{2b}(bω^2-g)$'],
  rd: ['二力杆的力沿杆。', '法向方程，sinθ = r/l。', '铅直方向加速度为零。', '两式相加、相减解出。'],
  ans: '$F_{AM}=#frac{ml}{2b}(bω^2+g)$，$F_{BM}=#frac{ml}{2b}(bω^2-g)$。', pit: ['铅直方向没有加速度，列的是平衡式。']
});

/* ---------- 第 10 题 楔形体上的物体 ---------- */
const W10 = { al: 30, f: 0.3, A: [80, 300], L: 340 };
reg({
  id: 'h31-10', nav: '10', short: '楔形体加速度最大值', no: '第 10 题',
  tag: 'P151 · 第 10 题 · 图 3-1-11', title: '物体在加速的楔形体上相对静止，求加速度 a 的最大值',
  orig: '如图 3-1-11 所示，在楔形体 ABC 的粗糙表面上放有重为 W 的物体 M，楔形体以匀加速 a 沿水平方向运动。为使 M 在楔形体上处于相对静止，试求 a 的最大值（设摩擦因数为 f，且 f < tanα）。',
  given: '物体重 W，斜面倾角 α，摩擦因数 f（f < tanα），楔形体加速度 a 水平向左', ask: 'a 的最大值',
  kp: ['t31-6', 't31-2'], sum: ['加速度 a 的最大值', '$a_{max}=#frac{sinα+fcosα}{cosα-fsinα}g$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4], kst: { 1: ['t31-6'], 3: ['t31-2'] },
    qz: { 2: ['a 取最大值时，摩擦力沿什么方向？', ['沿斜面向下', '沿斜面向上'], 0, 'a 大时 M 有沿斜面上滑的趋势，摩擦力阻止上滑。'] },
    params: { a: { label: '加速度 a', min: 0, max: 1.2, step: 0.01, val: 0.5, fmt: v => v.toFixed(2) + ' g' } },
    set: { 4: { a: 1.06 } },
    readout: P => { const al = W10.al * RAD, N = Math.cos(al) + P.a * Math.sin(al), Fs = Math.sin(al) - P.a * Math.cos(al), need = Math.abs(Fs) / N; return `图中 α = 30°，f = 0.3。$F_N$ = ${N.toFixed(2)} W，需要的摩擦力 ${Math.abs(Fs).toFixed(2)} W（沿斜面${Fs >= 0 ? '向上' : '向下'}），$F_s/F_N$ = ${need.toFixed(2)}：<b>${need <= W10.f + 1e-9 ? '相对静止' : Fs > 0 ? '下滑' : '上滑'}</b>`; },
    svg(P) {
      const { al, A, L } = W10, B = [A[0] + L, A[1] - L * Math.tan(al * RAD)], C = [A[0] + L, A[1]], Pt = pol(...A, 200, al);
      let s = ground(40, 480, A[1]) + poly([A, B, C]) + D.txt(A[0] - 10, A[1] - 6, 'A') + D.txt(B[0] + 14, B[1], 'B') + D.txt(C[0] + 14, C[1] - 4, 'C') + D.arc(...A, 44, 0, al, 'α', { lo: 12 });
      s += `<rect x="-28" y="-30" width="56" height="30" class="body" transform="translate(${f(Pt[0])} ${f(Pt[1])}) rotate(${-al})"/>` + D.txt(...pol(...pol(...Pt, 44, al + 180), 30, al + 90), 'M');
      s += D.af(380, 270, 50, 180, { c: 'k', g: 0, l: 'a', lp: [318, 262] });
      const Gc = pol(...Pt, 15, al + 90), Fs = Math.sin(al * RAD) - P.a * Math.cos(al * RAD);
      s += D.g(D.af(...Gc, 50, 270, { l: 'W', lp: [Gc[0] + 18, Gc[1] + 60] }) + D.af(...Pt, 56, al + 90, { c: 'u', g: 32, l: 'F_N' }) + arr(...pol(...Pt, 28, al), Fs * 70, al, { c: 'u', l: 'F_s' }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '楔形体以加速度 a 向左运动，斜面倾角 α，摩擦因数 f（f < tanα）。M 相对楔形体静止，求 a 的最大值。'],
      ['取物体 M', '相对静止时，M 与楔形体有相同的加速度 a，水平向左。M 受重力 W、法向约束力 $F_N$ 和摩擦力 $F_s$。'],
      ['摩擦力方向', 'a 越大，需要的水平向左的力越大，M 有沿斜面上滑的趋势。a 取最大值时摩擦力沿斜面向下，并达到 $F_s=fF_N$。'],
      ['列方程', 'x 轴水平向左，y 轴铅直向上，质量 $m=#frac{W}{g}$：$$#frac{W}{g}a=F_Nsinα+F_scosα$$$$0=F_Ncosα-F_ssinα-W$$'],
      ['求解', '代入 $F_s=fF_N$，两式相除：$$#frac{a}{g}=#frac{sinα+fcosα}{cosα-fsinα}$$$$a_{max}=#frac{sinα+fcosα}{cosα-fsinα}g$$']
    ]
  }],
  write: [['解：取物体 M，加速度 a 水平向左。a 最大时 M 有上滑趋势，摩擦力沿斜面向下，$F_s=fF_N$。'], '$#frac{W}{g}a=F_Nsinα+fF_Ncosα$', '$0=F_Ncosα-fF_Nsinα-W$', '$a_{max}=#frac{sinα+fcosα}{cosα-fsinα}g$'],
  rd: ['f < tanα 说明 a = 0 时 M 会下滑，a 有最小值也有最大值，本题求最大值。', '水平方向：$F_N$、$F_s$ 的水平分力都向左。', '铅直方向加速度为零。', '两式相除消去 $F_N$ 和 W。'],
  ans: '$a_{max}=#frac{sinα+fcosα}{cosα-fsinα}g$。', pit: ['摩擦力方向要按相对滑动趋势判断，a 最大时沿斜面向下。']
});

/* ---------- 第 11 题 转台上的物体 ---------- */
reg({
  id: 'h31-11', nav: '11', short: '转台的最大转速', no: '第 11 题',
  tag: 'P152 · 第 11 题 · 图 3-1-12', title: '物体放在匀速转动的水平转台上，求不滑出时的最大转速',
  orig: '已知质量为 m 的物体放在匀速转动的水平转台上，它与转轴的距离为 r，如图 3-1-12 所示。设物体与转台表面的摩擦因数为 f。试求当物体不致因转台旋转而滑出时，水平转台的最大转速。',
  given: '物体质量 m，到转轴距离 r，摩擦因数 f', ask: '最大转速 n',
  kp: ['t31-5', 't31-6'], sum: ['转台的最大转速', '$n=#frac{30}{π}#sqrt{#frac{fg}{r}}$'],
  variants: [{
    phn: PHN, ph: [0, 2, 3, 4], kst: { 1: ['t31-6'], 2: ['t31-5'] },
    qz: { 1: ['什么力使物体做圆周运动？', ['静摩擦力', '重力', '法向约束力'], 0, '水平面内只有摩擦力。'] },
    params: { ph: { label: '转角', min: 0, max: 360, step: 1, val: 20, fmt: v => Math.round(v) + '°' } }, anim: { k: 'ph', speed: 60, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const O = [200, 190], M = pol(...O, 110, P.ph);
      let s = circ(...O, 160) + D.pin(...O, { r: 5 }) + D.txt(O[0] - 14, O[1] + 20, 'O') + D.ln(...O, ...M, 'dsh') + D.note(...pol(...O, 85, P.ph - 14), 'r');
      s += `<rect x="-14" y="-14" width="28" height="28" class="body" transform="translate(${f(M[0])} ${f(M[1])}) rotate(${-P.ph})"/>` + D.txt(...pol(...M, 30, P.ph), 'm');
      s += D.couple(...O, 36, false, 'ω', { c: 'k', lp: [O[0], O[1] - 46] }) + D.note(330, 30, '俯视');
      s += D.g(D.af(...M, 50, P.ph + 180, { c: 'u', g: 14, l: 'F_s' }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '物体随水平转台匀速转动，到转轴距离 r，摩擦因数 f。求物体不滑出时转台的最大转速。'],
      ['受力与运动分析', '物体做匀速圆周运动，加速度 $a_n=rω^2$ 指向转轴。水平面内只受静摩擦力 $F_s$，它提供法向加速度；铅直方向 $F_N=mg$。'],
      ['列方程', '法向：$$mrω^2=F_s≤fF_N=fmg$$'],
      ['求解', '$$ω_{max}=#sqrt{#frac{fg}{r}}$$$$n_{max}=#frac{30ω_{max}}{π}=#frac{30}{π}#sqrt{#frac{fg}{r}}$$']
    ]
  }],
  write: [['解：取物体，做匀速圆周运动，静摩擦力提供法向力。'], '$mrω^2=F_s≤fmg$', '$ω≤#sqrt{#frac{fg}{r}}$', '$n_{max}=#frac{30}{π}#sqrt{#frac{fg}{r}}$（r/min）'],
  rd: ['', '静摩擦力不超过最大值 $fF_N$。', '', '$n=#frac{30ω}{π}$。'],
  ans: '$n_{max}=#frac{30}{π}#sqrt{#frac{fg}{r}}$（r/min）。', pit: ['摩擦力指向转轴，不是沿切线。']
});

/* ---------- 第 12 题 偏心轮推动导板 ---------- */
const C12 = { O: [200, 330], R: 90, e: 40 };
reg({
  id: 'h31-12', nav: '12', short: '偏心轮上的物块', no: '第 12 题',
  tag: 'P151 · 第 12 题 · 图 3-1-13', title: '偏心轮推动导板，求物块对导板的最大压力和不离开导板的 ω 最大值',
  orig: '已知半径为 R 的偏心轮绕 O 轴以匀角速度 ω 转动，推动导板沿铅直轨道运动，如图 3-1-13 所示。导板顶部放有一质量为 m 的物块 A，设偏心距 OC = e，开始时 OC 沿水平线。试求：（1）物块对导板的最大压力；（2）使物块不离开导板的 ω 最大值。',
  given: '轮半径 R，偏心距 OC = e，匀角速度 ω；物块质量 m；t = 0 时 OC 水平', ask: '（1）最大压力；（2）ω 的最大值',
  kp: ['t31-6', 't31-4'], sum: ['最大压力；ω 最大值', '$F_{Nmax}=m(g+eω^2)$；$ω_{max}=#sqrt{#frac{g}{e}}$'],
  variants: [{
    phn: ['读题', '运动分析', '求加速度', '列方程', '求解'], ph: [0, 1, 2, 3, 4, 4], kst: { 1: ['t31-6'], 2: ['t31-4'] },
    qz: { 5: ['物块不离开导板的条件是什么？', ['$F_N≥0$', '$F_N≤mg$', 'a = 0'], 0, '离开时导板对物块的约束力为零。'] },
    params: { ph: { label: '转角 ωt', min: 0, max: 360, step: 1, val: 30, fmt: v => Math.round(v) + '°' } }, anim: { k: 'ph', speed: 70, mode: 'loop' }, tools: [animTool()],
    set: { 4: { ph: 270 }, 5: { ph: 90 } },
    readout: P => { const sn = Math.sin(P.ph * RAD); return `图中取 $eω^2$ = 0.6g。ωt = ${Math.round(P.ph)}°：$F_N=m(g-eω^2sinωt)$ = <b>${(1 - 0.6 * sn).toFixed(2)} mg</b>`; },
    svg(P) {
      const { O, R, e } = C12, C = pol(...O, e, P.ph), yc = C[1] - R, top = yc - 120;
      let s = D.fixed(...O) + circ(...C, R) + D.pin(...O) + D.pin(...C, { r: 3 }) + D.ln(...O, ...C, 'ln') + D.txt(O[0] - 18, O[1] + 4, 'O') + D.txt(C[0] + 4, C[1] + 20, 'C');
      s += D.hatch(180, 70, 180, 230, 1) + D.hatch(220, 70, 220, 230, -1) + D.rod([[200, yc], [200, top]]) + `<rect x="110" y="${f(yc - 12)}" width="180" height="12" class="body"/><rect x="140" y="${f(top - 10)}" width="120" height="10" class="body"/>`;
      s += rect(170, top - 50, 60, 40) + D.txt(200, top - 24, 'A') + D.couple(...O, 30, false, 'ω', { c: 'k', a1: 200, a2: 330, lp: [O[0] - 40, O[1] + 34] });
      s += D.g(D.af(230, top - 30, 40, 270, { g: 0, l: 'mg', lp: [256, top + 14] }) + D.af(170, top - 10, 50 * (1 - 0.6 * Math.sin(P.ph * RAD)), 90, { c: 'u', g: 0, l: 'F_N', lp: [146, top - 50] }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '偏心轮半径 R、偏心距 OC = e，绕 O 匀速转动，t = 0 时 OC 水平。导板与轮的最高点接触，顶部放物块 A。'],
      ['运动分析', '转角 φ = ωt。导板（连同物块 A）在铅直方向平移，取 y 轴向上、原点在 O：$$y=esinωt+R$$'],
      ['求加速度', '$$a=#frac{d^2y}{dt^2}=-eω^2sinωt$$'],
      ['列方程', '取物块 A，受重力 mg 和导板约束力 $F_N$，已知运动求力：$$ma=F_N-mg$$$$F_N=m(g-eω^2sinωt)$$'],
      ['（1）最大压力', 'sinωt = −1（C 在 O 正下方）时：$$F_{Nmax}=m(g+eω^2)$$物块对导板的最大压力与之等值反向。'],
      ['（2）ω 最大值', '不离开导板要求 $F_N≥0$。sinωt = 1 时 $F_N$ 最小：$$m(g-eω^2)≥0 ⇒ ω_{max}=#sqrt{#frac{g}{e}}$$']
    ]
  }],
  write: [['解：导板与物块 A 一起平移，$y=esinωt+R$，$a=#frac{d^2y}{dt^2}=-eω^2sinωt$。'], ['取物块 A：'], '$ma=F_N-mg，F_N=m(g-eω^2sinωt)$', ['（1）sinωt = −1 时：$F_{Nmax}=m(g+eω^2)$'], ['（2）$F_{Nmin}=m(g-eω^2)≥0$：$ω_{max}=#sqrt{#frac{g}{e}}$']],
  rd: ['导板顶部与轮最高点接触，最高点比 C 高 R。', '', '', 'C 在 O 正下方时导板加速度向上最大。', 'C 在 O 正上方时 $F_N$ 最小。'],
  ans: '（1）$F_{Nmax}=m(g+eω^2)$；（2）$ω_{max}=#sqrt{#frac{g}{e}}$。', pit: ['加速度向下时约束力减小，减到零物块就离开导板。']
});

/* ---------- 第 13 题 离心浇注 ---------- */
reg({
  id: 'h31-13', nav: '13', short: '离心浇注最低转速', no: '第 13 题',
  tag: 'P152 · 第 13 题 · 图 3-1-14', title: '离心浇注装置，求管模的最低转速',
  orig: '已知：在图 3-1-14 所示离心浇注装置中，电动机带动支承轮 A、B 做同向转动，管模放在两轮上靠摩擦传动而旋转。铁水浇入后，将均匀地紧贴管模的内壁而自动成型，从而可得到质量密实的管形铸件。如已知管模内径 D = 400 mm，试求管模的最低转速 n。',
  given: '管模内径 D = 400 mm', ask: '管模的最低转速 n',
  kp: ['t31-5', 't31-6'], sum: ['管模的最低转速', 'n = 66.8 r/min'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 4, 4], kst: { 1: ['t31-6'], 2: ['t31-5'] },
    qz: { 3: ['哪个位置的铁水最容易脱离管壁？', ['最高点', '最低点', '水平直径两端'], 0, '最高点重力全部指向圆心，需要的约束力最小。'] },
    params: { ph: { label: '转角', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } }, anim: { k: 'ph', speed: 80, mode: 'loop' }, tools: [animTool()],
    set: { 1: { ph: 0 } },
    svg(P) {
      const O = [220, 190], R1 = 150, R0 = 120;
      let s = circ(...O, R1) + `<circle cx="${O[0]}" cy="${O[1]}" r="${R0}" class="hole"/><circle cx="${O[0]}" cy="${O[1]}" r="${R0 - 6}" class="trace"/>` + D.note(O[0] + 160, O[1] - 140, '管模', { a: 'start' }) + D.note(...pol(...O, 92, 50), '铁水');
      [-1, 1].forEach(k => { const c = [O[0] + k * 120, O[1] + 140]; s += circ(...c, 36) + D.fixed(...c) + D.couple(...c, 22, false, '', { c: 'k' }); });
      s += D.txt(O[0] - 168, O[1] + 150, 'A') + D.txt(O[0] + 168, O[1] + 150, 'B') + D.dim(...pol(...O, R0, 160), ...pol(...O, R0, -20), 'D', { off: -12 });
      for (let a = 0; a < 360; a += 30) { const q = pol(...O, R0 - 4, a + P.ph); s += dot(...q, 2.5); }
      const T0 = pol(...O, R0 - 4, 90 + P.ph);
      s += dot(...T0, 6) + D.couple(...O, 70, true, 'ω', { c: 'k', a1: 240, a2: 180, lp: [O[0] - 86, O[1] + 46] });
      s += D.g(D.af(...T0, 40, 270 + P.ph, { g: 6, l: 'mg', lp: [T0[0] + 24, T0[1] + 40] }) + D.af(T0[0] - 14, T0[1], 40, 270 + P.ph, { c: 'u', g: 6, l: 'F_N', lp: [T0[0] - 40, T0[1] + 40] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '管模内径 D = 400 mm，绕水平轴转动。铁水要均匀紧贴内壁，求管模的最低转速。'],
      ['取研究对象', '取管模内壁最高点处的一小块铁水为质点，随管模做匀速圆周运动，半径 $#frac{D}{2}$。它受重力 mg 和管壁约束力 $F_N$，在最高点都指向圆心。'],
      ['列方程', '法向：$$m#frac{D}{2}ω^2=mg+F_N$$'],
      ['临界条件', '最高点最容易脱落。紧贴内壁要求 $F_N≥0$：$$ω≥#sqrt{#frac{2g}{D}}$$'],
      ['求解', '$$n_{min}=#frac{30}{π}#sqrt{#frac{2g}{D}}=#frac{30}{π}#sqrt{#frac{2*9.8}{0.4}}=66.8 #t{r/min}$$']
    ]
  }],
  write: [['解：取管模内壁最高点处的铁水微团，受 mg 和 $F_N$，做匀速圆周运动。'], '$m#frac{D}{2}ω^2=mg+F_N$', ['$F_N≥0$：'], '$ω≥#sqrt{#frac{2g}{D}}=#sqrt{#frac{2*9.8}{0.4}}=7 #t{rad/s}$', '$n_{min}=#frac{30ω}{π}=#frac{30*7}{π}=66.8 #t{r/min}$'],
  rd: ['最高点是临界位置。', '最高点重力和约束力都指向圆心。', '', 'D = 0.4 m。', ''],
  ans: '管模的最低转速 n = 66.8 r/min。', pit: ['半径是 D/2，D 换成 m。']
});

/* ---------- 第 14 题 潜水艇下沉 ---------- */
reg({
  id: 'h31-14', nav: '14', short: '潜水艇下沉速度', no: '第 14 题',
  tag: 'P152 · 第 14 题', title: '潜水艇受沉力和线性阻力下沉，求下沉速度',
  orig: '停止前进的潜水艇重为 W，受到较小的沉力 p 向水底下沉，沉力 p 不大时，水的阻力可认为与下沉速度成正比，$F=-μ#frac{dx}{dt}$，μ 为比例常数，x 为下沉位移，求下沉速度。',
  given: '潜水艇重 W（$m=#frac{W}{g}$），沉力 p，阻力 $F=-μ#frac{dx}{dt}$；开始下沉时速度为零', ask: '下沉速度 v(t)',
  kp: ['t31-7', 't31-4'], sum: ['下沉速度', '$v=#frac{p}{μ}(1-e^{-#frac{μ}{m}t})$，$m=#frac{W}{g}$'],
  variants: [{
    phn: ['读题', '受力分析', '列方程', '积分求解', '结果'], ph: [0, 1, 2, 3, 4], kst: { 1: ['t31-7'], 2: ['t31-4'] },
    qz: { 3: ['积分下限取什么？', ['t = 0 时 v = 0', 't = 0 时 v = p/μ'], 0, '潜水艇停止前进后开始下沉，初速度为零。'] },
    params: { t: { label: '时间 μt/m', min: 0, max: 4, step: 0.01, val: 1, fmt: v => v.toFixed(2) } }, anim: { k: 't', speed: 0.8, mode: 'loop' }, tools: [animTool()],
    readout: P => `$#frac{μt}{m}$ = ${P.t.toFixed(2)}：$v=#frac{p}{μ}(1-e^{-#frac{μt}{m}})$ = <b>${(1 - Math.exp(-P.t)).toFixed(3)} p/μ</b>`,
    svg(P) {
      const v = 1 - Math.exp(-P.t), x = P.t - v, Y = 60 + x * 60, G = [300, 220], W0 = 200, H0 = 160, pts = [];
      let s = D.ln(20, 40, 240, 40, 'dsh') + `<rect x="60" y="${f(Y)}" width="120" height="34" rx="17" class="body"/><rect x="104" y="${f(Y - 16)}" width="30" height="16" class="body"/>`;
      s += D.af(120, Y + 17, 30 + 10, 270, { g: 17, l: 'p', lp: [104, Y + 76] }) + arr(150, Y + 17, -40 * v, 270, { c: 'u', g: 17, l: 'F', lp: [168, Y - 40 * v - 6] });
      s += D.arrow(20, 50, 20, 300, { c: 'ax', h: 9, w: 4, l: 'x', lp: [32, 300] });
      s += D.arrow(G[0], G[1], G[0] + W0 + 20, G[1], { c: 'ax', h: 9, w: 4, l: 't', lp: [G[0] + W0 + 30, G[1] + 5] }) + D.arrow(G[0], G[1], G[0], G[1] - H0 - 20, { c: 'ax', h: 9, w: 4, l: 'v', lp: [G[0] - 12, G[1] - H0 - 20] }) + D.ln(G[0], G[1] - H0 * 0.8, G[0] + W0, G[1] - H0 * 0.8, 'dsh') + D.note(G[0] - 6, G[1] - H0 * 0.8 + 4, 'p/μ', { a: 'end' });
      for (let i = 0; i <= 40; i++) { const t = 4 * i / 40; pts.push([G[0] + W0 * t / 4, G[1] - H0 * 0.8 * (1 - Math.exp(-t))]); }
      s += path(pts, 'trace', { s: 4 }) + dot(G[0] + W0 * P.t / 4, G[1] - H0 * 0.8 * v, 5, { s: 4 });
      return s;
    },
    steps: [
      ['读题', '潜水艇重 W，停止前进后在沉力 p 作用下由静止开始下沉，水的阻力 $F=-μ#frac{dx}{dt}$。求下沉速度。'],
      ['受力分析', '已知力求运动，属第二类基本问题。取潜水艇为质点，x 轴铅直向下，原点在开始下沉处。受沉力 p（向下）和阻力 $F=-μv$。'],
      ['列方程', '质量 $m=#frac{W}{g}$：$$m#frac{dv}{dt}=p-μv$$'],
      ['积分', '分离变量：$$#frac{dv}{p-μv}=#frac{dt}{m}$$以 t = 0、v = 0 为下限积分：$$-#frac{1}{μ}ln#frac{p-μv}{p}=#frac{t}{m}$$'],
      ['结果', '$$v=#frac{p}{μ}(1-e^{-#frac{μ}{m}t})=#frac{p}{μ}(1-e^{-#frac{μg}{W}t})$$t 增大时 v 趋于极限速度 $#frac{p}{μ}$。']
    ]
  }],
  write: [['解：取潜水艇，x 轴铅直向下，$m=#frac{W}{g}$。'], '$m#frac{dv}{dt}=p-μv$', '$#frac{dv}{p-μv}=#frac{dt}{m}$，t = 0 时 v = 0，积分得', '$ln#frac{p-μv}{p}=-#frac{μ}{m}t$', '$v=#frac{p}{μ}(1-e^{-#frac{μ}{m}t})=#frac{p}{μ}(1-e^{-#frac{μg}{W}t})$'],
  rd: ['题目给的是重量 W，质量要用 W/g。', '阻力与速度反向。', '', '', '速度趋于 p/μ 时阻力与沉力平衡。'],
  ans: '$v=#frac{p}{μ}(1-e^{-#frac{μ}{m}t})$，$m=#frac{W}{g}$。', pit: ['题中给的是重量 W，不要直接当质量用。']
});

/* ---------- 第 15 题 有阻力的平抛 ---------- */
const K15 = { h: 300, v0: 250, k: 1, g: 400 };
const f15 = t => { const { h, v0, k, g } = K15; return [v0 / k * (1 - Math.exp(-k * t)), h - g / k * t + g / (k * k) * (1 - Math.exp(-k * t))]; };
const T15 = (() => { let t = 0; while (f15(t)[1] > 0) t += 0.002; return t; })();
reg({
  id: 'h31-15', nav: '15', short: '有阻力的平抛运动', no: '第 15 题',
  tag: 'P152 · 第 15 题 · 图 3-1-15', title: '物体水平抛出，空气阻力 F = −kmv，求运动方程和轨迹',
  orig: '已知：物体由高度 h 处以速度 $v_0$ 水平抛出，如图 3-1-15 所示。空气阻力可视为与速度的一次方成正比，即 F = −kmv，其中 m 为物体的质量，v 为物体的速度，k 为常系数。试求物体的运动方程和轨迹。',
  given: '高度 h，水平初速度 $v_0$；阻力 F = −kmv', ask: '运动方程和轨迹',
  kp: ['t31-7', 't31-4'], sum: ['运动方程和轨迹', '$x=#frac{v_0}{k}(1-e^{-kt})$，$y=h-#frac{g}{k}t+#frac{g}{k^2}(1-e^{-kt})$'],
  variants: [{
    phn: ['读题', '受力分析', '列方程', '积分求解', '求轨迹'], ph: [0, 1, 2, 3, 3, 4], kst: { 1: ['t31-7'], 2: ['t31-4'] },
    qz: { 1: ['阻力沿什么方向？', ['与速度方向相反', '铅直向上', '水平向左'], 0, 'F = −kmv 与速度矢量反向。'] },
    params: { t: { label: '时间 kt', min: 0, max: +T15.toFixed(2), step: 0.01, val: 0.5, fmt: v => v.toFixed(2) } }, anim: { k: 't', speed: 0.6, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const O = [60, 340], X = q => [O[0] + q[0], O[1] - q[1]], pts = [], pp = [];
      for (let i = 0; i <= 40; i++) { const t = T15 * i / 40; pts.push(X(f15(t))); }
      for (let t = 0; t <= 1.23; t += 0.03) pp.push(X([K15.v0 * t, K15.h - K15.g * t * t / 2]));
      let s = ground(20, 420, O[1]) + D.arrow(O[0], O[1], 430, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [438, O[1] + 5] }) + D.arrow(O[0], O[1], O[0], 20, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 26] }) + D.txt(O[0] - 14, O[1] + 18, 'O');
      s += D.dim(O[0] - 26, O[1], O[0] - 26, O[1] - K15.h, 'h', { off: 12 }) + D.af(O[0], O[1] - K15.h, 50, 0, { l: 'v_0', lp: [O[0] + 64, O[1] - K15.h - 8] }) + path(pp, 'dsh') + path(pts, 'trace', { s: 4 });
      const M = X(f15(P.t)), vx = K15.v0 * Math.exp(-P.t), vy = -K15.g * (1 - Math.exp(-P.t)), dv = angOf([vx, -vy]), sp = Math.hypot(vx, vy);
      s += D.af(...M, 40, 270, { g: 6, l: 'mg' }) + arr(...M, sp * 0.12, dv + 180, { c: 'u', g: 6, l: 'F' }) + D.af(...M, 46, dv, { c: 'g', dash: 1, g: 6, l: 'v' }) + dot(...M, 6);
      return s;
    },
    steps: [
      ['读题', '物体从高 h 处以 $v_0$ 水平抛出，空气阻力 F = −kmv。求运动方程和轨迹。虚线为无阻力时的抛物线。'],
      ['受力分析', '已知力求运动，属第二类问题。取物体为质点，坐标如图，O 在抛出点正下方。受重力 mg 和阻力 F = −kmv，阻力的分量 $F_x=-kmv_x$，$F_y=-kmv_y$。'],
      ['列方程', '$$m#frac{dv_x}{dt}=-kmv_x，m#frac{dv_y}{dt}=-mg-kmv_y$$'],
      ['积分求速度', '初始 $v_x=v_0$，$v_y=0$：$$v_x=v_0e^{-kt}，v_y=-#frac{g}{k}(1-e^{-kt})$$'],
      ['积分求运动方程', '初始 x = 0，y = h：$$x=#frac{v_0}{k}(1-e^{-kt})$$$$y=h-#frac{g}{k}t+#frac{g}{k^2}(1-e^{-kt})$$'],
      ['求轨迹', '由 x 式得 $t=#frac{1}{k}ln#frac{v_0}{v_0-kx}$，代入 y 式：$$y=h+#frac{gx}{kv_0}-#frac{g}{k^2}ln#frac{v_0}{v_0-kx}$$']
    ]
  }],
  write: [['解：取物体，受 mg 和阻力 −kmv。'], '$#frac{dv_x}{dt}=-kv_x，#frac{dv_y}{dt}=-g-kv_y$', ['t = 0 时 $v_x=v_0$，$v_y=0$，x = 0，y = h，积分两次得运动方程：'], '$x=#frac{v_0}{k}(1-e^{-kt})$', '$y=h+#frac{g}{k^2}(1-e^{-kt})-#frac{g}{k}t$', ['消去 t 得轨迹：'], '$y=h+#frac{gx}{kv_0}-#frac{g}{k^2}ln#frac{v_0}{v_0-kx}$'],
  rd: ['', '两式已约去 m。', '', '', '', '', '$1-e^{-kt}=#frac{kx}{v_0}$。'],
  ans: '运动方程 $x=#frac{v_0}{k}(1-e^{-kt})$，$y=h+#frac{g}{k^2}(1-e^{-kt})-#frac{g}{k}t$；轨迹 $y=h+#frac{gx}{kv_0}-#frac{g}{k^2}ln#frac{v_0}{v_0-kx}$。',
  pit: ['y 方向的积分常数由 y(0) = h 确定。']
});
})();
