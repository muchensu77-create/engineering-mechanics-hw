/* ================= 模块二 任务一 点的运动学：知识点、例题、作业 ================= */
(() => {
taskDesc('t21', '研究点的位置随时间的变化规律。轨迹未知时用直角坐标法，轨迹已知时用自然法；速度是位置对时间的一阶导数，加速度是速度对时间的一阶导数。');

/* ---------- 局部工具 ---------- */
const bv = c => '#t{<b><i>' + c + '</i></b>}';                     // 公式里的矢量（粗斜体）
const sleeve = (x, y, deg, w = 40, h = 22) => `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" class="body" transform="translate(${f(x)} ${f(y)}) rotate(${f(-deg)})"/>`;
const vec = (p, vx, vy, k, o) => { const L = Math.hypot(vx, vy) * k; return L > 5 ? D.arrow(p[0], p[1], p[0] + vx * k, p[1] - vy * k, o) : ''; };
const dot = (p, r = 5.5) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" class="kdot"/>`;
const path = pts => `M${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' L')}`;
const xyAx = (O, x1, x2, y1, y2, lx = 'x', ly = 'y') => D.arrow(x1, O[1], x2, O[1], { c: 'ax', h: 9, w: 4, l: lx, lp: [x2 + 4, O[1] + 18] }) + D.arrow(O[0], y1, O[0], y2, { c: 'ax', h: 9, w: 4, l: ly, lp: [O[0] + 14, y2 + 4] });
// 按弧长取点的曲线：fn(u)，u∈[0,1]
function arcC(fn, n = 400) {
  const P = [], L = [0];
  for (let i = 0; i <= n; i++) { P.push(fn(i / n)); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
  const idx = l => { let i = 1; while (i < n && L[i] < l) i++; return i; };
  const at = l => { l = Math.max(0, Math.min(L[n], l)); const i = idx(l), u = (l - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return { p: [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u], d: angOf([P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]]) }; };
  const seg = (l1, l2) => { if (l1 > l2) [l1, l2] = [l2, l1]; const a = at(l1).p, b = at(l2).p, m = []; for (let i = 0; i <= n; i++) if (L[i] > l1 && L[i] < l2) m.push(P[i]); return [a, ...m, b]; };
  return { P, L, at, seg, tot: L[n] };
}
// 过三点的圆（求曲率中心）
function circ3(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-9) return null;
  const s = q => q[0] * q[0] + q[1] * q[1];
  const ux = (s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d, uy = (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d;
  return { c: [ux, uy], r: Math.hypot(a[0] - ux, a[1] - uy) };
}

/* ================= 知识点 ================= */
kp({
  id: 't21-1', task: 't21', title: '矢量法',
  sum: `动点的位置由矢径确定，运动方程 $${bv('r')}=${bv('r')}(t)$。速度 $${bv('v')}=#frac{d${bv('r')}}{dt}$，沿轨迹切线指向运动方向；加速度 $${bv('a')}=#frac{d${bv('v')}}{dt}=#frac{d^2${bv('r')}}{dt^2}$。`,
  how: '矢径端点画出的曲线（矢端曲线）就是轨迹。矢量法用于公式推导，具体计算用直角坐标法或自然法。',
  w(el) {
    const K = 80, O = [50, 330], cv = t => [0.6 + t, 1.3 + 0.9 * Math.sin(1.1 * t) + 0.12 * t], sc = q => [O[0] + q[0] * K, O[1] - q[1] * K];
    const vel = t => [1, 0.99 * Math.cos(1.1 * t) + 0.12];
    const w = sliderW(el, '0 0 460 360', [
      { k: 't', label: '时刻 t', min: 0, max: 3, step: 0.01, val: 1, fmt: v => v.toFixed(2) + ' s' },
      { k: 'h', label: '时间间隔 Δt', min: 0.05, max: 1, step: 0.05, val: 0.6, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      const pts = []; for (let i = 0; i <= 80; i++) pts.push(sc(cv(4 * i / 80)));
      const M = sc(cv(P.t)), M2 = sc(cv(P.t + P.h)), v = vel(P.t);
      let s = xyAx(O, 30, 440, 345, 20) + D.txt(O[0] - 14, O[1] + 18, 'O') + `<path d="${path(pts)}" class="dsh"/>`;
      s += D.arrow(...O, ...M, { c: 'u', l: 'r', lp: [(O[0] + M[0]) / 2 - 14, (O[1] + M[1]) / 2 - 6] }) + D.arrow(...O, ...M2, { c: 'g', dash: 1, l: 'r′', lp: [(O[0] + M2[0]) / 2 + 18, (O[1] + M2[1]) / 2 + 10] });
      const far = Math.hypot(M2[0] - M[0], M2[1] - M[1]) > 34;
      s += D.arrow(...M, ...M2, { c: 'k', l: far ? 'Δr' : '', lp: [(M[0] + M2[0]) / 2 + 4, (M[1] + M2[1]) / 2 + 24] }) + vec(M, v[0], v[1], 70, { c: 'r', l: 'v' });
      s += dot(M) + dot(M2, 4) + D.txt(M[0] - 10, M[1] - 14, 'M') + (far ? D.txt(M2[0] + 16, M2[1] + 20, 'M′') : '');
      const dr = Math.hypot(cv(P.t + P.h)[0] - cv(P.t)[0], cv(P.t + P.h)[1] - cv(P.t)[1]);
      return [s, `位移 |Δr| = ${dr.toFixed(2)} m，平均速度大小 |Δr|/Δt = <b>${(dr / P.h).toFixed(2)} m/s</b>；Δt → 0 时趋于瞬时速度 v = <b>${Math.hypot(...v).toFixed(2)} m/s</b>，方向趋于轨迹切线。`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 0.01, 3, 0);
  }
});

const ELL = { a: 140, b: 70, O: [220, 150] };
const ellP = t => [ELL.O[0] + ELL.a * Math.cos(t), ELL.O[1] - ELL.b * Math.sin(t)];
function ellW(el, mode) {
  const w = sliderW(el, '0 0 440 300', [{ k: 't', label: '时间 t', min: 0, max: 6.28, step: 0.01, val: 0.8, fmt: v => v.toFixed(2) + ' s' }], P => {
    const t = P.t, [x, y] = ellP(t), O = ELL.O;
    let s = xyAx(O, 50, 400, 280, 30) + D.txt(O[0] - 12, O[1] + 18, 'O');
    if (mode === 'eq') {
      let d = ''; for (let k = 0; k <= 80; k++) { const p = ellP(t * k / 80); d += (k ? 'L' : 'M') + f(p[0]) + ',' + f(p[1]); }
      s += `<path d="${d}" class="trace"/>` + D.ln(x, y, x, O[1], 'dsh h') + D.ln(x, y, O[0], y, 'dsh h') + (Math.abs(y - O[1]) > 16 ? D.note(x, O[1] + (y > O[1] ? -8 : 18), 'x', { c: 'r' }) : '') + (Math.abs(x - O[0]) > 16 && Math.abs(y - O[1]) > 16 ? D.note(O[0] + (x < O[0] ? 12 : -12), y + 4, 'y', { c: 'r', a: x < O[0] ? 'start' : 'end' }) : '');
    } else {
      s += `<ellipse cx="${O[0]}" cy="${O[1]}" rx="${ELL.a}" ry="${ELL.b}" class="dsh"/>`;
      const v = [-2 * Math.sin(t), Math.cos(t)], a = [-2 * Math.cos(t), -Math.sin(t)], kv = 45, ka = 40;
      s += vec([x, y], v[0], 0, kv, { c: 'g', dash: 1, h: 10 }) + vec([x, y], 0, v[1], kv, { c: 'g', dash: 1, h: 10 });
      s += vec([x, y], v[0], v[1], kv, { c: 'r', l: 'v' }) + vec([x, y], a[0], a[1], ka, { c: 'u', l: 'a' });
    }
    s += dot([x, y], 6) + D.txt(x + (x > O[0] ? 16 : -16), y - 12, 'M');
    const X = 2 * Math.cos(t), Y = Math.sin(t);
    return [s, mode === 'eq' ? `运动方程 $x=2cos t$ = <b>${X.toFixed(2)} m</b>，$y=sin t$ = <b>${Y.toFixed(2)} m</b>。消去 t 得轨迹方程 $#frac{x^2}{4}+y^2=1$，轨迹是椭圆。` :
      `$v_x=#frac{dx}{dt}=-2sin t$ = ${(-2 * Math.sin(t)).toFixed(2)}，$v_y=#frac{dy}{dt}=cos t$ = ${Math.cos(t).toFixed(2)}，v = <b>${Math.hypot(2 * Math.sin(t), Math.cos(t)).toFixed(2)} m/s</b><br>$a_x=#frac{dv_x}{dt}=-2cos t$ = ${(-X).toFixed(2)}，$a_y=-sin t$ = ${(-Y).toFixed(2)}，a = <b>${Math.hypot(X, Y).toFixed(2)} m/s²</b>`];
  }, '<button class="btn wplay">播放</button>');
  playW(w, 't', 0.02, 6.28, 0);
}
kp({
  id: 't21-2', task: 't21', title: '直角坐标法：运动方程和轨迹方程',
  sum: '运动方程 $x=f_1(t)$，$y=f_2(t)$，$z=f_3(t)$。消去参数 t，得到 x、y、z 之间的关系，就是轨迹方程。',
  how: '把动点放在轨迹的一般位置，从动点向坐标轴作垂线，由几何关系写出坐标。',
  w: el => ellW(el, 'eq')
});
kp({
  id: 't21-3', task: 't21', title: '直角坐标法：速度和加速度',
  sum: '$v_x=#frac{dx}{dt}$，$v_y=#frac{dy}{dt}$，$v=#sqrt{v_x^2+v_y^2}$；$a_x=#frac{dv_x}{dt}=#frac{d^2x}{dt^2}$，$a_y=#frac{dv_y}{dt}$，$a=#sqrt{a_x^2+a_y^2}$。',
  how: '方向用方向余弦表示：$cos(v,i)=#frac{v_x}{v}$，$cos(a,i)=#frac{a_x}{a}$。投影的正负决定分量的指向。',
  w: el => ellW(el, 'va')
});

// 自然法用的 S 形轨迹（屏幕坐标）
const SC = arcC(u => [30 + 400 * u, 160 - 70 * Math.sin(2 * Math.PI * 0.85 * u - 0.6)]);
kp({
  id: 't21-4', task: 't21', title: '自然法：弧坐标和运动方程',
  sum: '轨迹已知时，在轨迹上取原点 O 并规定正向，O 到动点的弧长加正负号为弧坐标 s，运动方程 $s=f(t)$；速度 $v=#frac{ds}{dt}$，沿轨迹切线。',
  how: 'v 是代数量：为正指向弧坐标正向，为负指向负向。弧坐标原点一般取 t = 0 时动点的位置。',
  w(el) {
    const K = 32, L0 = 250;
    const w = sliderW(el, '0 0 460 300', [{ k: 't', label: '时间 t', min: 0, max: 4.6, step: 0.01, val: 1, fmt: v => v.toFixed(2) + ' s' }], P => {
      const sv = 4 * P.t - P.t * P.t, v = 4 - 2 * P.t, A = SC.at(L0 + sv * K), O = SC.at(L0);
      let s = `<path d="${path(SC.P)}" class="ln"/>` + (Math.abs(sv) > 0.05 ? `<path d="${path(SC.seg(L0, L0 + sv * K))}" class="trace" style="stroke-width:4"/>` : '');
      s += `<circle cx="${f(O.p[0])}" cy="${f(O.p[1])}" r="4" class="pinc"/>` + D.txt(O.p[0] - 4, O.p[1] + 24, 'O') + D.note(SC.P[0][0] + 6, SC.P[0][1] - 14, '(−)') + D.note(SC.P[400][0] - 6, SC.P[400][1] + 26, '(+)');
      if (Math.abs(v) > 0.1) s += D.af(...A.p, Math.min(70, Math.abs(v) * 14), A.d + (v > 0 ? 0 : 180), { c: 'r', g: 0, l: 'v' });
      s += dot(A.p, 6) + D.txt(A.p[0] + 4, A.p[1] - 16, 'M');
      return [s, `$s=4t-t^2$ = <b>${sv.toFixed(2)} m</b>${sv < -0.05 ? '（M 在原点负侧）' : ''}；$v=#frac{ds}{dt}=4-2t$ = <b>${v.toFixed(2)} m/s</b>，${Math.abs(v) < 0.05 ? '此瞬时速度为零，运动方向改变' : v > 0 ? '指向弧坐标正向' : '指向弧坐标负向'}。`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 0.01, 4.6, 0);
  }
});
kp({
  id: 't21-5', task: 't21', title: '自然轴系和曲率半径',
  sum: '在动点处取切向轴 τ（指向弧坐标正向）和法向轴 n（指向曲线凹的一侧），称为自然轴系。曲率 $k=#frac{dφ}{ds}$，曲率半径 $ρ=#frac{1}{k}$。',
  how: '圆周上 ρ 处处等于半径，直线 ρ = ∞。在法线凹侧距 M 为 ρ 的点是曲率中心。自然轴系随动点位置而变。',
  w(el) {
    const K = 50, Y = x => 70 * Math.sin((x - 40) / 60), y = x => 170 - Y(x), Y1 = x => 70 / 60 * Math.cos((x - 40) / 60), Y2 = x => -70 / 3600 * Math.sin((x - 40) / 60);
    sliderW(el, '0 0 460 340', [{ k: 'x', label: '动点位置', min: 60, max: 400, step: 1, val: 120, fmt: v => Math.round((v - 60) / 3.4) + '%' }], P => {
      const pts = []; for (let x = 30; x <= 430; x += 4) pts.push([x, y(x)]);
      const M = [P.x, y(P.x)], d = Math.atan(Y1(P.x)) / RAD, y2 = Y2(P.x), rho = Math.pow(1 + Y1(P.x) ** 2, 1.5) / Math.abs(y2);
      let s = `<path d="${path(pts)}" class="ln"/>` + D.af(...M, 50, d, { c: 'g', g: 0, l: 'τ' });
      const infl = Math.abs(y2) < 1e-3 || rho > 2000;
      if (!infl) {
        const nd = d + (y2 > 0 ? 90 : -90), C = pol(...M, rho, nd);
        s += `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${f(rho)}" class="dsh"/>` + D.af(...M, 50, nd, { c: 'g', g: 0, l: 'n' });
        if (C[1] > -400 && C[1] < 800) s += D.ln(...M, ...C, 'dsh h');
        if (C[0] > 20 && C[0] < 440 && C[1] > 20 && C[1] < 330) s += `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="3.5" class="kdot"/>` + D.txt(C[0] + 14, C[1] + 5, 'C');
      }
      s += dot(M, 6) + D.txt(M[0] - 6, M[1] + (y2 > 0 ? 26 : -14), 'M');
      return [s, infl ? '拐点：曲率 k = 0，ρ = ∞，法向轴方向不确定。' : `ρ = <b>${(rho / K).toFixed(2)} m</b>，曲率 k = 1/ρ = ${(K / rho).toFixed(2)} 1/m。n 指向曲线凹侧，C 为曲率中心。`];
    });
  }
});
kp({
  id: 't21-6', task: 't21', title: '切向加速度和法向加速度',
  sum: '$a_τ=#frac{dv}{dt}=#frac{d^2s}{dt^2}$，沿切线，反映速度大小的变化；$a_n=#frac{v^2}{ρ}$，沿法线指向曲率中心，反映速度方向的变化。全加速度 $a=#sqrt{a_τ^2+a_n^2}$，$tanθ=#frac{|a_τ|}{a_n}$。',
  how: 'v 与 $a_τ$ 同号时加速运动，异号时减速运动。a 总是指向轨迹凹的一侧，θ 为 a 与法线的夹角。',
  w(el) {
    sliderW(el, '0 0 420 330', [
      { k: 'v', label: '速度 v', min: 0.5, max: 4, step: 0.1, val: 2, fmt: v => n1(v) + ' m/s' },
      { k: 'at', label: '切向加速度 aτ', min: -3, max: 3, step: 0.1, val: 1, fmt: v => n1(v) + ' m/s²' },
      { k: 'p', label: '点的位置', min: 0, max: 360, step: 1, val: 40, fmt: v => v + '°' }
    ], P => {
      const O = [210, 170], R = 100, M = pol(...O, R, P.p), an = P.v * P.v / 2, k = 26;
      const tdir = P.p + 90, ndir = P.p + 180, ta = pol(...M, P.at * k, tdir), na = pol(...M, an * k, ndir);
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="dsh"/>` + D.pin(...O, { r: 3 }) + D.txt(O[0] - 12, O[1] + 4, 'O');
      const big = Math.abs(P.at) * k > 16 && an * k > 16;
      if (big) s += D.arrow(...M, ...ta, { c: 'g', dash: 1, l: 'a_{τ}', lp: pol(...pol(...M, Math.abs(P.at) * k + 10, tdir + (P.at < 0 ? 180 : 0)), 16, tdir + 90) }) + D.arrow(...M, ...na, { c: 'g', dash: 1, l: 'a_n', lp: pol(...pol(...M, an * k + 12, ndir), 16, ndir + (P.at > 0 ? -90 : 90)) });
      s += D.arrow(...M, ta[0] + na[0] - M[0], ta[1] + na[1] - M[1], { c: 'u', l: 'a' }) + D.af(...M, P.v * 26, tdir, { c: 'r', g: 0, l: 'v' });
      s += dot(M, 6);
      const th = Math.atan(Math.abs(P.at) / an) / RAD;
      return [s, `ρ = 2 m。$a_n=#frac{v^2}{ρ}$ = <b>${n1(an)} m/s²</b>，$a_τ$ = ${n1(P.at)} m/s²；a = <b>${n1(Math.hypot(an, P.at))} m/s²</b>，θ = ${th.toFixed(1)}°。${Math.abs(P.at) < 0.05 ? '$a_τ=0$：速度大小不变。' : P.at > 0 ? 'v 与 $a_τ$ 同号：加速运动。' : 'v 与 $a_τ$ 异号：减速运动。'}`];
    });
  }
});
kp({
  id: 't21-7', task: 't21', title: '几种特殊运动',
  sum: '直线运动：ρ = ∞，$a_n=0$，$a=a_τ$。匀速曲线运动：$a_τ=0$，$a=a_n$。匀变速曲线运动：$a_τ$ 为常量，$v=v_0+a_τt$，$s=s_0+v_0t+#frac{1}{2}a_τt^2$。',
  how: '匀速曲线运动的加速度一般不为零。$s_0$、$v_0$ 为初瞬时的弧坐标和速度。',
  w(el) {
    const NM = ['直线运动', '匀速曲线运动', '匀变速曲线运动'];
    const w = sliderW(el, '0 0 460 320', [
      { k: 'm', label: '运动类型', min: 0, max: 2, step: 1, val: 1, fmt: v => NM[v] },
      { k: 't', label: '时间 t', min: 0, max: 4, step: 0.01, val: 1.5, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      let s = '', M, tdir, v, at, an, sv;
      if (P.m === 0) {
        at = 1.2; v = at * P.t; sv = 0.5 * at * P.t * P.t; an = 0; M = [50 + sv * 36, 170]; tdir = 0;
        s += D.ln(30, 170, 440, 170, 'ln') + `<circle cx="50" cy="170" r="4" class="pinc"/>` + D.txt(50, 196, 'O');
      } else {
        const C = [230, 165], R = 110, rho = 1.5, K = R / rho;
        if (P.m === 1) { v = 2; at = 0; sv = v * P.t; } else { at = 0.5; v = 0.5 + at * P.t; sv = 0.5 * P.t + 0.5 * at * P.t * P.t; }
        an = v * v / rho; const ang = -90 + sv * K / R / RAD; M = pol(...C, R, ang); tdir = ang + 90;
        s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" class="ln"/>` + D.pin(...C, { r: 3 }) + D.txt(C[0] + 14, C[1] + 4, 'O′');
        if (an > 0.05) s += D.af(...M, an * 22, ang + 180, at ? { c: 'g', g: 0, dash: 1, h: 10 } : { c: 'u', g: 0, l: 'a = a_n' });
      }
      if (P.m === 0) {
        if (v > 0.05) s += D.af(...M, v * 26, 0, { c: 'r', g: 0, l: 'v', lp: [M[0] + v * 26 + 12, M[1] - 12] });
        s += D.ln(M[0], M[1] + 8, M[0], M[1] + 44, 'dsh') + D.af(M[0], M[1] + 44, 60, 0, { c: 'u', g: 0, l: 'a', lp: [M[0] + 74, M[1] + 50] });
      } else {
        if (v > 0.05) s += D.af(...M, v * 30, tdir, { c: 'r', g: 0, l: 'v' });
        if (at) { const ta = pol(...M, at * 50, tdir), na = pol(...M, an * 22, tdir + 90); s += D.arrow(...M, ...ta, { c: 'g', dash: 1, h: 10 }) + D.arrow(...M, ta[0] + na[0] - M[0], ta[1] + na[1] - M[1], { c: 'u', l: 'a' }); }
      }
      s += dot(M, 6) + (P.m ? D.txt(...pol(...M, 24, -90 + sv * 73.33 / 110 / RAD), 'M') : D.txt(M[0] - 14, M[1] - 12, 'M'));
      const ro = P.m === 0 ? `$a_n=0$，$a=a_τ$ = <b>1.2 m/s²</b>；v = $a_τt$ = <b>${v.toFixed(2)} m/s</b>，s = <b>${sv.toFixed(2)} m</b>` :
        P.m === 1 ? `v = <b>2 m/s</b> 不变，$a_τ=0$；ρ = 1.5 m，$a=a_n=#frac{v^2}{ρ}$ = <b>${an.toFixed(2)} m/s²</b>` :
          `$a_τ$ = 0.5 m/s²，$v=v_0+a_τt$ = <b>${v.toFixed(2)} m/s</b>，$s=v_0t+#frac{1}{2}a_τt^2$ = ${sv.toFixed(2)} m；$a_n$ = ${an.toFixed(2)} m/s²，a = <b>${Math.hypot(at, an).toFixed(2)} m/s²</b>（虚线为 $a_τ$、$a_n$）`;
      return [s, ro];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 0.01, 4, 0);
  }
});

/* ================= 任务实施：曲柄摇杆机构 ================= */
reg({
  id: 'e21-0', nav: '实施', short: '曲柄摇杆 B 点', no: '任务实施',
  tag: '任务一 · 任务描述与实施 · 图 2-1-1、图 2-1-13',
  title: '曲柄摇杆机构，求 B 点的运动方程、速度和加速度',
  orig: '如图 2-1-1 所示为曲柄摇杆机构，曲柄 OA 绕 O 轴转动，并带动套筒 A 在 $O_1B$ 杆上滑动，从而带动 $O_1B$ 杆绕 $O_1$ 轴转动。设 $OA=OO_1$ = 10 cm，$O_1B$ = 20 cm，$φ=#frac{π}{5}t$（φ 的单位为 rad，t 以 s 计）。试求 B 点的运动方程、速度及加速度。',
  given: '$OA=OO_1$ = 10 cm，$O_1B$ = 20 cm，$φ=#frac{π}{5}t$', ask: 'B 点的运动方程、速度和加速度',
  kp: ['t21-4', 't21-6', 't21-2', 't21-3'],
  sum: ['B 点的运动方程、速度和加速度', 's = 2πt cm，v = 6.28 cm/s，a = $a_n$ = 1.97 cm/s²（指向 $O_1$）'],
  variants: [{
    phn: ['读题', '分析运动', '列运动方程', '求速度、加速度', '检查'], ph: [0, 1, 1, 2, 3, 4, 4],
    kst: { 1: ['t21-4'], 4: ['t21-6'], 5: ['t21-3'] },
    qz: { 1: ['B 点的轨迹是否已知？用哪种方法较简便？', ['已知，用自然法', '未知，用直角坐标法'], 0, '摇杆绕 $O_1$ 定轴转动，B 的轨迹是以 $O_1$ 为圆心的圆弧。'] },
    params: { t: { label: '时间 t', min: 0, max: 4.5, step: 0.01, val: 1.5, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 0.8, mode: 'loop' }, tools: [animTool()],
    readout: P => `φ = ${(36 * P.t).toFixed(1)}°，θ = φ/2 = ${(18 * P.t).toFixed(1)}°；s = 2πt = <b>${(2 * Math.PI * P.t).toFixed(2)} cm</b>，v = <b>6.28 cm/s</b>，a = $a_n$ = <b>1.97 cm/s²</b>`,
    svg(P) {
      const k = 12, O1 = [80, 330], O = [200, 330], ph = 36 * P.t, th = ph / 2, A = pol(...O, 120, ph), B = pol(...O1, 240, th), B0 = [320, 330];
      let s = D.ln(40, 330, 360, 330, 'dd') + `<path d="M320,330 A240,240 0 0 0 80,90" class="trace"${at({ s: 1 })}/>`;
      s += D.rod([O1, B]) + sleeve(...A, th) + D.rod([O, A]) + D.fixed(...O1) + D.fixed(...O) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 });
      s += D.couple(...O, 30, false, 'ω', { c: 'k', a1: 30, a2: 150, lp: [O[0] - 4, O[1] - 42] });
      if (ph > 4) s += D.arc(...O, 44, 0, ph, 'φ', { lo: 12 });
      s += D.txt(O1[0] - 26, O1[1] - 2, 'O_1') + D.txt(O[0] + 14, O[1] + 18, 'O') + D.txt(...pol(...A, 26, th - 90), 'A') + D.txt(...pol(...B, 18, th + 20), 'B') + D.txt(B0[0] + 6, B0[1] + 22, 'B_0');
      s += D.g(`<path d="M${O1} L${O} L${f(A[0])},${f(A[1])} Z" class="dsh h"/>` + (th > 3 ? D.arc(...O1, 70, 0, th, 'θ', { lo: 12, c: 'r' }) : ''), { s: 2, u: 5 });
      if (th > 1) s += `<path d="M${B0} A240,240 0 0 0 ${f(B[0])},${f(B[1])}" class="trace" style="stroke-width:4"${at({ s: 3, u: 5 })}/>` + D.txt(...pol(...O1, 262, th / 2), 's', 'pt', { s: 3, u: 5 });
      s += D.af(...B, 70, th + 90, { c: 'r', s: 4, g: 0, l: 'v', lp: pol(...pol(...B, 80, th + 90), 14, th) });
      s += D.af(...B, 50, th + 180, { c: 'u', s: 4, g: 0, l: 'a_n', lp: pol(...pol(...B, 50, th + 180), 16, th + 90) });
      s += D.g(D.axes(...O1, { len: 300, back: 0 }), { s: 5 });
      return s;
    },
    set: { 4: { t: 1.5 } },
    steps: [
      ['读图', '曲柄 OA 绕 O 转动，$φ=#frac{π}{5}t$；套筒 A 带动摇杆 $O_1B$ 绕 $O_1$ 转动。$OA=OO_1$ = 10 cm，$O_1B$ = 20 cm，t = 0 时 B 在 $B_0$。'],
      ['选方法', 'B 在以 $O_1$ 为圆心、$O_1B$ 为半径的圆弧上运动，轨迹已知，用自然法求解，再用直角坐标法核对。'],
      ['几何关系', '△$OAO_1$ 中 $OA=OO_1$，为等腰三角形，两底角都等于 θ。φ 是它的外角：$$φ=2θ，θ=#frac{φ}{2}=#frac{π}{10}t$$'],
      ['自然法：运动方程', '以 $B_0$ 为弧坐标原点，逆时针为正：$$s=O_1B·θ=20*#frac{π}{10}t=2πt #t{cm}$$'],
      ['速度和加速度', '$$v=#frac{ds}{dt}=2π=6.28 #t{cm/s}$$$$a_τ=#frac{dv}{dt}=0，a_n=#frac{v^2}{ρ}=#frac{(2π)^2}{20}=1.97 #t{cm/s²}$$B 做匀速圆周运动，v 垂直于 $O_1B$，a 沿 $BO_1$ 指向 $O_1$。'],
      ['直角坐标法：速度', '以 $O_1$ 为原点：$$x=20cos#frac{π}{10}t，y=20sin#frac{π}{10}t$$$$v_x=-2πsin#frac{π}{10}t，v_y=2πcos#frac{π}{10}t$$$$v=#sqrt{v_x^2+v_y^2}=2π #t{cm/s}$$'],
      ['直角坐标法：加速度', '$$a_x=-#frac{π^2}{5}cos#frac{π}{10}t，a_y=-#frac{π^2}{5}sin#frac{π}{10}t$$$$a=#frac{π^2}{5}=1.97 #t{cm/s²}$$与自然法结果相同。轨迹已知时自然法较简便。']
    ]
  }],
  write: [['解：△$OAO_1$ 为等腰三角形，$θ=#frac{φ}{2}=#frac{π}{10}t$。'], ['方法一 自然法：以 $B_0$ 为弧坐标原点，逆时针为正。'], '$s=O_1B·θ=2πt #t{cm}$',
    '$v=#frac{ds}{dt}=2π=6.28 #t{cm/s}，a_τ=0，a_n=#frac{v^2}{O_1B}=#frac{(2π)^2}{20}=1.97 #t{cm/s²}$', ['方法二 直角坐标法：以 $O_1$ 为原点。'],
    '$x=20cos#frac{π}{10}t，y=20sin#frac{π}{10}t$', '$v=#sqrt{v_x^2+v_y^2}=2π #t{cm/s}，a=#sqrt{a_x^2+a_y^2}=#frac{π^2}{5}=1.97 #t{cm/s²}$',
    ['答：s = 2πt cm；v = 6.28 cm/s，垂直于 $O_1B$；a = 1.97 cm/s²，沿 $BO_1$ 指向 $O_1$。']],
  rd: ['外角等于不相邻两内角之和，φ = 2θ。', '弧坐标原点取 t = 0 时的位置。', '圆弧弧长 = 半径 × 圆心角（rad）。', 'B 的轨迹是圆，ρ = $O_1B$ = 20 cm。', '', '运动方程分别对 t 求一阶、二阶导数。', '两种方法结果相同。', ''],
  ans: 's = 2πt cm；v = 2π = 6.28 cm/s（垂直于 $O_1B$）；a = $a_n$ = 1.97 cm/s²（指向 $O_1$）。',
  pit: ['摇杆转角 θ 是曲柄转角 φ 的一半。', '$a_n=v^2/ρ$ 中 ρ 用 $O_1B$ = 20 cm，不是 OA。']
});

/* ================= 例 2-1-1 凸轮机构 ================= */
reg({
  id: 'e21-1', nav: '例1', short: '凸轮从动杆', no: '例 2-1-1',
  tag: '任务一 · 例 2-1-1 · 图 2-1-5',
  title: '偏心轮匀速转动，求从动杆 AB 的运动规律',
  orig: '凸轮机构如图 2-1-5a 所示，偏心轮的半径为 r，绕转轴 O 匀速转动，角速度为 ω，转轴到轮心的偏心距 OC = a。试求从动杆 AB 的运动规律。',
  given: '偏心轮半径 r，偏心距 OC = a，角速度 ω（常量，顺时针）', ask: '从动杆 AB 的运动方程',
  kp: ['t21-2', 't21-7'],
  sum: ['从动杆的运动方程', '$x=acosωt+#sqrt{r^2-a^2sin^2ωt}$'],
  variants: [{
    phn: ['读题', '分析运动', '建坐标、找几何关系', '写运动方程'], ph: [0, 1, 2, 2, 3],
    kst: { 1: ['t21-7'], 2: ['t21-2'] },
    qz: { 1: ['用哪一点代表从动杆的运动？', ['A 点（杆与轮缘的接触点）', '轮心 C'], 0, 'C 属于偏心轮；从动杆做直线运动，杆上各点运动相同，取端点 A。'] },
    params: { phi: { label: '转角 φ = ωt', min: 0, max: 360, step: 1, val: 60, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'phi', speed: 60, mode: 'loop' }, tools: [animTool()],
    readout: P => { const p = P.phi * RAD, x = 0.4 * Math.cos(p) + Math.sqrt(1 - 0.16 * Math.sin(p) ** 2); return `取 a = 0.4r：φ = ${Math.round(P.phi)}°，$x_A$ = <b>${x.toFixed(3)} r</b>（在 0.6r～1.4r 之间往复）`; },
    svg(P) {
      const R = 110, e = 44, O = [220, 300], p = P.phi * RAD, C = [O[0] + e * Math.sin(p), O[1] - e * Math.cos(p)], xA = e * Math.cos(p) + Math.sqrt(R * R - e * e * Math.sin(p) ** 2), A = [O[0], O[1] - xA], Dd = [O[0], C[1]];
      let s = `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="${R}" class="body"/>` + D.rod([A, [A[0], A[1] - 130]]) + D.hatch(205, 40, 205, 110, 1) + D.hatch(235, 40, 235, 110, -1);
      s += D.ln(...O, ...C, 'ln') + D.fixed(...O) + D.pin(...C, { r: 3.5 }) + D.pin(...A, { r: 3.5 });
      s += D.couple(...C, 34, true, 'ω', { c: 'k', a1: 120, a2: 40, lp: [C[0] - 8, C[1] - 48] });
      s += D.txt(O[0] - 18, O[1] + 4, 'O') + D.txt(C[0] + 14, C[1] + 14, 'C') + D.txt(A[0] + 14, A[1] - 6, 'A') + D.txt(180, 80, 'B');
      s += D.g(D.arrow(O[0], O[1] + 30, O[0], 18, { c: 'ax', h: 9, w: 4, l: 'x', lp: [O[0] - 14, 24] }), { s: 2 });
      s += D.g(D.ln(...C, ...Dd, 'dsh h') + D.ln(...C, ...A, 'dsh h') + (Math.abs(C[0] - Dd[0]) > 10 && Math.abs(O[1] - Dd[1]) > 10 ? D.rt(...Dd, angOf([0, O[1] - Dd[1]]), angOf([C[0] - Dd[0], 0]), 8) : '') + D.txt(Dd[0] + (C[0] > O[0] ? -14 : 14), Dd[1] + 4, 'D') + (P.phi > 8 && P.phi < 352 ? D.arc(...O, 26, 90 - P.phi, 90, 'φ', { lo: 12 }) : ''), { s: 3 });
      s += D.g(D.txt(O[0] - 34, (O[1] + A[1]) / 2 + 5, 'x', 'pt') + D.ln(O[0] - 22, O[1], O[0] - 22, A[1], 'dsh r'), { s: 4 });
      return s;
    },
    steps: [
      ['读图', '偏心轮半径 r，绕 O 以匀角速度 ω 顺时针转动，偏心距 OC = a。从动杆 AB 只能沿铅直导轨移动，A 端始终压在轮缘上。'],
      ['分析运动', '从动杆 AB 做直线运动，杆上各点的运动相同，可用 A 点的运动表示。'],
      ['建立坐标', '以 O 为原点，x 轴沿从动杆铅直向上。A 点的坐标 $x_A$ 就是从动杆的运动方程。φ = ωt 为 OC 与 x 轴的夹角。'],
      ['几何关系', '过 C 作 x 轴的垂线，垂足为 D：$$OD=acosφ，CD=asinφ$$$$DA=#sqrt{r^2-CD^2}=#sqrt{r^2-a^2sin^2φ}$$'],
      ['运动方程', '$$x=OA=OD+DA=acosωt+#sqrt{r^2-a^2sin^2ωt}$$x 随 t 周期变化，从动杆在 $x=r-a$ 与 $x=r+a$ 之间往复运动。']
    ]
  }],
  write: [['解：从动杆 AB 做直线运动，用 A 点表示。以 O 为原点，x 轴铅直向上。'], ['过 C 作 x 轴的垂线，垂足为 D，由几何关系：'], '$x=OA=OD+DA=acosφ+#sqrt{r^2-CD^2}$', '$=acosωt+#sqrt{r^2-a^2sin^2ωt}$'],
  rd: ['杆上各点运动相同，取与轮缘接触的 A 点。', 'Rt△CDA 中斜边 CA = r。', 'CD = asinφ。', 'φ = ωt 代入。'],
  ans: '$x=acosωt+#sqrt{r^2-a^2sin^2ωt}$。',
  pit: ['CA 是轮的半径 r，不是 a。', '把动点放在一般位置写坐标，不要只看图示的特殊位置。']
});

/* ================= 例 2-1-2 椭圆规 ================= */
reg({
  id: 'e21-2', nav: '例2', short: '椭圆规 M 点', no: '例 2-1-2',
  tag: '任务一 · 例 2-1-2 · 图 2-1-6',
  title: '椭圆规上点 M 的运动方程、轨迹、速度和加速度',
  orig: '已知：椭圆规的曲柄 OC 可绕定轴 O 转动，其端点 C 与规尺 AB 中点以铰链相连接，而规尺 A、B 两端分别在相互垂直的滑槽中运动，如图 2-1-6 所示。OC = AC = BC = l，MC = a，φ = ωt。试求：规尺上点 M 的运动方程、运动轨迹、速度和加速度。',
  given: 'OC = AC = BC = l，MC = a，φ = ωt', ask: 'M 的运动方程、轨迹、速度和加速度',
  kp: ['t21-2', 't21-3'],
  sum: ['M 的运动方程、轨迹、速度、加速度', '$x=(l+a)cosωt$，$y=(l-a)sinωt$；椭圆；$v=ω#sqrt{l^2+a^2-2a#t{}lcos2ωt}$，$a=ω^2#sqrt{l^2+a^2+2a#t{}lcos2ωt}$'],
  variants: [{
    phn: ['读题', '选方法', '列运动方程', '求导', '检查'], ph: [0, 1, 2, 2, 3, 3],
    kst: { 1: ['t21-2'], 4: ['t21-3'] },
    qz: { 1: ['M 点的轨迹事先知道吗？', ['不知道，用直角坐标法', '是圆，用自然法'], 0, 'M 不在 AB 中点，轨迹要由运动方程求出。'] },
    params: { phi: { label: '转角 φ = ωt', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'phi', speed: 45, mode: 'loop' }, tools: [animTool()],
    readout: P => { const p = P.phi * RAD, l = 1, a = 0.4, v = Math.sqrt(l * l + a * a - 2 * a * l * Math.cos(2 * p)), A = Math.sqrt(l * l + a * a + 2 * a * l * Math.cos(2 * p)); return `取 a = 0.4l：φ = ${Math.round(P.phi)}°，v = <b>${v.toFixed(3)} lω</b>，a = <b>${A.toFixed(3)} lω²</b>`; },
    svg(P) {
      const K = 120, a = 0.4 * K, O = [260, 230], p = P.phi * RAD, c = Math.cos(p), sn = Math.sin(p);
      const A = [O[0] + 2 * K * c, O[1]], B = [O[0], O[1] - 2 * K * sn], C = [O[0] + K * c, O[1] - K * sn], M = [O[0] + (K + a) * c, O[1] - (K - a) * sn];
      let s = `<path d="M10,${O[1]} L510,${O[1]} M${O[0]},-20 L${O[0]},480" class="slot"/><path d="M10,${O[1]} L510,${O[1]} M${O[0]},-20 L${O[0]},480" class="slotI"/>`;
      s += `<ellipse cx="${O[0]}" cy="${O[1]}" rx="${K + a}" ry="${K - a}" class="trace"${at({ s: 3 })}/>`;
      s += `<rect x="${f(A[0] - 14)}" y="${O[1] - 9}" width="28" height="18" class="body"/><rect x="${O[0] - 9}" y="${f(B[1] - 14)}" width="18" height="28" class="body"/>`;
      s += D.rod([A, B]) + D.rod([O, C]) + D.pin(...O) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.pin(...C, { r: 4 });
      s += D.txt(O[0] - 16, O[1] + 24, 'O') + D.txt(A[0] + (c >= 0 ? 4 : -4), A[1] + 30, 'A') + D.txt(B[0] - 24, B[1] + 6, 'B') + D.txt(C[0] + 4, C[1] - 16, 'C') + D.txt(M[0] + 14, M[1] - 12, 'M');
      if (P.phi > 6 && P.phi < 354) s += D.arc(...O, 34, 0, P.phi, 'φ', { lo: 12 });
      s += D.g(D.ln(M[0], M[1], M[0], O[1], 'dsh h') + D.ln(M[0], M[1], O[0], M[1], 'dsh h'), { s: 2, u: 4 });
      const vx = -(K + a) * sn, vy = (K - a) * c;
      s += vec(M, vx, vy, 0.55, { c: 'r', s: 4, l: 'v' }) + vec(M, -(K + a) * c, -(K - a) * sn, 0.45, { c: 'u', s: 5, l: 'a' });
      s += dot(M, 5.5) + D.txt(530, O[1] + 4, 'x', 'pt') + D.txt(O[0] + 16, -8, 'y', 'pt');
      return s;
    },
    steps: [
      ['读图', 'OC = AC = BC = l，C 为规尺 AB 的中点，MC = a。曲柄 OC 以 φ = ωt 转动，A、B 分别在水平和铅直滑槽内滑动。'],
      ['选方法', 'M 的轨迹未知，用直角坐标法。以 O 为原点，两滑槽为 x、y 轴。'],
      ['运动方程', 'OC = AC，△OCA 为等腰三角形，∠CAO = φ。自 M 向两轴作垂线：$$x=(OC+CM)cosωt=(l+a)cosωt$$$$y=AM·sinωt=(l-a)sinωt$$'],
      ['轨迹方程', '消去 t：$$#frac{x^2}{(l+a)^2}+#frac{y^2}{(l-a)^2}=1$$轨迹是椭圆，半轴分别为 l + a 和 l − a。'],
      ['速度', '$$v_x=-(l+a)ωsinωt，v_y=(l-a)ωcosωt$$$$v=#sqrt{v_x^2+v_y^2}=ω#sqrt{l^2+a^2-2a#t{}lcos2ωt}$$'],
      ['加速度', '$$a_x=-(l+a)ω^2cosωt，a_y=-(l-a)ω^2sinωt$$$$a=ω^2#sqrt{l^2+a^2+2a#t{}lcos2ωt}$$$a_x=-ω^2x$，$a_y=-ω^2y$，加速度始终指向原点 O。']
    ]
  }],
  write: [['解：取坐标系 Oxy，M 的运动方程为'], '$x=(l+a)cosωt，y=(l-a)sinωt$', ['消去 t 得轨迹方程'], '$#frac{x^2}{(l+a)^2}+#frac{y^2}{(l-a)^2}=1$', '$v_x=-(l+a)ωsinωt，v_y=(l-a)ωcosωt$', '$v=ω#sqrt{l^2+a^2-2a#t{}lcos2ωt}$', '$a_x=-(l+a)ω^2cosωt，a_y=-(l-a)ω^2sinωt$', '$a=ω^2#sqrt{l^2+a^2+2a#t{}lcos2ωt}$'],
  rd: ['', 'OC + CM = l + a，AM = l − a。', '', '轨迹为椭圆。', '运动方程对 t 求一阶导数。', '用 $sin^2ωt=#frac{1-cos2ωt}{2}$ 化简。', '再求一次导数。', '方向：$a_x=-ω^2x$，$a_y=-ω^2y$，指向 O。'],
  ans: '$x=(l+a)cosωt$，$y=(l-a)sinωt$；轨迹为椭圆 $#frac{x^2}{(l+a)^2}+#frac{y^2}{(l-a)^2}=1$；$v=ω#sqrt{l^2+a^2-2a#t{}lcos2ωt}$；$a=ω^2#sqrt{l^2+a^2+2a#t{}lcos2ωt}$，指向 O。',
  pit: ['y 坐标用 AM = l − a 乘 sinωt，不是 CM。', '求速度、加速度要对 t 求导，ω 会乘出来。']
});

/* ================= 例 2-1-3 小环 ================= */
reg({
  id: 'e21-3', nav: '例3', short: '圆圈上的小环', no: '例 2-1-3',
  tag: '任务一 · 例 2-1-3 · 图 2-1-12',
  title: '细杆转动带动圆圈上的小环，求小环的速度与加速度',
  orig: '细杆 $O_1A$ 绕轴 $O_1$ 以 φ = ωt 的规律运动（ω = 常数），杆上套有小环 M，小环 M 同时又套在半径为 R 的固定圆圈上，如图 2-1-12 所示。试求小环 M 的速度与加速度。',
  given: 'φ = ωt（ω 为常数），固定圆圈半径 R，$O_1$ 在圆周上', ask: '小环 M 的速度与加速度',
  kp: ['t21-4', 't21-6', 't21-7'],
  sum: ['小环 M 的速度和加速度', 'v = 2Rω，$a_τ=0$，$a=a_n=4Rω^2$（指向圆心 O）'],
  variants: [{
    phn: ['读题', '分析运动', '列运动方程', '求速度、加速度'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t21-4'], 4: ['t21-6', 't21-7'] },
    qz: { 2: ['杆转过 φ 时，M 绕圆心 O 转过多少？', ['2φ', 'φ', 'φ/2'], 0, 'φ 是圆周角，同弧所对的圆心角是它的 2 倍。'] },
    params: { phi: { label: '转角 φ = ωt', min: 0, max: 80, step: 0.5, val: 25, fmt: v => v.toFixed(1) + '°' } },
    anim: { k: 'phi', speed: 15, mode: 'bounce' }, tools: [animTool()],
    readout: P => `φ = ${P.phi.toFixed(1)}°，∠$M_0OM$ = 2φ = ${(2 * P.phi).toFixed(1)}°；v = <b>2Rω</b>，a = <b>4Rω²</b>，大小不变`,
    svg(P) {
      const R = 130, O = [300, 220], O1 = [O[0] - R, O[1]], M = pol(...O, R, 2 * P.phi), A = pol(...O1, 2 * R * Math.cos(P.phi * RAD) + 70, P.phi), M0 = [O[0] + R, O[1]];
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="rope" style="stroke-width:5"/>` + D.ln(O1[0] - 30, O1[1], O[0] + R + 50, O[1], 'dd');
      s += D.rod([O1, A]) + `<circle cx="${f(M[0])}" cy="${f(M[1])}" r="8" class="body"/>` + D.wall(O1[0] - 8, O1[1] - 30, O1[1] + 30, 1) + D.pin(...O1) + D.pin(...O, { r: 3 }) + D.hatch(O[0] - 30, O[1] + R + 4, O[0] + 30, O[1] + R + 4, 1);
      if (P.phi > 3) s += D.arc(...O1, 60, 0, P.phi, 'φ', { lo: 12 });
      s += D.txt(O1[0] + 20, O1[1] + 24, 'O_1') + D.txt(O[0] - 2, O[1] + 26, 'O') + D.txt(...pol(...M, 22, 2 * P.phi + 50), 'M') + D.txt(A[0] + 12, A[1] - 6, 'A') + D.txt(M0[0] + 16, M0[1] + 22, 'M_0') + D.ln(...O, ...pol(...O, R, -55), 'dsh') + D.txt(...pol(...pol(...O, R * 0.55, -55), 14, 35), 'R');
      s += D.g(D.ln(...O, ...M, 'dsh h') + (P.phi > 2 ? D.arc(...O, 40, 0, 2 * P.phi, '2φ', { lo: 16, c: 'r' }) : ''), { s: 2 });
      if (P.phi > 1) s += `<path d="M${M0} A${R},${R} 0 0 0 ${f(M[0])},${f(M[1])}" class="trace" style="stroke-width:4"${at({ s: 2 })}/>`;
      s += D.af(...M, 80, 2 * P.phi + 90, { c: 'r', s: 3, g: 8, l: 'v' }) + D.af(...M, 64, 2 * P.phi + 180, { c: 'u', s: 4, g: 8, l: 'a_n', lp: pol(...pol(...M, 60, 2 * P.phi + 180), 18, 2 * P.phi + 90) });
      return s;
    },
    steps: [
      ['读图', '细杆 $O_1A$ 绕 $O_1$ 转动，φ = ωt，ω 为常数。小环 M 同时套在杆上和半径为 R 的固定圆圈上，$O_1$ 在圆周上。'],
      ['分析运动', '小环沿固定圆圈运动，轨迹已知，用自然法。'],
      ['运动方程', 't = 0 时小环在 $M_0$，取为弧坐标原点。φ 是圆周角，同弧所对圆心角 ∠$M_0OM$ = 2φ：$$s=R·2φ=2Rωt$$'],
      ['速度', '$$v=#frac{ds}{dt}=2Rω$$v 为常量，小环做匀速圆周运动。'],
      ['加速度', '$$a_τ=#frac{dv}{dt}=0，a_n=#frac{v^2}{ρ}=#frac{(2Rω)^2}{R}=4Rω^2$$a 沿半径 MO 指向圆心 O。']
    ]
  }],
  write: [['解：小环轨迹为已知圆，用自然法。以 $M_0$ 为弧坐标原点，'], '$s=R·2φ=2Rωt$', '$v=#frac{ds}{dt}=2Rω$', '$a_τ=#frac{dv}{dt}=0，a_n=#frac{v^2}{R}=4Rω^2$', ['答：v = 2Rω，沿圆周切线；a = $a_n$ = 4Rω²，指向圆心 O。']],
  rd: ['', '圆心角是圆周角的 2 倍。', '', '匀速圆周运动只有法向加速度。', ''],
  ans: 'v = 2Rω；$a_τ=0$，$a=a_n=4Rω^2$，指向圆心 O。',
  pit: ['M 绕 O 转过 2φ，不是 φ。', 'ρ 是固定圆圈的半径 R，不是 $O_1M$。']
});

/* ================= 思考与练习 1～8 ================= */
const TH = (o) => reg(Object.assign({ think: 1, given: '', ask: '回答' }, o));
TH({
  id: 'p21-1', nav: '1', short: '三种描述方法', tag: 'P104 · 第 1 题 · 思考题',
  title: '描述动点的运动有几种方法？比较各种方法的特点。', orig: '描述动点的运动有几种方法？试比较各种方法的特点。', kp: ['t21-1', 't21-2', 't21-4'],
  sum: ['描述点的运动的方法', '矢量法、直角坐标法、自然法'],
  variants: [{ kst: { 0: ['t21-4'] }, qz: { 0: ['轨迹已知时，计算宜用哪种方法？', ['自然法', '直角坐标法', '矢量法'], 0, '轨迹已知时，弧坐标直接确定位置，速度、加速度沿切向和法向分解，计算简便。'] },
    steps: [['解答', '三种：矢量法、直角坐标法、自然法。<br>矢量法：$' + bv('r') + '=' + bv('r') + '(t)$，形式简洁，用于理论推导。<br>直角坐标法：$x=f_1(t)$，$y=f_2(t)$，用投影计算，适合轨迹未知的情况。<br>自然法：$s=f(t)$，速度沿切线，加速度分为切向和法向，适合轨迹已知的情况。']] }],
  write: [['答：有矢量法、直角坐标法和自然法三种。矢量法形式简洁，用于理论推导；直角坐标法用坐标及其导数计算，适用于轨迹未知的情况；自然法以弧坐标描述，物理意义明确，适用于轨迹已知的情况。']],
  ans: '矢量法用于推导；轨迹未知用直角坐标法；轨迹已知用自然法。', pit: []
});
TH({
  id: 'p21-2', nav: '2', short: '两个导数的区别', tag: 'P104 · 第 2 题 · 思考题',
  title: `$#frac{d${bv('v')}}{dt}$ 和 $#frac{dv}{dt}$ 有何不同？各自的物理意义是什么？`, orig: `$#frac{d${bv('v')}}{dt}$ 和 $#frac{dv}{dt}$ 有何不同？各自的物理意义是什么？`, kp: ['t21-1', 't21-6'],
  sum: ['$#frac{d' + bv('v') + '}{dt}$ 与 $#frac{dv}{dt}$', '前者是全加速度矢量，后者是切向加速度 $a_τ$'],
  variants: [{ kst: { 0: ['t21-6'] }, qz: { 0: ['$#frac{dv}{dt}$（v 为速度的代数值）表示什么？', ['切向加速度 $a_τ$', '全加速度 a'], 0, 'v 是代数量，只反映速度大小，对时间求导得 $a_τ$。'] },
    steps: [['解答', `$#frac{d${bv('v')}}{dt}$ 是速度矢量对时间的导数，即全加速度 $${bv('a')}$，反映速度大小和方向两方面的变化。<br>$#frac{dv}{dt}$ 是速度代数值对时间的导数，即切向加速度 $a_τ$，只反映速度大小的变化。`]] }],
  write: [[`答：$#frac{d${bv('v')}}{dt}$ 是全加速度，反映速度大小和方向的变化；$#frac{dv}{dt}=a_τ$ 是切向加速度的代数值，只反映速度大小的变化。只有直线运动时两者大小相等。`]],
  ans: `$#frac{d${bv('v')}}{dt}=${bv('a')}$（全加速度）；$#frac{dv}{dt}=a_τ$（切向加速度）。`, pit: []
});
TH({
  id: 'p21-3', nav: '3', short: 'v = 0 时 a 是否为零', tag: 'P104 · 第 3 题 · 思考题',
  title: '点在运动时，若某瞬时速度 v = 0，该瞬时加速度是否必为零？', orig: '点在运动时，若某瞬时速度 v = 0，该瞬时加速度是否必为零？', kp: ['t21-6'],
  sum: ['v = 0 时 a 是否为零', '不一定；$a_n=0$，但 $a_τ$ 可不为零'],
  variants: [{ kst: { 0: ['t21-6'] }, qz: { 0: ['某瞬时 v = 0，该瞬时 a 是否一定为零？', ['不一定', '一定为零'], 0, ''] },
    steps: [['解答', '不一定。v = 0 时 $a_n=#frac{v^2}{ρ}=0$，但 $a_τ=#frac{dv}{dt}$ 可以不为零。例如竖直上抛的物体在最高点 v = 0，a = g；单摆摆到最高位置时 v = 0，$a=a_τ≠0$。']] }],
  write: [['答：不一定。v = 0 时法向加速度为零，但切向加速度 $a_τ=#frac{dv}{dt}$ 可以不为零，如竖直上抛物体在最高点 v = 0，a = g。']],
  ans: '不一定。此瞬时 $a_n=0$，a 只有切向分量，可以不为零。', pit: []
});
TH({
  id: 'p21-4', nav: '4', short: '切向和法向加速度', tag: 'P104 · 第 4 题 · 思考题',
  title: '自然法中切向加速度、法向加速度的大小和方向如何表示？物理意义是什么？', orig: '自然法的切向加速度、法向加速度的大小和方向如何表示？它们的物理意义是什么？', kp: ['t21-6', 't21-5'],
  sum: ['$a_τ$、$a_n$ 的表示和意义', '$a_τ=#frac{dv}{dt}$ 沿切线，反映速度大小变化；$a_n=#frac{v^2}{ρ}$ 指向曲率中心，反映速度方向变化'],
  variants: [{ kst: { 0: ['t21-6'] }, qz: { 0: ['法向加速度反映速度的什么变化？', ['方向的变化', '大小的变化'], 0, ''] },
    steps: [['解答', '$a_τ=#frac{dv}{dt}=#frac{d^2s}{dt^2}$，沿轨迹切线，为正指向弧坐标正向，为负指向负向；反映速度大小的变化。<br>$a_n=#frac{v^2}{ρ}$，沿法线恒指向曲率中心；反映速度方向的变化。']] }],
  write: [['答：$a_τ=#frac{dv}{dt}$，沿切线方向，正负表示指向，反映速度大小随时间的变化率；$a_n=#frac{v^2}{ρ}$，沿法线指向曲率中心，反映速度方向随时间的变化率。']],
  ans: '$a_τ=#frac{dv}{dt}$（沿切线，速度大小的变化）；$a_n=#frac{v^2}{ρ}$（指向曲率中心，速度方向的变化）。', pit: []
});
TH({
  id: 'p21-5', nav: '5', short: '由 aτ、an 判断运动', tag: 'P104 · 第 5 题 · 思考题',
  title: '$a_τ$、$a_n$ 为零或不为零的四种组合，动点分别做何种运动？', orig: '$a_τ=0$，$a_n=0$；$a_τ=0$，$a_n≠0$；$a_τ≠0$，$a_n=0$；$a_τ≠0$，$a_n≠0$，动点分别做何性质的运动？', kp: ['t21-6', 't21-7'],
  sum: ['四种组合对应的运动', '匀速直线；匀速曲线；变速直线；变速曲线'],
  variants: [{ kst: { 0: ['t21-7'] }, qz: { 0: ['$a_τ=0$，$a_n≠0$ 时点做什么运动？', ['匀速曲线运动', '变速直线运动', '匀速直线运动'], 0, '$a_τ=0$，速度大小不变；$a_n≠0$，速度方向改变。'] },
    steps: [['解答', '$a_τ=0$，$a_n=0$：匀速直线运动。<br>$a_τ=0$，$a_n≠0$：匀速曲线运动。<br>$a_τ≠0$，$a_n=0$：变速直线运动（若只在某瞬时 $a_n=0$，也可能是曲线运动经过拐点）。<br>$a_τ≠0$，$a_n≠0$：变速曲线运动。']] }],
  write: [['答：（1）匀速直线运动；（2）匀速曲线运动；（3）变速直线运动；（4）变速曲线运动。']],
  ans: '匀速直线；匀速曲线；变速直线；变速曲线。', pit: ['$a_τ$ 管速度大小，$a_n$ 管速度方向。']
});

/* ---------- 第 6 题 螺线 ---------- */
const SPI = arcC(u => { const th = 7.2 * u, r = 150 - 18 * th, a0 = 200 * RAD + th; return [230 + r * Math.cos(a0), 190 + r * Math.sin(a0)]; });
reg({
  id: 'p21-6', nav: '6', short: '沿螺线向内运动', think: 1,
  tag: 'P104 · 第 6 题 · 图 2-1-14', title: '点沿螺线自外向内运动，s = kt，加速度和快慢怎样变化？',
  orig: '如图 2-1-14 所示，点沿螺旋线自外向内运动，其运动方程为 s = kt（k 为常数），问此点的加速度是越来越大，还是越来越小？此点是越跑越快，还是越跑越慢？',
  given: 's = kt，k 为常数；自外向内', ask: '加速度的变化；速度的变化', kp: ['t21-6', 't21-5'],
  sum: ['螺线上的点', '速率不变；加速度越来越大'],
  variants: [{
    kst: { 0: ['t21-4'], 1: ['t21-6'] },
    qz: { 0: ['点越跑越快还是越跑越慢？', ['速率不变', '越跑越快', '越跑越慢'], 0, '$v=#frac{ds}{dt}=k$，为常量。'], 1: ['加速度越来越大还是越来越小？', ['越来越大', '越来越小'], 0, '自外向内曲率半径 ρ 减小，$a_n=#frac{k^2}{ρ}$ 增大。'] },
    params: { u: { label: '沿螺线走过的路程', min: 0.02, max: 0.9, step: 0.002, val: 0.3, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 'u', speed: 0.12, mode: 'loop' }, tools: [animTool()],
    readout: P => { const L = SPI.tot * P.u, c = circ3(SPI.at(L - 4).p, SPI.at(L).p, SPI.at(L + 4).p); return `取 k = 1 m/s，图中 1 m = 50 px：v = <b>1 m/s</b> 不变；ρ = ${(c.r / 50).toFixed(2)} m，a = $a_n=#frac{k^2}{ρ}$ = <b>${(50 / c.r).toFixed(2)} m/s²</b>`; },
    svg(P) {
      const L = SPI.tot * P.u, M = SPI.at(L), c = circ3(SPI.at(L - 4).p, M.p, SPI.at(L + 4).p), nd = angOf([c.c[0] - M.p[0], c.c[1] - M.p[1]]);
      let s = `<path d="${path(SPI.P)}" class="ln"/>` + D.af(...M.p, 60, M.d, { c: 'r', g: 0, l: 'v', s: 0 }) + D.af(...M.p, Math.min(110, 5000 / c.r), nd, { c: 'u', g: 0, l: 'a', s: 1 });
      s += D.g(`<circle cx="${f(c.c[0])}" cy="${f(c.c[1])}" r="${f(c.r)}" class="dsh"/>`, { s: 1 }) + dot(M.p, 6) + D.txt(M.p[0] + 4, M.p[1] - 16, 'M');
      return s;
    },
    steps: [['速度', '$v=#frac{ds}{dt}=k$，速度大小不变，点既不越跑越快，也不越跑越慢。'], ['加速度', '$a_τ=#frac{dv}{dt}=0$，$a=a_n=#frac{v^2}{ρ}=#frac{k^2}{ρ}$。自外向内运动时曲率半径 ρ 越来越小，加速度越来越大。']]
  }],
  write: [['答：$v=#frac{ds}{dt}=k$ 为常量，点的速率不变；$a_τ=0$，$a=a_n=#frac{k^2}{ρ}$，ρ 越来越小，所以加速度越来越大。']],
  ans: '速率不变（v = k）；加速度 $a=#frac{k^2}{ρ}$ 越来越大。', pit: ['速率不变不等于加速度为零，曲线运动有 $a_n$。']
});

/* ---------- 第 7 题 画加速度方向 ---------- */
const C7 = x => 160 - 70 * Math.sin(Math.PI * (x - 40) / 260);
reg({
  id: 'p21-7', nav: '7', short: '画加速度方向', think: 1,
  tag: 'P104 · 第 7 题 · 图 2-1-15', title: '点做曲线运动，画出三种情况下加速度的方向',
  orig: '点做曲线运动，试就下列三种情况画出其加速度的方向（图 2-1-15）：（1）点 $M_1$ 做匀速运动；（2）点 $M_2$ 做加速运动，点 $M_2$ 为拐点；（3）点 $M_3$ 做减速运动。',
  given: '$M_1$ 匀速；$M_2$ 加速且为拐点；$M_3$ 减速', ask: '各点加速度的方向', kp: ['t21-6', 't21-5', 't21-7'],
  sum: ['三点加速度方向', '$M_1$：沿法线指向凹侧；$M_2$：沿切线与 v 同向；$M_3$：指向凹侧且切向分量与 v 反向'],
  variants: [{
    kst: { 0: ['t21-6'] },
    qz: { 2: ['拐点处 $a_n$ 等于多少？', ['0', '$#frac{v^2}{ρ}$，不为零'], 0, '拐点处曲率为零，ρ = ∞，$a_n=0$。'] },
    svg() {
      const pts = []; for (let x = 40; x <= 440; x += 4) pts.push([x, C7(x)]);
      const tan = x => { const k = -70 * Math.PI / 260 * Math.cos(Math.PI * (x - 40) / 260); return angOf([1, -k]); };
      let s = `<path d="${path(pts)}" class="ln"/>`;
      const P1 = [110, C7(110)], P2 = [300, C7(300)], P3 = [400, C7(400)], d1 = tan(110), d2 = tan(300), d3 = tan(400);
      s += D.af(...P1, 56, d1, { c: 'r', g: 0, l: 'v_1' }) + D.af(...P2, 56, d2, { c: 'r', g: 0, l: 'v_2', lp: pol(...pol(...P2, 66, d2), 16, d2 + 90) }) + D.af(...P3, 50, d3, { c: 'r', g: 0, l: 'v_3', lp: pol(...pol(...P3, 60, d3), 14, d3 - 90) });
      s += [P1, P2, P3].map(p => dot(p, 5)).join('') + D.txt(P1[0] - 24, P1[1] - 10, 'M_1') + D.txt(P2[0] - 22, P2[1] - 6, 'M_2') + D.txt(P3[0] + 4, P3[1] + 28, 'M_3');
      s += D.af(...P1, 54, d1 - 90, { c: 'u', s: 1, g: 0, l: 'a_1', lp: pol(...pol(...P1, 54, d1 - 90), 18, d1) });
      s += D.af(...P2, 70, d2, { c: 'u', s: 2, g: 0, l: 'a_2', lp: pol(...pol(...P2, 80, d2), 16, d2 - 90) });
      const ta = pol(...P3, 30, d3 + 180), na = pol(...P3, 44, d3 + 90);
      s += D.g(D.arrow(...P3, ...ta, { c: 'g', dash: 1, h: 10, l: 'a_{τ}', lp: [ta[0] - 14, ta[1] + 14] }) + D.arrow(...P3, ...na, { c: 'g', dash: 1, h: 10, l: 'a_n', lp: pol(...pol(...na, 18, d3), 4, d3 + 90) }) + D.arrow(...P3, ta[0] + na[0] - P3[0], ta[1] + na[1] - P3[1], { c: 'u', l: 'a_3' }), { s: 3 });
      return s;
    },
    steps: [
      ['判断依据', '$a_τ$ 与 v 同向为加速、反向为减速，匀速时 $a_τ=0$；$a_n=#frac{v^2}{ρ}$ 沿法线指向曲线凹侧，拐点处 ρ = ∞，$a_n=0$。'],
      ['$M_1$ 匀速', '$a_τ=0$，$a=a_n$，沿法线指向曲线凹的一侧。'],
      ['$M_2$ 加速、拐点', '拐点处 $a_n=0$；加速运动 $a_τ$ 与 v 同向。a 沿切线，与 $v_2$ 同向。'],
      ['$M_3$ 减速', '$a_τ$ 与 $v_3$ 反向，$a_n$ 指向凹侧。a 为两者的矢量和，指向凹侧并偏向 $v_3$ 的反方向。']
    ]
  }],
  write: [['答：（1）$M_1$：a 沿法线指向轨迹凹侧；（2）$M_2$：a 沿切线，与 $v_2$ 同向；（3）$M_3$：a 指向轨迹凹侧，且与 $v_3$ 成钝角。']],
  ans: '$M_1$：指向凹侧的法线方向；$M_2$：沿切线与 v 同向；$M_3$：指向凹侧，与 v 成钝角。', pit: ['拐点处没有法向加速度。']
});

/* ---------- 第 8 题 判断加速、减速、不可能 ---------- */
const C8 = (() => {
  const K = [[60, 290], [62, 200], [100, 140], [140, 126], [200, 118], [265, 142], [330, 222], [400, 285], [470, 302], [560, 292], [620, 255], [680, 165], [730, 118], [820, 82]].map(([x, y]) => [40 + (x - 60) * 0.6, 40 + (y - 70) * 1.3]);
  const cr = (p0, p1, p2, p3, t) => [0, 1].map(i => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t * t * t));
  const pts = [];
  for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < 12; j++) pts.push(cr(K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)], j / 12));
  pts.push(K[K.length - 1]);
  const near = q => { let b = 0; pts.forEach((p, i) => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(pts[b][0] - q[0], pts[b][1] - q[1])) b = i; }); return b; };
  const tan = q => { const i = near(q), a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return angOf([b[0] - a[0], b[1] - a[1]]); };
  return { pts, tan, K };
})();
reg({
  id: 'p21-8', nav: '8', short: '加速、减速还是不可能', think: 1,
  tag: 'P104 · 第 8 题 · 图 2-1-16', title: '判断图中哪些是加速运动、减速运动，哪些不可能出现',
  orig: '试指出图 2-1-16 中所表明的点做曲线运动时，哪些是加速运动？哪些是减速运动？哪些是不可能出现的运动？E 点为拐点。',
  given: '图中各点的 v、a 方向；A、F 处 v = 0；E 为拐点', ask: '加速、减速、不可能的运动', kp: ['t21-6', 't21-5'],
  sum: ['图 2-1-16 各点', '加速：A、B；不可能：C、D、E、F；图中没有减速运动'],
  variants: [{
    kst: { 0: ['t21-6'] },
    qz: { 0: ['v ≠ 0 的曲线运动中，加速度能否指向曲线凸的一侧？', ['不能', '能'], 0, '$a_n=#frac{v^2}{ρ}$ 恒指向曲率中心，即曲线凹侧。'], 3: ['D 处 v ≠ 0，加速度只沿切线，可能吗？', ['不可能', '可能'], 0, 'D 处曲率不为零，$a_n=#frac{v^2}{ρ}≠0$。'] },
    svg() {
      const K = C8.K, A = K[0], B = K[3], C = K[5], Dd = K[8], E = K[10], F = K[12], tA = C8.tan(A), tB = C8.tan(B), tC = C8.tan(C), tD = C8.tan(Dd), tE = C8.tan(E), tF = C8.tan(F);
      let s = `<path d="${path(C8.pts)}" class="ln"/>` + [A, B, C, Dd, E, F].map(p => dot(p, 4.5)).join('');
      s += D.af(...A, 50, 90, { c: 'u', g: 0, l: 'a_1', lp: [A[0] - 20, A[1] - 40] }) + D.note(A[0] + 8, A[1] + 22, 'v₁ = 0', { a: 'start' });
      s += D.af(...B, 60, tB, { c: 'r', g: 0, l: 'v_2' }) + D.af(...B, 56, tB - 65, { c: 'u', g: 0, l: 'a_2', lp: pol(...pol(...B, 56, tB - 65), 16, tB - 155) });
      s += D.af(...C, 56, tC, { c: 'r', g: 0, l: 'v_3', lp: pol(...pol(...C, 60, tC), 16, tC - 90) }) + D.af(...C, 60, tC + 28, { c: 'u', g: 0, l: 'a_3' });
      s += D.af(...Dd, 70, tD, { c: 'r', g: 0, l: 'v_4', lp: [Dd[0] + 70, Dd[1] + 24] }) + D.af(...Dd, 70, tD + 180, { c: 'u', g: 0, l: 'a_4', lp: [Dd[0] - 70, Dd[1] + 24] });
      s += D.af(...E, 60, tE, { c: 'r', g: 0, l: 'v_5', lp: pol(...pol(...E, 64, tE), 16, tE - 90) }) + D.af(...E, 70, 180, { c: 'u', g: 0, l: 'a_5', lp: [E[0] - 64, E[1] - 12] });
      s += D.af(...F, 56, tF - 95, { c: 'u', g: 0, l: 'a_6', lp: pol(...pol(...F, 60, tF - 95), 18, tF - 5) }) + D.note(F[0] + 16, F[1] - 6, 'v₆ = 0', { a: 'start' });
      s += D.txt(A[0] - 16, A[1] + 6, 'A') + D.txt(B[0] - 12, B[1] - 14, 'B') + D.txt(C[0] + 16, C[1] - 4, 'C') + D.txt(Dd[0], Dd[1] - 14, 'D') + D.txt(E[0] + 18, E[1] + 12, 'E') + D.txt(F[0] - 16, F[1] - 10, 'F');
      const ring = (p, st, u) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="22" class="focus"${at({ s: st, u })}/>`;
      s += ring(A, 1, 2) + ring(B, 1, 2) + ring(C, 2, 3) + ring(Dd, 3, 4) + ring(E, 4, 5) + ring(F, 4, 5);
      return s;
    },
    steps: [
      ['判断依据', '$a_τ$ 与 v 同向为加速，反向为减速；$a_n$ 恒指向曲线凹侧。v = 0 或拐点处 $a_n=0$，a 只能沿切线。'],
      ['A、B', 'A：$v_1=0$，$a_1$ 沿切线，点由静止开始加速。B：$a_2$ 指向凹侧，与 $v_2$ 成锐角，加速运动。'],
      ['C', 'C 处曲线向下弯，凹侧在切线下方。$a_3$ 偏向切线上方，指向凸侧，不可能。'],
      ['D', 'D 处曲率不为零，$v_4≠0$，$a_n=#frac{v_4^2}{ρ}≠0$，a 必有指向凹侧的分量。$a_4$ 只沿切线，不可能。'],
      ['E、F', 'E 为拐点，$a_n=0$，a 应沿切线，$a_5$ 不沿切线，不可能。F 处 $v_6=0$，$a_n=0$，$a_6$ 不沿切线，不可能。']
    ]
  }],
  write: [['答：A、B 两点为加速运动；C、D、E、F 四点的运动不可能出现；图中没有减速运动的点。']],
  ans: '加速运动：A、B；不可能：C（a 指向凸侧）、D（缺法向分量）、E（拐点处 a 不沿切线）、F（v = 0 时 a 不沿切线）；没有减速运动。',
  pit: ['v = 0 或拐点处 $a_n=0$，加速度只能沿切线。']
});

/* ---------- 第 9 题 直线运动 ---------- */
const S9 = t => t ** 3 - 12 * t + 2;
reg({
  id: 'p21-9', nav: '9', short: '直线运动位移和路程',
  tag: 'P104 · 第 9 题', title: '已知直线运动方程 s = t³ − 12t + 2，求位移、路程、速度、加速度',
  orig: '已知点做直线运动，其运动方程 $s=t^3-12t+2$（s 单位为 m，t 单位为 s）。试求：最初 3 s 内的位移；改变运动方向的时刻和所在位置；最初 3 s 内经过的路程；t = 3 s 时的速度和加速度；点在哪段时间内做加速运动？哪段时间内做减速运动？',
  given: '$s=t^3-12t+2$（m）', ask: '位移、换向时刻与位置、路程、$v_3$、$a_3$、加速和减速的时间段',
  kp: ['t21-4', 't21-6', 't21-7'],
  sum: ['直线运动 $s=t^3-12t+2$', 'Δs = −9 m；t = 2 s，s = −14 m；路程 23 m；$v_3$ = 15 m/s，$a_3$ = 18 m/s²；0～2 s 减速，t > 2 s 加速'],
  variants: [{
    phn: ['读题', '求导', '代入计算', '判断'], ph: [0, 1, 2, 2, 2, 2, 3],
    kst: { 1: ['t21-4'], 6: ['t21-6'] },
    qz: { 4: ['最初 3 s 的路程是否等于位移的大小 9 m？', ['不等，要分段计算', '相等'], 0, 't = 2 s 时运动方向改变，前后两段要分别计算。'], 6: ['0～2 s 内 v < 0、a > 0，点做什么运动？', ['减速运动', '加速运动'], 0, 'v 与 a 异号，速度的绝对值减小。'] },
    params: { t: { label: '时间 t', min: 0, max: 3.5, step: 0.01, val: 1, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 0.7, mode: 'bounce' }, tools: [animTool()],
    set: { 2: { t: 3 }, 3: { t: 2 }, 5: { t: 3 } },
    readout: P => { const v = 3 * P.t * P.t - 12, a = 6 * P.t; return `s = <b>${S9(P.t).toFixed(2)} m</b>，v = $3t^2-12$ = <b>${v.toFixed(2)} m/s</b>，a = 6t = <b>${a.toFixed(2)} m/s²</b>，${Math.abs(v) < 0.05 ? '换向瞬时' : v * a > 0 ? '加速' : '减速'}`; },
    svg(P) {
      const K = 22, X = s => 370 + s * K, y = 200, M = [X(S9(P.t)), y], v = 3 * P.t * P.t - 12, a = 6 * P.t;
      let s = D.arrow(20, y, 470, y, { c: 'ax', h: 9, w: 4, l: 's', lp: [470, y + 22] });
      for (let k = -14; k <= 4; k += 2) s += D.ln(X(k), y - 4, X(k), y + 4, 'ln') + ((k + 14) % 4 === 0 ? D.note(X(k), y + 22, String(k).replace('-', '−')) : '');
      s += D.g(`<path d="M${X(2)},120 L${X(-14)},120" class="trace" style="stroke-width:3"/><path d="M${X(-14)},136 L${X(-7)},136" class="trace" style="stroke-width:3"/>` + D.note((X(2) + X(-14)) / 2, 112, '0～2 s：16 m') + D.note(X(-10.5), 154, '2～3 s：7 m'), { s: 4 });
      s += D.g(D.ln(X(2), y - 40, X(2), y + 40, 'dsh') + D.ln(X(-7), y - 40, X(-7), y + 40, 'dsh') + D.dim(X(2), y - 60, X(-7), y - 60, 'Δs = −9 m', { off: 14 }), { s: 2, u: 4 });
      if (Math.abs(v) > 0.2) s += D.af(...M, Math.min(140, Math.abs(v) * 7), v > 0 ? 0 : 180, { c: 'r', g: 8, l: 'v', lp: [M[0] + (v > 0 ? 1 : -1) * (Math.min(140, Math.abs(v) * 7) + 18), y - 26] });
      if (a > 0.2) s += D.ln(M[0], y + 8, M[0], y + 46, 'dsh') + D.af(M[0], y + 46, Math.min(140, a * 6), 0, { c: 'u', g: 0, l: 'a', lp: [M[0] + Math.min(140, a * 6) + 14, y + 52] });
      s += dot(M, 7) + D.txt(M[0], y - 16, 'M');
      return s;
    },
    steps: [
      ['读题', '点沿直线运动，$s=t^3-12t+2$，s 以 m 计，t 以 s 计。'],
      ['速度和加速度', '$$v=#frac{ds}{dt}=3t^2-12，a=#frac{dv}{dt}=6t$$'],
      ['最初 3 s 内的位移', '$s_0$ = 2 m，$s_3$ = 27 − 36 + 2 = −7 m：$$Δs=s_3-s_0=-9 #t{m}$$'],
      ['改变运动方向', 'v = 0 时换向：$3t^2-12=0$，t = 2 s，$$s_2=8-24+2=-14 #t{m}$$'],
      ['最初 3 s 内的路程', '0～2 s 向负向走 |−14 − 2| = 16 m，2～3 s 向正向走 |−7 − (−14)| = 7 m：$$路程=16+7=23 #t{m}$$'],
      ['t = 3 s 时', '$$v_3=3*9-12=15 #t{m/s}，a_3=6*3=18 #t{m/s²}$$'],
      ['加速与减速', '0 ≤ t < 2 s：v < 0，a > 0，异号，减速运动。t > 2 s：v > 0，a > 0，同号，加速运动。']
    ]
  }],
  write: ['$v=#frac{ds}{dt}=3t^2-12，a=#frac{dv}{dt}=6t$', '$Δs=s_3-s_0=-7-2=-9 #t{m}$', '$v=0：t=2 #t{s}，s_2=-14 #t{m}$', '$路程=|s_2-s_0|+|s_3-s_2|=16+7=23 #t{m}$', '$v_3=15 #t{m/s}，a_3=18 #t{m/s²}$', ['0～2 s 内 v、a 异号，减速运动；t > 2 s 后 v、a 同号，加速运动。']],
  rd: ['直线运动 $a_n=0$，$a=a_τ=#frac{dv}{dt}$。', '位移只看始末位置。', '速度为零的时刻运动方向改变。', '路程按换向点分段累加。', '', '判断加减速看 v 与 a 是否同号。'],
  ans: 'Δs = −9 m；t = 2 s 时换向，位于 s = −14 m；路程 23 m；$v_3$ = 15 m/s，$a_3$ = 18 m/s²；0 ≤ t < 2 s 减速，t > 2 s 加速。',
  pit: ['路程不等于位移的大小，要在换向点分段。', 'a > 0 不一定是加速，要看 v 的符号。']
});

/* ---------- 第 10 题 雷达跟踪火箭 ---------- */
reg({
  id: 'p21-10', nav: '10', short: '雷达跟踪火箭',
  tag: 'P104 · 第 10 题 · 图 2-1-17', title: '雷达测得 θ = kt，求火箭的运动方程、速度和加速度',
  orig: '如图 2-1-17 所示，雷达在距火箭发射台 b 处，观察铅垂上升的火箭发射，测得 θ 角的规律为 θ = kt（k 为常数）。试写出火箭的运动方程并计算 θ = π/6 和 θ = π/3 时火箭的速度和加速度。',
  given: '雷达到发射台距离 b，θ = kt', ask: '火箭的运动方程；θ = π/6、π/3 时的 v、a', kp: ['t21-2', 't21-3'],
  sum: ['火箭的运动方程和速度、加速度', '$y=btankt$；θ = π/6：$v=#frac{4}{3}bk$，$a=#frac{8#sqrt{3}}{9}bk^2$；θ = π/3：v = 4bk，$a=8#sqrt{3}bk^2$'],
  variants: [{
    phn: ['读题', '列运动方程', '求导', '代入计算'], ph: [0, 1, 2, 2, 3, 3],
    kst: { 1: ['t21-2'], 2: ['t21-3'] },
    qz: { 1: ['火箭高度 y 与 θ 的关系是？', ['y = btanθ', 'y = bsinθ', 'y = bcosθ'], 0, '直角三角形中，对边 y = 邻边 b × tanθ。'] },
    params: { th: { label: 'θ = kt', min: 0, max: 60, step: 0.5, val: 30, fmt: v => v.toFixed(1) + '°' } },
    anim: { k: 'th', speed: 15, mode: 'bounce' }, tools: [animTool()],
    set: { 4: { th: 30 }, 5: { th: 60 } },
    readout: P => { const t = Math.tan(P.th * RAD), s2 = 1 + t * t; return `θ = ${P.th.toFixed(1)}°：y = <b>${t.toFixed(3)} b</b>，v = <b>${s2.toFixed(3)} bk</b>，a = <b>${(2 * t * s2).toFixed(3)} bk²</b>`; },
    svg(P) {
      const R0 = [90, 330], O = [260, 330], b = 170, y = b * Math.tan(P.th * RAD), Rk = [O[0], O[1] - y];
      let s = D.hatch(20, 360, 320, 360, 1) + `<path d="M58,360 L58,340 L72,340 L72,330 L110,330 L110,360 Z" class="body"/>` + `<path d="M${R0[0] - 12},${R0[1] - 6} A14,14 0 0 1 ${R0[0] + 12},${R0[1] - 18} Z" class="body"/>`;
      s += D.ln(...R0, ...O, 'dsh') + D.ln(O[0], 360, O[0], 0, 'dd') + D.ln(...R0, ...Rk, 'dsh h');
      s += `<path d="M${Rk[0]},${f(Rk[1] - 34)} L${Rk[0] + 8},${f(Rk[1] - 14)} L${Rk[0] + 8},${f(Rk[1] + 12)} L${Rk[0] - 8},${f(Rk[1] + 12)} L${Rk[0] - 8},${f(Rk[1] - 14)} Z" class="body"/>` + dot(Rk, 4);
      if (P.th > 3) s += D.arc(...R0, 54, 0, P.th, 'θ', { lo: 12 });
      s += D.txt(O[0] + 14, O[1] + 18, 'O') + D.dim(R0[0], 380, O[0], 380, 'b', { off: 12 }) + D.arrow(O[0], 30, O[0], 0, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] + 14, 6] });
      s += D.g(D.ln(O[0] + 22, O[1], O[0] + 22, Rk[1], 'dsh r') + D.txt(O[0] + 32, (O[1] + Rk[1]) / 2 + 5, 'y', 'pt', { a: 'start' }), { s: 1 });
      s += D.af(Rk[0] - 16, Rk[1], Math.min(60, 20 * (1 + Math.tan(P.th * RAD) ** 2)), 90, { c: 'r', s: 2, g: 14, l: 'v', lp: [Rk[0] - 30, Rk[1] - 40] });
      return s;
    },
    steps: [
      ['读图', '雷达与发射台 O 相距 b，火箭沿铅直线上升，θ = kt。以 O 为原点，y 轴铅直向上。'],
      ['运动方程', '直角三角形中：$$y=btanθ=btan(kt)$$'],
      ['速度', '$$v=#frac{dy}{dt}=bksec^2(kt)$$'],
      ['加速度', '$$a=#frac{dv}{dt}=2bk^2tan(kt)·sec^2(kt)$$'],
      ['θ = π/6', '$tan#frac{π}{6}=#frac{#sqrt{3}}{3}$，$sec^2#frac{π}{6}=#frac{4}{3}$：$$v=#frac{4}{3}bk，a=2bk^2*#frac{#sqrt{3}}{3}*#frac{4}{3}=#frac{8#sqrt{3}}{9}bk^2$$'],
      ['θ = π/3', '$tan#frac{π}{3}=#sqrt{3}$，$sec^2#frac{π}{3}=4$：$$v=4bk，a=2bk^2*#sqrt{3}*4=8#sqrt{3}bk^2$$']
    ]
  }],
  write: ['$y=btan(kt)$', '$v=#frac{dy}{dt}=bksec^2(kt)，a=#frac{dv}{dt}=2bk^2tan(kt)sec^2(kt)$', '$θ=#frac{π}{6}：v=#frac{4}{3}bk，a=#frac{8#sqrt{3}}{9}bk^2$', '$θ=#frac{π}{3}：v=4bk，a=8#sqrt{3}bk^2$'],
  rd: ['火箭做直线运动，y 坐标即运动方程。', '$(tanu)′=sec^2u·u′$，$(sec^2u)′=2sec^2u·tanu·u′$。', '', ''],
  ans: '$y=btan(kt)$；θ = π/6：$v=#frac{4}{3}bk$，$a=#frac{8#sqrt{3}}{9}bk^2$；θ = π/3：v = 4bk，$a=8#sqrt{3}bk^2$。',
  pit: ['求导时 kt 对 t 的导数是 k，别漏乘。']
});

/* ---------- 第 11 题 摇杆 ---------- */
reg({
  id: 'p21-11', nav: '11', short: '摇杆上点 C',
  tag: 'P104 · 第 11 题 · 图 2-1-18', title: '滑杆匀速上升带动摇杆，求点 C 的运动方程和 φ = π/4 时的速度',
  orig: '如图 2-1-18 所示摇杆机构的滑杆 AB 以等速 v 向上运动，试建立摇杆 OC 上点 C 的运动方程，并求此点在 φ = π/4 时的速度大小。假定初始瞬时 φ = 0，摇杆长 OC = a，l 为已知。',
  given: '滑杆速度 v（匀速向上），OC = a，O 到滑杆的距离 l；t = 0 时 φ = 0', ask: '点 C 的运动方程；φ = π/4 时 $v_C$',
  kp: ['t21-4', 't21-2', 't21-6'],
  sum: ['点 C 的运动方程和速度', '$s_C=a·arctan#frac{vt}{l}$；$x_C=#frac{al}{#sqrt{l^2+v^2t^2}}$，$y_C=#frac{avt}{#sqrt{l^2+v^2t^2}}$；$v_C=#frac{av}{2l}$'],
  variants: [{
    phn: ['读题', '找几何关系', '列运动方程', '求速度'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t21-2'], 2: ['t21-4'] },
    qz: { 1: ['t 时刻 tanφ 等于多少？', ['$#frac{vt}{l}$', '$#frac{l}{vt}$', '$#frac{vt}{a}$'], 0, 'A 升高 vt，到 O 的水平距离为 l。'] },
    params: { tt: { label: '时间（以 vt/l 表示）', min: 0, max: 1.4, step: 0.01, val: 0.6, fmt: v => `vt/l = ${v.toFixed(2)}，φ = ${(Math.atan(v) / RAD).toFixed(1)}°` } },
    anim: { k: 'tt', speed: 0.35, mode: 'bounce' }, tools: [animTool()],
    set: { 4: { tt: 1 } },
    readout: P => `$v_C=#frac{av}{l}cos^2φ$ = <b>${(1 / (1 + P.tt * P.tt)).toFixed(3)} av/l</b>`,
    svg(P) {
      const O = [100, 380], l = 200, a = 330, deg = Math.atan(P.tt) / RAD, A = [O[0] + l, O[1] - l * P.tt], C = pol(...O, a, deg);
      let s = D.ln(O[0] - 20, O[1], 360, O[1], 'dd') + D.hatch(286, 400, 286, 460, 1) + D.hatch(314, 400, 314, 460, -1);
      s += D.rod([A, [A[0], 470]]) + D.rod([O, C]) + sleeve(...A, deg) + D.fixed(...O) + D.pin(...A, { r: 4 }) + D.pin(...C, { r: 4 });
      s += D.af(340, 450, 46, 90, { c: 'k', g: 0, l: 'v', lp: [354, 416] });
      if (deg > 4) s += D.arc(...O, 54, 0, deg, 'φ', { lo: 14 });
      s += D.txt(O[0] - 18, O[1] - 8, 'O') + D.txt(A[0] + 28, A[1] + 4, 'A') + D.txt(...pol(...C, 18, deg + 60), 'C') + D.txt(A[0] - 18, 480, 'B');
      s += D.g(D.ln(A[0], O[1], ...A, 'dsh h') + D.dim(O[0], 410, A[0], 410, 'l', { off: 14 }) + (P.tt > 0.15 ? D.note(A[0] - 10, (O[1] + A[1]) / 2 + 5, 'vt', { c: 'r', a: 'end' }) : ''), { s: 1 });
      s += `<path d="M${O[0] + a},${O[1]} A${a},${a} 0 0 0 ${f(pol(...O, a, 60)[0])},${f(pol(...O, a, 60)[1])}" class="trace"${at({ s: 2 })}/>`;
      const vl = 130 / (1 + P.tt * P.tt);
      s += D.af(...C, vl, deg + 90, { c: 'r', s: 3, g: 0, l: 'v_C', lp: pol(...C, vl + 18, deg + 90) });
      return s;
    },
    steps: [
      ['读图', '滑杆 AB 以匀速 v 铅直上升，A 端的滑块套在摇杆 OC 上，带动摇杆绕 O 转动。O 到滑杆的距离为 l，OC = a，t = 0 时 φ = 0。'],
      ['几何关系', 't 时刻 A 升高 vt，直角三角形中：$$tanφ=#frac{vt}{l}，φ=arctan#frac{vt}{l}$$'],
      ['运动方程', 'C 的轨迹是以 O 为圆心、a 为半径的圆弧。自然法（以 t = 0 时 C 的位置为原点）：$$s_C=aφ=a·arctan#frac{vt}{l}$$直角坐标法：$$x_C=acosφ=#frac{al}{#sqrt{l^2+v^2t^2}}，y_C=asinφ=#frac{avt}{#sqrt{l^2+v^2t^2}}$$'],
      ['速度', '$$v_C=#frac{ds_C}{dt}=#frac{alv}{l^2+v^2t^2}=#frac{av}{l}cos^2φ$$滑杆匀速，摇杆的转动越来越慢。'],
      ['φ = π/4', 'φ = π/4 时 vt = l，$cos^2#frac{π}{4}=#frac{1}{2}$：$$v_C=#frac{av}{2l}$$']
    ]
  }],
  write: [['解：t 时刻滑杆上升 vt，$tanφ=#frac{vt}{l}$。'], '$s_C=aφ=a·arctan#frac{vt}{l}$', '$x_C=acosφ=#frac{al}{#sqrt{l^2+v^2t^2}}，y_C=asinφ=#frac{avt}{#sqrt{l^2+v^2t^2}}$', '$v_C=#frac{ds_C}{dt}=#frac{alv}{l^2+v^2t^2}$', '$φ=#frac{π}{4} 时 vt=l，v_C=#frac{av}{2l}$'],
  rd: ['A 点同时在滑杆和摇杆上。', '自然法运动方程。', '直角坐标法运动方程，用 $cosφ=#frac{l}{#sqrt{l^2+v^2t^2}}$ 代换。', '$(arctanu)′=#frac{u′}{1+u^2}$。', ''],
  ans: '$s_C=a·arctan#frac{vt}{l}$；$x_C=#frac{al}{#sqrt{l^2+v^2t^2}}$，$y_C=#frac{avt}{#sqrt{l^2+v^2t^2}}$；φ = π/4 时 $v_C=#frac{av}{2l}$。',
  pit: ['滑杆匀速，摇杆不是匀速转动。']
});

/* ---------- 第 12 题 摇杆滑道 ---------- */
reg({
  id: 'p21-12', nav: '12', short: '圆弧槽里的滑块 M',
  tag: 'P104 · 第 12 题 · 图 2-1-19', title: '摇杆滑道机构，用两种方法写 M 的运动方程，求速度和加速度',
  orig: '如图 2-1-19 所示，摇杆滑道机构中的滑块 M 同时在固定的圆弧槽 BC 和摇杆 OA 的滑道中滑动。弧 BC 的半径为 R，摇杆 OA 的轴 O 在弧 BC 的圆周上。摇杆绕 O 轴以等角速度 ω 转动，当运动开始时，摇杆在水平位置。分别用直角坐标法和自然法给出点 M 的运动方程，并求其速度和加速度。',
  given: '圆弧半径 R，O 在圆周上；ω 为常量，t = 0 时摇杆水平', ask: '两种方法的运动方程；M 的速度、加速度',
  kp: ['t21-2', 't21-3', 't21-4', 't21-6'],
  sum: ['M 的运动方程、速度、加速度', '$x=R+Rcos2ωt$，$y=Rsin2ωt$；s = 2Rωt；v = 2Rω，$a=a_n=4Rω^2$'],
  variants: [{
    phn: ['读题', '分析运动', '直角坐标法', '自然法'], ph: [0, 1, 2, 2, 3],
    kst: { 2: ['t21-2', 't21-3'], 4: ['t21-4', 't21-6'] },
    qz: { 1: ['摇杆转过 φ，M 绕圆心 $O_1$ 转过多少？', ['2φ', 'φ', 'φ/2'], 0, 'φ 是圆周角，同弧所对的圆心角为 2φ。'] },
    params: { ph: { label: '摇杆转角 φ = ωt', min: 0, max: 50, step: 0.5, val: 22, fmt: v => v.toFixed(1) + '°' } },
    anim: { k: 'ph', speed: 12, mode: 'bounce' }, tools: [animTool()],
    readout: P => `φ = ${P.ph.toFixed(1)}°，M 绕 $O_1$ 转过 2φ = ${(2 * P.ph).toFixed(1)}°；v = <b>2Rω</b>、a = <b>4Rω²</b>，大小不变`,
    svg(P) {
      const O1 = [330, 230], R = 140, O = [190, 230], ph = P.ph, M = pol(...O1, R, 2 * ph), A = pol(...O, 400, ph), Bp = pol(...O1, R, 108), Cp = pol(...O1, R, -108);
      let s = `<circle cx="${O1[0]}" cy="${O1[1]}" r="${R}" class="dsh"/>`;
      s += `<path d="M${f(Bp[0])},${f(Bp[1])} A${R},${R} 0 1 1 ${f(Cp[0])},${f(Cp[1])}" class="slot"/><path d="M${f(Bp[0])},${f(Bp[1])} A${R},${R} 0 1 1 ${f(Cp[0])},${f(Cp[1])}" class="slotI"/>`;
      s += D.ln(O[0] - 20, O[1], 520, O[1], 'dd') + D.rod([O, A]) + `<circle cx="${f(M[0])}" cy="${f(M[1])}" r="9" class="body"/>` + D.fixed(...O) + D.pin(...O1, { r: 3 });
      s += D.couple(...O, 46, false, 'ω', { c: 'k', a1: -20, a2: 55, lp: [O[0] + 30, O[1] - 54] });
      s += D.txt(O[0] - 16, O[1] - 10, 'O') + D.txt(O1[0] + 4, O1[1] + 24, 'O_1') + D.txt(...pol(...M, 22, 2 * ph + 40), 'M') + D.txt(A[0] + 14, A[1] - 6, 'A') + D.txt(Bp[0] - 12, Bp[1] - 8, 'B') + D.txt(Cp[0] - 12, Cp[1] + 20, 'C');
      s += D.g(D.ln(...O1, ...M, 'dsh h') + (ph > 2 ? D.arc(...O, 60, 0, ph, 'φ', { lo: 12 }) + D.arc(...O1, 42, 0, 2 * ph, '2φ', { lo: 14, c: 'r' }) : ''), { s: 1 });
      s += D.g(D.axes(...O, { len: 340, back: 10 }) + D.ln(M[0], M[1], M[0], O[1], 'dsh') + D.ln(M[0], M[1], O[0], M[1], 'dsh'), { s: 2, u: 4 });
      if (ph > 1) s += `<path d="M${O1[0] + R},${O1[1]} A${R},${R} 0 0 0 ${f(M[0])},${f(M[1])}" class="trace" style="stroke-width:3"${at({ s: 4 })}/>` + D.txt(...pol(...O1, R + 24, Math.max(ph, 4)), 's', 'pt', { s: 4 });
      s += D.af(...M, 80, 2 * ph + 90, { c: 'r', s: 3, g: 9, l: 'v', lp: pol(...M, 104, 2 * ph + 90) });
      s += D.af(...M, 70, 2 * ph + 180, { c: 'u', s: 3, g: 9, l: 'a', lp: pol(...pol(...M, 60, 2 * ph + 180), 14, 2 * ph + 90) });
      return s;
    },
    steps: [
      ['读图', '圆弧槽 BC 固定，半径 R，圆心 $O_1$；摇杆 OA 的轴 O 在圆周上。滑块 M 同时在圆弧槽和摇杆滑道内，摇杆以等角速度 ω 转动，t = 0 时水平。'],
      ['圆心角', '摇杆转角 φ = ωt 是圆周角，M 绕 $O_1$ 转过同弧所对的圆心角：$$∠MO_1x=2φ=2ωt$$'],
      ['直角坐标法：运动方程', '以 O 为原点，x 轴沿 $OO_1$：$$x=R+Rcos2ωt，y=Rsin2ωt$$'],
      ['直角坐标法：速度和加速度', '$$v_x=-2Rωsin2ωt，v_y=2Rωcos2ωt，v=2Rω$$$$a_x=-4Rω^2cos2ωt，a_y=-4Rω^2sin2ωt，a=4Rω^2$$a 指向圆心 $O_1$。'],
      ['自然法', '以 t = 0 时 M 的位置为弧坐标原点，逆时针为正：$$s=R·2φ=2Rωt$$$$v=#frac{ds}{dt}=2Rω，a_τ=0，a_n=#frac{v^2}{R}=4Rω^2$$两种方法结果相同。']
    ]
  }],
  write: [['解：M 绕 $O_1$ 转过的角度为 2φ = 2ωt。'], ['（1）直角坐标法：以 O 为原点，x 轴沿 $OO_1$。'], '$x=R+Rcos2ωt，y=Rsin2ωt$', '$v_x=-2Rωsin2ωt，v_y=2Rωcos2ωt，v=2Rω$', '$a_x=-4Rω^2cos2ωt，a_y=-4Rω^2sin2ωt，a=4Rω^2$', ['（2）自然法：以 M 的起始位置为弧坐标原点，逆时针为正。'], '$s=2Rωt，v=2Rω，a_τ=0，a_n=#frac{v^2}{R}=4Rω^2$', ['答：v = 2Rω，沿圆弧切线；a = 4Rω²，指向圆心 $O_1$。']],
  rd: ['圆心角是圆周角的 2 倍。', '', 'M 在以 $O_1$(R, 0) 为圆心的圆上。', '', '', '', 'ρ = R。', ''],
  ans: '$x=R+Rcos2ωt$，$y=Rsin2ωt$；s = 2Rωt；v = 2Rω，$a_τ=0$，$a=a_n=4Rω^2$（指向 $O_1$）。',
  pit: ['M 绕 $O_1$ 转过 2φ，不是 φ。']
});

/* ---------- 第 13 题 曲柄摇杆 ---------- */
reg({
  id: 'p21-13', nav: '13', short: '曲柄摇杆点 B',
  tag: 'P104 · 第 13 题 · 图 2-1-20', title: '曲柄摇杆机构，求摇杆端点 B 的速度和加速度',
  orig: '如图 2-1-20 所示，在曲柄摇杆机构中，曲柄 $O_1A$ = 10 cm，摇杆 $O_2B$ = 24 cm，距离 $O_1O_2$ = 10 cm。如曲柄以 $φ=#frac{π}{4}t$ 的运动规律绕 $O_1$ 轴转动，运动开始时曲柄铅直向上，试求点 B 的速度和加速度。',
  given: '$O_1A$ = 10 cm，$O_2B$ = 24 cm，$O_1O_2$ = 10 cm；$φ=#frac{π}{4}t$，t = 0 时曲柄铅直向上', ask: '点 B 的速度和加速度',
  kp: ['t21-4', 't21-6'],
  sum: ['点 B 的速度和加速度', '$v_B$ = 3π = 9.42 cm/s，$a_B=a_n=#frac{3π^2}{8}$ = 3.70 cm/s²（指向 $O_2$）'],
  variants: [{
    phn: ['读题', '找几何关系', '列运动方程', '求速度、加速度'], ph: [0, 1, 2, 3],
    kst: { 1: ['t21-4'], 3: ['t21-6'] },
    qz: { 1: ['曲柄转过 φ，摇杆偏离铅直线多少？', ['φ/2', 'φ', '2φ'], 0, '△$O_1O_2A$ 为等腰三角形，φ 是外角，两底角各为 φ/2。'] },
    params: { t: { label: '时间 t', min: 0, max: 3.6, step: 0.02, val: 1.2, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 0.6, mode: 'loop' }, tools: [animTool()],
    readout: P => `φ = ${(45 * P.t).toFixed(0)}°，θ = ${(22.5 * P.t).toFixed(1)}°；$v_B$ = <b>9.42 cm/s</b>，$a_B$ = <b>3.70 cm/s²</b>，任何时刻都相同`,
    svg(P) {
      const O1 = [230, 290], O2 = [230, 390], ph = 45 * P.t, th = ph / 2, A = pol(...O1, 100, 90 - ph), B = pol(...O2, 240, 90 - th);
      let s = D.wall(200, 130, 420, 1) + D.ln(230, 120, 230, 430, 'dd') + D.rod([O2, B]) + sleeve(...A, 90 - th, 34, 24) + D.rod([O1, A]);
      s += D.fixed(...O1, 90) + D.fixed(...O2, 90) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 });
      if (ph > 3) s += D.arc(...O1, 38, 90 - ph, 90, 'φ', { lo: 12 });
      s += D.txt(O1[0] + 20, O1[1] + 18, 'O_1') + D.txt(O2[0] + 20, O2[1] + 18, 'O_2') + D.txt(...pol(...A, 24, -th), 'A') + D.txt(...pol(...B, 20, 90 - th), 'B');
      s += D.g(`<path d="M${O1} L${O2} L${f(A[0])},${f(A[1])} Z" class="dsh h"/>` + (th > 2 ? D.arc(...O2, 46, 90 - th, 90, 'θ', { lo: 12, c: 'r' }) : ''), { s: 1 });
      s += D.af(...B, 90, -th, { c: 'r', s: 3, g: 6, l: 'v_B', lp: pol(...B, 112, -th) });
      s += D.af(...B, 56, 270 - th, { c: 'u', s: 3, g: 6, l: 'a_B', lp: pol(...pol(...B, 44, 270 - th), 20, 180 - th) });
      return s;
    },
    steps: [
      ['读图', '曲柄 $O_1A$ 绕 $O_1$ 转动，A 端的滑块套在摇杆 $O_2B$ 上，带动摇杆绕 $O_2$ 摆动。$O_1$ 在 $O_2$ 正上方 10 cm，t = 0 时曲柄铅直向上，$φ=#frac{π}{4}t$。'],
      ['几何关系', '△$O_1O_2A$ 中 $O_1A=O_1O_2$ = 10 cm，为等腰三角形。φ 是它的外角，两底角各为 φ/2，摇杆偏离铅直线的角：$$θ=#frac{φ}{2}=#frac{π}{8}t$$'],
      ['运动方程', 'B 在以 $O_2$ 为圆心、半径 24 cm 的圆上。以 t = 0 时 B 的位置为弧坐标原点：$$s=O_2B·θ=24*#frac{π}{8}t=3πt #t{cm}$$'],
      ['速度和加速度', '$$v_B=#frac{ds}{dt}=3π=9.42 #t{cm/s}$$$$a_τ=0，a_n=#frac{v^2}{O_2B}=#frac{(3π)^2}{24}=#frac{3π^2}{8}=3.70 #t{cm/s²}$$$v_B$ 垂直于 $O_2B$，$a_B$ 沿 $BO_2$ 指向 $O_2$。']
    ]
  }],
  write: [['解：$O_1A=O_1O_2$，△$O_1O_2A$ 为等腰三角形，$θ=#frac{φ}{2}=#frac{π}{8}t$。'], '$s=O_2B·θ=3πt #t{cm}$', '$v_B=#frac{ds}{dt}=3π=9.42 #t{cm/s}$', '$a_τ=0，a_n=#frac{v_B^2}{O_2B}=#frac{9π^2}{24}=3.70 #t{cm/s²}$', ['答：$v_B$ = 9.42 cm/s，垂直于 $O_2B$；$a_B$ = 3.70 cm/s²，沿 $BO_2$ 指向 $O_2$。']],
  rd: ['等腰三角形的外角等于两底角之和。', '自然法，弧长 = 半径 × 转角。', '', 'B 做匀速圆周运动，只有法向加速度。', ''],
  ans: '$v_B$ = 3π = 9.42 cm/s（垂直于 $O_2B$）；$a_B=#frac{3π^2}{8}$ = 3.70 cm/s²（指向 $O_2$）。',
  pit: ['摇杆转角是 φ/2，不是 φ。']
});

/* ---------- 第 14 题 曲柄滑块 ---------- */
reg({
  id: 'p21-14', nav: '14', short: '连杆上 M 点轨迹',
  tag: 'P104 · 第 14 题 · 图 2-1-21', title: '曲柄滑块机构，求连杆上 M 点的轨迹和 t = 0 时的速度、加速度',
  orig: '曲柄滑块机构 r = l = 60 cm，$MB=#frac{1}{3}l$，φ = 4t（φ 单位为 rad，t 单位为 s），如图 2-1-21 所示。试求连杆上 M 点的轨迹，并求当 t = 0 时，该点的速度与加速度。',
  given: 'OA = r = 60 cm，AB = l = 60 cm，MB = l/3 = 20 cm，φ = 4t', ask: 'M 的轨迹；t = 0 时 M 的速度、加速度',
  kp: ['t21-2', 't21-3'],
  sum: ['M 的轨迹和 t = 0 时的速度、加速度', '$#frac{x^2}{100^2}+#frac{y^2}{20^2}=1$（cm）；$v_M$ = 80 cm/s（沿 y 轴正向），$a_M$ = −1.6 m/s²（沿 x 轴负向）'],
  variants: [{
    phn: ['读题', '列运动方程', '求轨迹', '求速度、加速度'], ph: [0, 1, 2, 3],
    kst: { 1: ['t21-2'], 3: ['t21-3'] },
    qz: { 1: ['M 到 A 的距离占 AB 的几分之几？', ['2/3', '1/3'], 0, 'MB = l/3，所以 AM = 2l/3。'] },
    params: { ph: { label: '曲柄转角 φ = 4t', min: 0, max: 360, step: 1, val: 40, fmt: v => `${v.toFixed(0)}°（t = ${(v * RAD / 4).toFixed(3)} s）` } },
    anim: { k: 'ph', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('t = 0', 'ph', 0)],
    set: { 3: { ph: 0 } },
    readout: P => { const r = P.ph * RAD, vx = -400 * Math.sin(r), vy = 80 * Math.cos(r), ax = -1600 * Math.cos(r), ay = -320 * Math.sin(r); return `M (${(100 * Math.cos(r)).toFixed(1)}, ${(20 * Math.sin(r)).toFixed(1)}) cm；v = <b>${Math.hypot(vx, vy).toFixed(0)} cm/s</b>，a = <b>${Math.hypot(ax, ay).toFixed(0)} cm/s²</b>`; },
    svg(P) {
      const O = [320, 300], r = 150, rad = P.ph * RAD, A = pol(...O, r, P.ph), B = [O[0] + 2 * r * Math.cos(rad), O[1]], M = [O[0] + 250 * Math.cos(rad), O[1] - 50 * Math.sin(rad)];
      let s = D.arrow(0, O[1], 640, O[1], { c: 'ax', h: 10, w: 4, l: 'x', lp: [632, O[1] - 10] }) + D.arrow(O[0], O[1] + 20, O[0], 120, { c: 'ax', h: 10, w: 4, l: 'y', lp: [O[0] - 14, 128] });
      s += D.hatch(10, O[1] + 14, 290, O[1] + 14, 1) + D.hatch(350, O[1] + 14, 630, O[1] + 14, 1);
      s += `<ellipse cx="${O[0]}" cy="${O[1]}" rx="250" ry="50" class="trace"${at({ s: 2 })}/>`;
      s += `<rect x="${f(B[0] - 18)}" y="${O[1] - 12}" width="36" height="24" class="body"/>` + D.rod([O, A]) + D.rod([A, B]) + D.fixed(...O) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + dot(M, 5.5);
      if (P.ph > 3 && P.ph < 357) s += D.arc(...O, 40, 0, P.ph, 'φ', { lo: 12 });
      s += D.txt(O[0] - 14, O[1] + 26, 'O') + D.txt(...pol(...A, 18, P.ph), 'A') + D.txt(B[0] + 4, O[1] + 34, 'B') + D.txt(M[0] + 14, M[1] - 10, 'M');
      s += D.g(D.ln(M[0], M[1], M[0], O[1], 'dsh h') + D.ln(M[0], M[1], O[0], M[1], 'dsh h'), { s: 1 });
      const vx = -400 * Math.sin(rad), vy = 80 * Math.cos(rad), ax = -1600 * Math.cos(rad), ay = -320 * Math.sin(rad);
      s += vec(M, vx, vy, 0.45, { c: 'r', s: 3, l: 'v' }) + vec(M, ax, ay, 0.06, { c: 'u', s: 3, l: 'a' });
      return s;
    },
    steps: [
      ['读图', '曲柄 OA 绕 O 转动，φ = 4t；连杆 AB 带动滑块 B 沿 x 轴滑动。r = l = 60 cm，M 在连杆上，MB = 20 cm，AM = 40 cm。'],
      ['运动方程', 'OA = AB，△OAB 为等腰三角形，$x_B=2rcosφ$。M 分 AB 为 AM : MB = 2 : 1：$$x=rcosφ+#frac{2}{3}rcosφ=100cos4t$$$$y=rsinφ-#frac{2}{3}rsinφ=20sin4t$$（cm）'],
      ['轨迹方程', '$cos4t=#frac{x}{100}$，$sin4t=#frac{y}{20}$，平方相加：$$#frac{x^2}{100^2}+#frac{y^2}{20^2}=1$$轨迹为椭圆。'],
      ['t = 0 时的速度和加速度', '$$v_x=-400sin4t，v_y=80cos4t$$$$a_x=-1600cos4t，a_y=-320sin4t$$t = 0：$v_x=0$，$v_y$ = 80 cm/s；$a_x$ = −1600 cm/s² = −1.6 m/s²，$a_y=0$。']
    ]
  }],
  write: [['解：△OAB 为等腰三角形，$x_B=2rcosφ$，AM : MB = 2 : 1。'], '$x=#frac{5}{3}rcosφ=100cos4t，y=#frac{1}{3}rsinφ=20sin4t$（cm）', ['消去 t 得轨迹方程'], '$#frac{x^2}{100^2}+#frac{y^2}{20^2}=1$', '$v_x=-400sin4t，v_y=80cos4t；t=0：v_x=0，v_y=80 #t{cm/s}$', '$a_x=-1600cos4t，a_y=-320sin4t；t=0：a_x=-1.6 #t{m/s²}，a_y=0$', ['答：轨迹为椭圆；t = 0 时 $v_M$ = 80 cm/s，沿 y 轴正向；$a_M$ = −1.6 m/s²，沿 x 轴负向。']],
  rd: ['', 'M 的坐标由 A、B 的坐标按 2 : 1 分点求出。', '', '', '一次导数乘 4。', '二次导数乘 16。', ''],
  ans: '轨迹 $#frac{x^2}{100^2}+#frac{y^2}{20^2}=1$（cm）；t = 0 时 $v_M$ = 80 cm/s（沿 y 轴正向），$a_M$ = −1.6 m/s²（沿 x 轴负向）。',
  pit: ['MB = l/3，AM = 2l/3，分点比例别弄反。', 'φ = 4t，求导时系数 4 不能漏。']
});

/* ---------- 第 15 题 半圆凸轮 ---------- */
reg({
  id: 'p21-15', nav: '15', short: '半圆凸轮推活塞',
  tag: 'P105 · 第 15 题 · 图 2-1-22', title: '半圆形凸轮匀速左移，求活塞 B 的运动方程和速度方程',
  orig: '半圆形凸轮以匀速 $v_0$ = 1 cm/s 沿水平方向向左运动，而使活塞杆 AB 沿铅垂方向运动，如图 2-1-22 所示。当运动开始时，活塞杆 A 端在凸轮的最高点上。如凸轮的半径 R = 8 cm，试求活塞 B 的运动方程和速度方程。',
  given: '$v_0$ = 1 cm/s（向左），R = 8 cm；t = 0 时 A 在凸轮最高点；杆长 AB = $l_0$', ask: '活塞 B 的运动方程和速度方程',
  kp: ['t21-2', 't21-3', 't21-7'],
  sum: ['活塞 B 的运动方程和速度', '$y=#sqrt{64-t^2}+l_0$，$v=#frac{-t}{#sqrt{64-t^2}}$（cm、cm/s）'],
  variants: [{
    phn: ['读题', '分析运动', '列运动方程', '求速度'], ph: [0, 1, 2, 2, 3],
    kst: { 1: ['t21-7'], 2: ['t21-2'], 4: ['t21-3'] },
    qz: { 2: ['t 时刻 A 与凸轮圆心 O 的水平距离是多少？', ['$v_0t$', 'R', '$R-v_0t$'], 0, '凸轮向左移动了 $v_0t$，活塞杆的水平位置不变。'] },
    params: { t: { label: '时间 t', min: 0, max: 7.5, step: 0.01, val: 3, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 1.5, mode: 'bounce' }, tools: [animTool()],
    readout: P => { const yA = Math.sqrt(64 - P.t * P.t); return `$y_A$ = <b>${yA.toFixed(2)} cm</b>，$y_B=y_A+l_0$；v = <b>${(-P.t / yA).toFixed(3)} cm/s</b>（向下）`; },
    svg(P) {
      const K = 20, G = 330, x0 = 300, O = [x0 - P.t * K, G], R = 8 * K, yA = Math.sqrt(64 - P.t * P.t) * K, A = [x0, G - yA], B = [x0, A[1] - 110];
      let s = D.hatch(30, G + 12, 560, G + 12, 1) + `<path d="M${O[0] - R - 30},${G + 12} L${O[0] - R - 30},${G} L${O[0] - R},${G} A${R},${R} 0 0 1 ${O[0] + R},${G} L${O[0] + R + 30},${G} L${O[0] + R + 30},${G + 12} Z" class="body"/>`;
      s += `<rect x="${x0 - 22}" y="0" width="44" height="40" class="body"/>` + D.ln(x0 - 22, 40, x0 - 22, 130, 'ln') + D.ln(x0 + 22, 40, x0 + 22, 130, 'ln') + D.hatch(x0 - 22, -8, x0 + 22, -8, -1);
      s += D.rod([A, B]) + `<rect x="${x0 - 18}" y="${f(B[1] - 10)}" width="36" height="10" class="body"/>` + D.pin(...A, { r: 4 }) + D.pin(...O, { r: 3 });
      s += D.af(O[0] - 30, G - 90, 60, 180, { c: 'k', g: 0, l: 'v_0', lp: [O[0] - 100, G - 98] }) + D.ln(...O, ...pol(...O, R, 150), 'dsh') + D.note(...pol(...O, R / 2, 160), 'R');
      s += D.txt(O[0] + 4, O[1] - 10, 'O') + D.txt(A[0] + 16, A[1] + 4, 'A') + D.txt(B[0] + 30, B[1] + 2, 'B');
      s += D.g(D.ln(...O, ...A, 'dsh h') + D.ln(O[0], G, O[0], G - 20, 'dsh') + (P.t > 0.4 ? D.dim(O[0], G + 30, x0, G + 30, 'v₀t', { off: 12 }) : ''), { s: 2 });
      s += D.g(D.ln(x0 + 40, G, x0 + 40, A[1], 'dsh r') + D.txt(x0 + 50, (G + A[1]) / 2, 'y_A', 'pt', { a: 'start' }), { s: 3 });
      s += D.af(x0 - 30, B[1] + 20, 20 + 30 * P.t / Math.sqrt(64 - P.t * P.t), 270, { c: 'r', s: 4, g: 0, l: 'v', lp: [x0 - 46, B[1] + 40] });
      return s;
    },
    steps: [
      ['读图', '半圆形凸轮半径 R = 8 cm，以 $v_0$ = 1 cm/s 向左匀速平移；活塞杆 AB 沿铅直导轨运动，A 端压在凸轮上。t = 0 时 A 在凸轮最高点。'],
      ['分析运动', '活塞杆做直线运动，杆上各点运动相同。B 比 A 高出杆长 $l_0$，求出 A 的运动即可。'],
      ['几何关系', 't 时刻凸轮圆心 O 左移 $v_0t$ = t（cm），A 到 O 的水平距离为 t，OA = R：$$y_A=#sqrt{R^2-t^2}=#sqrt{64-t^2}$$'],
      ['运动方程', '以凸轮底面为 x 轴，y 轴沿活塞杆向上：$$y=#sqrt{64-t^2}+l_0 （#t{cm}，0≤t≤8 #t{s}）$$'],
      ['速度方程', '$$v=#frac{dy}{dt}=#frac{-t}{#sqrt{64-t^2}} #t{cm/s}$$负号表示活塞向下运动，越接近 t = 8 s 越快。']
    ]
  }],
  write: [['解：活塞杆做直线运动。t 时刻 A 到凸轮圆心的水平距离为 $v_0t$ = t（cm）。'], '$y=#sqrt{R^2-(v_0t)^2}+l_0=#sqrt{64-t^2}+l_0$', '$v=#frac{dy}{dt}=#frac{-t}{#sqrt{64-t^2}}$', ['答：活塞 B 的运动方程 $y=#sqrt{64-t^2}+l_0$（cm），速度方程 $v=#frac{-t}{#sqrt{64-t^2}}$（cm/s）。']],
  rd: ['凸轮平移，O 的水平位移为 $v_0t$。', '$l_0$ 为活塞杆 AB 的长度。', '复合函数求导。', ''],
  ans: '$y=#sqrt{64-t^2}+l_0$（cm），$v=#frac{-t}{#sqrt{64-t^2}}$（cm/s，负号表示向下）。',
  pit: ['A 与 O 的水平距离是 $v_0t$，竖直高度由 $OA=R$ 求出。']
});
})();
