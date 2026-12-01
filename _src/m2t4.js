/* ================= 模块二 任务四 刚体的平面运动：知识点、例题、作业 ================= */
(() => {
taskDesc('t24', '刚体内各点到某一固定平面的距离保持不变。平面运动可分解为随基点的平移和绕基点的转动；求速度用基点法、速度投影法和瞬心法，求加速度用基点法。');

/* ---------- 局部工具 ---------- */
const PHN = ['读题', '分析运动', '找关系', '代入计算', '检查'];
const kx = (w, r) => [-w * r[1], w * r[0]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], nrm = a => Math.hypot(a[0], a[1]);
const map = (o, k) => p => [o[0] + k * p[0], o[1] - k * p[1]];
const dg = v => Math.atan2(v[1], v[0]) / RAD;
const fx = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
const rot = w => Math.abs(w) < 1e-6 ? '' : (w > 0 ? '逆时针' : '顺时针');
// 屏幕点 P 出发画数学矢量 v（y 向上），s 为比例
function vec(P, v, s, o = {}) {
  const n = nrm(v), L = n * s; if (!(L > 4)) return '';
  const ux = v[0] / n, uy = -v[1] / n, E = [P[0] + ux * L, P[1] + uy * L], sd = o.sd || 1;
  const lp = o.lp || (o.mid ? [(P[0] + E[0]) / 2 - uy * 17 * sd, (P[1] + E[1]) / 2 + ux * 17 * sd + 5] : [E[0] + ux * 14 - uy * 10 * sd, E[1] + uy * 14 + ux * 10 * sd + 5]);
  return D.arrow(P[0], P[1], E[0], E[1], Object.assign({}, o, { lp }));
}
// 带上标的加速度符号：aL('t','BA') → a 上 t 下 BA
const aL = (sp, sb) => `a<tspan class="sb" dy="-8">${sp}</tspan><tspan class="sb" dx="-5" dy="13">${sb}</tspan><tspan dy="-5">​</tspan>`;
const ic = (p, l, o = {}, lo = [12, -8]) => D.g(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" class="kdot"/>` + (l ? D.txt(p[0] + lo[0], p[1] + lo[1], l) : ''), o);
const blk = (p, deg = 0, w = 34, h = 20, o = {}) => `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" class="body" transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(-deg)})"${at(o)}/>`;
const wheel = (c, R, r0, o = {}) => D.g(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${R}" class="body"/>` + [0, 90].map(a => D.ln(...pol(...c, R, r0 + a), ...pol(...c, R, r0 + a + 180), 'dsh')).join('') + D.pin(...c, { r: 4 }), o);
// 地面：随车轮滚动平移的剖面线
const gnd = (x1, x2, y, sh) => { let t = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="gl"/>`; for (let x = x1 + 6 + ((-sh % 10) + 10) % 10; x <= x2; x += 10) t += `<line x1="${f(x)}" y1="${y}" x2="${f(x - 6)}" y2="${y + 7}" class="ht"/>`; return t; };
const inb = (p, x0, y0, x1, y1) => p && isFinite(p[0]) && isFinite(p[1]) && p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1;
const foot = (P, Q, X) => { const d = sub(Q, P), t = dot(sub(X, P), d) / dot(d, d); return add(P, mul(d, t)); };
// 两直线交点（各给一点和方向）
const meet = (P, u, Q, v) => { const det = u[0] * -v[1] - u[1] * -v[0]; if (Math.abs(det) < 1e-9) return null; const w = sub(Q, P), t = (w[0] * -v[1] - w[1] * -v[0]) / det; return add(P, mul(u, t)); };
// 四连杆：O1、O2 固定，a=O1A，b=AB，c=O2B，ph 曲柄转角（弧度），w、al 曲柄角速度、角加速度（逆时针为正）
function fourBar(O1, O2, a, b, c, ph, w, al) {
  const A = [O1[0] + a * Math.cos(ph), O1[1] + a * Math.sin(ph)];
  const dd = sub(O2, A), d = nrm(dd), ex = mul(dd, 1 / d), ey = [-ex[1], ex[0]];
  const x = (b * b - c * c + d * d) / (2 * d), h = Math.sqrt(Math.max(b * b - x * x, 0));
  const B = add(add(A, mul(ex, x)), mul(ey, h));
  const r1 = sub(B, A), r2 = sub(B, O2), rA = sub(A, O1);
  const m11 = -r1[1], m12 = r2[1], m21 = r1[0], m22 = -r2[0], det = m11 * m22 - m12 * m21;
  const sol = (b1, b2) => [(b1 * m22 - m12 * b2) / det, (m11 * b2 - m21 * b1) / det];
  const vA = kx(w, rA), [w1, w2] = sol(-vA[0], -vA[1]);
  const aA = sub(kx(al, rA), mul(rA, w * w));
  const [a1, a2] = sol(-aA[0] + w1 * w1 * r1[0] - w2 * w2 * r2[0], -aA[1] + w1 * w1 * r1[1] - w2 * w2 * r2[1]);
  return { A, B, vA, aA, w1, w2, a1, a2, vB: kx(w2, r2), aB: sub(kx(a2, r2), mul(r2, w2 * w2)) };
}

/* ---------- 知识点用的曲柄连杆机构（导轨水平过 O）：OA = 0.2 m，AB = 0.6 m，ω₀ = 2 rad/s 逆时针匀速 ---------- */
function cs(phd) {
  const r = 0.2, l = 0.6, w = 2, p = phd * RAD, A = [r * Math.cos(p), r * Math.sin(p)], B = [A[0] + Math.sqrt(l * l - A[1] * A[1]), 0], BA = sub(B, A);
  const vA = kx(w, A), wAB = -vA[1] / BA[0], vBA = kx(wAB, BA), vB = add(vA, vBA);
  const aA = mul(A, -w * w), al = -(aA[1] - wAB * wAB * BA[1]) / BA[0], an = mul(BA, -wAB * wAB), at2 = kx(al, BA), aB = add(add(aA, an), at2);
  const C = Math.abs(Math.cos(p)) > 1e-3 ? [B[0], B[0] * Math.tan(p)] : null;
  return { A, B, vA, vB, vBA, wAB, aA, al, an, at: at2, aB, C };
}
function csDraw(m, Q) {
  const O = m([0, 0]), A = m(Q.A), B = m(Q.B), ua = dg(Q.A), g1 = m([0.36, 0]), g2 = m([0.84, 0]);
  return D.hatch(g1[0], O[1] + 11, g2[0], O[1] + 11, 1) + D.rod([O, A]) + D.rod([A, B]) + blk(B) + D.fixed(...O) + D.pin(...A) + D.pin(...B, { r: 4 }) +
    D.txt(O[0] - 16, O[1] - 6, 'O') + D.txt(...pol(...A, 17, ua).map((v, i) => v + (i ? 5 : 0)), 'A') + D.txt(B[0], B[1] - 17, 'B');
}

/* ================= 知识点 ================= */
kp({
  id: 't24-1', task: 't24', title: '刚体的平面运动',
  sum: '运动中刚体内各点到某一固定平面的距离始终不变，称为平面运动。它可简化为平面图形 S 在自身平面内的运动，运动方程 $x_A=f_1(t)$，$y_A=f_2(t)$，$φ=f_3(t)$。',
  how: 'φ 不变时图形平移；$x_A$、$y_A$ 不变时图形绕 A 转动。曲柄连杆机构中，曲柄定轴转动，滑块平移，连杆做平面运动。',
  w(el) {
    const w = sliderW(el, '0 0 430 210', [{ k: 'p', label: '曲柄转角', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' }], P => {
      const m = map([90, 120], 300), Q = cs(P.p), M = mul(add(Q.A, Q.B), 0.5);
      let tr = ''; for (let i = 0; i <= 60; i++) { const q = cs(i * 6), mm = m(mul(add(q.A, q.B), 0.5)); tr += (i ? 'L' : 'M') + f(mm[0]) + ',' + f(mm[1]); }
      let s = `<circle cx="90" cy="120" r="60" class="dsh"/><path d="${tr}" class="trace"/>` + D.ln(190, 120, 360, 120, 'dsh') + csDraw(m, Q);
      const Ms = m(M); s += `<circle cx="${f(Ms[0])}" cy="${f(Ms[1])}" r="5" class="kdot"/>` + D.txt(Ms[0] + 4, Ms[1] - 12, 'M');
      const ph = dg(sub(Q.B, Q.A));
      return [s, `$x_A$ = ${fx(Q.A[0])} m，$y_A$ = ${fx(Q.A[1])} m，AB 与 x 轴夹角 φ = ${fx(ph, 1)}°。<br>A 的轨迹是圆，B 是直线，中点 M 是卵形曲线：连杆 AB 做平面运动。`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'p', 1.5, 360, 0);
  }
});
kp({
  id: 't24-2', task: 't24', title: '平面运动的分解',
  sum: '平面运动可分解为随基点的平移（牵连运动）和绕基点的转动（相对运动）。平移部分与基点的选择有关，转动的角速度、角加速度与基点的选择无关。',
  how: '基点一般选运动已知的点。图形的角速度、角加速度就是它相对静系的角速度、角加速度，不必指明基点。',
  w(el) {
    sliderW(el, '0 0 470 300', [
      { k: 'b', label: '基点', min: 0, max: 1, step: 1, val: 0, fmt: v => v ? 'B' : 'A' },
      { k: 't', label: '过程', min: 0, max: 1, step: 0.01, val: 1, fmt: v => Math.round(v * 100) + '%' }
    ], P => {
      const L = 200, A1 = [60, 260], B1 = pol(...A1, L, 20), A2 = [220, 130], B2 = pol(...A2, L, -20);
      let s = D.ln(...A1, ...B1, 'dsh') + D.ln(...A2, ...B2, 'dsh') + D.txt(A1[0] - 6, A1[1] + 22, 'A_1') + D.txt(B1[0] + 18, B1[1] + 4, 'B_1') + D.txt(A2[0] - 18, A2[1] - 8, 'A_2') + D.txt(B2[0] + 18, B2[1] + 6, 'B_2');
      const u = Math.min(1, P.t * 2), r = Math.max(0, P.t * 2 - 1), ang = 20 - 40 * r;
      const P1 = P.b ? B1 : A1, P2 = P.b ? B2 : A2, Pc = [P1[0] + (P2[0] - P1[0]) * u, P1[1] + (P2[1] - P1[1]) * u];
      const A = P.b ? pol(...Pc, L, ang + 180) : Pc, B = P.b ? Pc : pol(...Pc, L, ang);
      if (u > 0.05) s += D.arrow(...P1, ...Pc, { c: 'g', dash: 1, h: 10, w: 4 });
      s += D.rod([A, B]) + `<circle cx="${f(Pc[0])}" cy="${f(Pc[1])}" r="6" class="kdot"/>`;
      if (r > 0.05) s += D.arc(...Pc, 46, P.b ? 160 : 20, P.b ? 160 + 40 * r : 20 - 40 * r, 'Δφ', { lo: 14 });
      const d = nrm(sub(P2, P1)) / 100;
      return [s, `以 ${P.b ? 'B' : 'A'} 为基点：平移 ${P.b ? '$B_1B_2$' : '$A_1A_2$'} = <b>${fx(d)} m</b>，再绕 ${P.b ? 'B' : 'A'} 顺时针转 Δφ = <b>40°</b>。<br>两种分解平移量不同（${fx(nrm(sub(A2, A1)) / 100)} m、${fx(nrm(sub(B2, B1)) / 100)} m），转角相同。`];
    });
  }
});
kp({
  id: 't24-3', task: 't24', title: '基点法求速度',
  sum: '$v_B=v_A+v_{BA}$：平面图形上任一点的速度，等于基点的速度与该点绕基点转动的速度的矢量和。$v_{BA}=AB·ω$，垂直于 AB，指向与 ω 转向一致。',
  how: '取速度已知的点为基点。已知基点速度和另一点速度的方位时，作速度平行四边形，可同时求出该点速度和图形的角速度。',
  w(el) {
    const w = sliderW(el, '0 0 560 370', [{ k: 'p', label: '曲柄转角', min: 0, max: 360, step: 1, val: 50, fmt: v => Math.round(v) + '°' }], P => {
      const m = map([100, 240], 400), Q = cs(P.p), A = m(Q.A), B = m(Q.B), s0 = 220;
      let s = csDraw(m, Q) + vec(A, Q.vA, s0, { c: 'k', l: 'v_A', sd: -1 });
      const tA = [B[0] + Q.vA[0] * s0, B[1] - Q.vA[1] * s0], tB = [B[0] + Q.vB[0] * s0, B[1] - Q.vB[1] * s0];
      s += vec(B, Q.vA, s0, { c: 'g', dash: 1, l: 'v_A', sd: -1 }) + (nrm(Q.vBA) * s0 > 4 ? D.arrow(...tA, ...tB, { c: 'g', l: 'v_{BA}', lp: [(tA[0] + tB[0]) / 2 + 26, (tA[1] + tB[1]) / 2 + 4] }) : '') + vec(B, Q.vB, s0, { c: 'r', l: 'v_B', sd: -1 });
      return [s, `$v_A=OA·ω_0$ = 0.40 m/s，$ω_{AB}$ = ${fx(Math.abs(Q.wAB))} rad/s（${rot(Q.wAB) || '瞬时为零'}）<br>$v_{BA}=AB·ω_{AB}$ = ${fx(nrm(Q.vBA))} m/s，$v_B$ = <b>${fx(Math.abs(Q.vB[0]))} m/s</b>`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'p', 1.2, 360, 0);
  }
});
kp({
  id: 't24-4', task: 't24', title: '速度投影定理',
  sum: '平面图形上任意两点的速度在这两点连线上的投影相等：$[v_B]_{AB}=[v_A]_{AB}$。',
  how: '已知一点速度的大小和方向、另一点速度的方位，列一个投影式就能求出后者的大小；它求不出图形的角速度。',
  w(el) {
    sliderW(el, '0 0 420 330', [{ k: 'p', label: '规尺倾角 φ', min: 20, max: 70, step: 1, val: 40, fmt: v => v + '°' }], P => {
      const p = P.p * RAD, m = map([80, 290], 230), A = m([Math.cos(p), 0]), B = m([0, Math.sin(p)]), sv = 70, vB = 1 / Math.tan(p);
      let s = D.hatch(115, 301, 360, 301, 1) + D.hatch(69, 40, 69, 270, 1) + D.ln(...pol(...A, 40, 180 - P.p + 180), ...pol(...B, 60, 180 - P.p), 'dsh') + D.rod([A, B]) + blk(A) + blk(B, 90) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 });
      s += D.txt(A[0] + 4, A[1] + 34, 'A') + D.txt(B[0] - 28, B[1] + 6, 'B') + D.arc(...A, 44, 180 - P.p, 180, 'φ', { lo: 12 });
      s += D.af(...A, sv, 180, { c: 'k', g: 0, l: 'v_A', lp: [A[0] - sv - 4, A[1] - 12] }) + D.af(...B, sv * vB, 90, { c: 'r', g: 0, l: 'v_B', lp: [B[0] + 22, B[1] - sv * vB + 6] });
      const tA = [A[0] - sv, A[1]], fA = foot(A, B, tA), tB = [B[0], B[1] - sv * vB], fB = foot(A, B, tB);
      s += D.ln(...tA, ...fA, 'dsh h') + D.ln(...tB, ...fB, 'dsh h') + `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(fA[0])}" y2="${f(fA[1])}" style="stroke:var(--hl);stroke-width:5;opacity:.6"/><line x1="${f(B[0])}" y1="${f(B[1])}" x2="${f(fB[0])}" y2="${f(fB[1])}" style="stroke:var(--hl);stroke-width:5;opacity:.6"/>`;
      return [s, `取 $v_A$ = 1 m/s。$[v_A]_{AB}=v_Acosφ$ = ${fx(Math.cos(p))} m/s，$[v_B]_{AB}=v_Bsinφ$<br>两者相等 ⇒ $v_B=v_Acotφ$ = <b>${fx(vB)} m/s</b>`];
    });
  }
});
kp({
  id: 't24-5', task: 't24', title: '速度瞬心',
  sum: '每一瞬时，平面图形上（或其延拓部分上）唯一存在速度为零的点 C，称为速度瞬心。图形上各点的速度 $v_M=MC·ω$，垂直于 MC，指向图形转动的一方。',
  how: '该瞬时图形的运动可看作绕瞬心的瞬时转动。瞬心的位置随时间改变；瞬心的速度为零，加速度一般不为零。',
  w(el) {
    const w = sliderW(el, '0 0 490 400', [{ k: 'p', label: '曲柄转角', min: 0, max: 360, step: 1, val: 35, fmt: v => Math.round(v) + '°' }], P => {
      const m = map([90, 300], 300), Q = cs(P.p), A = m(Q.A), B = m(Q.B), Cs = Q.C && m(Q.C), show = inb(Cs, 20, 20, 480, 390), s0 = 160;
      let s = csDraw(m, Q);
      if (show) {
        s += D.ln(...m([0, 0]), ...Cs, 'dsh') + D.ln(...B, ...Cs, 'dsh') + ic(Cs, 'C', {}, [14, 4]);
        for (let i = 1; i < 4; i++) { const q = add(Q.A, mul(sub(Q.B, Q.A), i / 4)); s += D.ln(...m(q), ...Cs, 'dsh'); }
      }
      for (let i = 0; i <= 4; i++) { const q = add(Q.A, mul(sub(Q.B, Q.A), i / 4)), v = add(Q.vA, kx(Q.wAB, sub(q, Q.A))); s += vec(m(q), v, s0, { c: i % 4 ? 'g' : 'u', l: i === 0 ? 'v_A' : i === 4 ? 'v_B' : '', sd: i ? -1 : 1 }); }
      const ro = Math.abs(Q.wAB) < 1e-3 ? '该瞬时 $ω_{AB}$ = 0，瞬心在无穷远，连杆瞬时平移。' : `AC = ${fx(nrm(sub(Q.A, Q.C)))} m，BC = ${fx(Math.abs(Q.C[1]))} m${show ? '' : '（C 在图外）'}<br>$ω_{AB}=#frac{v_A}{AC}$ = <b>${fx(Math.abs(Q.wAB))} rad/s</b>，$v_B=BC·ω_{AB}$ = <b>${fx(Math.abs(Q.vB[0]))} m/s</b>`;
      return [s, ro];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'p', 1, 360, 0);
  }
});
kp({
  id: 't24-6', task: 't24', title: '确定瞬心位置的方法',
  sum: '① 已知两点速度方向且不平行：瞬心在两速度垂线的交点。② 两速度平行且都垂直于 AB、大小不等：瞬心在 AB 连线与两速度矢端连线的交点。③ 两速度大小相等、方向相同：瞬心在无穷远，图形瞬时平移。④ 沿固定面纯滚动：接触点是瞬心。',
  how: '瞬时平移时各点速度相同、角速度为零，但各点加速度不同。',
  w(el) {
    const blob = (cx, cy) => `<path d="M${cx - 120},${cy - 10} C${cx - 120},${cy - 110} ${cx + 60},${cy - 120} ${cx + 120},${cy - 50} C${cx + 170},${cy + 10} ${cx + 110},${cy + 110} ${cx},${cy + 100} C${cx - 80},${cy + 95} ${cx - 120},${cy + 60} ${cx - 120},${cy - 10} Z" class="body"/>`;
    stepW(el, '0 0 460 290', ['速度方向不平行', '速度平行且垂直于 AB', '瞬时平移', '纯滚动'], k => {
      let s = '';
      if (k === 0) {
        const A = [130, 110], B = [300, 90], C = [190, 250], vv = P => dg([-(P[1] - C[1]), -(P[0] - C[0])]), uA = vv(A), uB = vv(B);
        s += blob(220, 140) + D.ln(...A, ...C, 'dsh h') + D.ln(...B, ...C, 'dsh h') + D.rt(...A, dg([C[0] - A[0], A[1] - C[1]]), uA, 9) + D.rt(...B, dg([C[0] - B[0], B[1] - C[1]]), uB, 9);
        s += D.af(...A, 70, uA, { c: 'u', g: 0, l: 'v_A' }) + D.af(...B, 60, uB, { c: 'u', g: 0, l: 'v_B' }) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.txt(A[0] - 14, A[1] + 4, 'A') + D.txt(B[0] - 4, B[1] - 14, 'B') + ic(C, 'C', {}, [16, 4]);
        return [s, '过 A、B 分别作 $v_A$、$v_B$ 的垂线，交点 C 即瞬心。AC、BC 求出后，$ω=#frac{v_A}{AC}$。'];
      }
      if (k === 1) {
        const draw = (x, vb, va) => { const B = [x, 70], A = [x, 140], C = [x, 140 + 70 * va / (vb - va)]; let t = D.ln(x, 50, x, 250, 'dsh') + D.af(...B, vb, 0, { c: 'u', g: 0, l: 'v_B' }) + D.af(...A, Math.abs(va), va > 0 ? 0 : 180, { c: 'u', g: 0, l: 'v_A' }) + D.ln(B[0] + vb, B[1], ...(C[1] > 250 ? [C[0], C[1]] : C), 'dsh h') + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.txt(x - 14, 70, 'B') + D.txt(x - 14, va > 0 ? 136 : 160, 'A') + ic(C, 'C', {}, [-14, 18]); return t; };
        s += draw(70, 110, 50) + draw(300, 100, -40);
        return [s, '两速度垂直于 AB、大小不等：同向时瞬心在 AB 延长线上，反向时在 A、B 之间，都在两矢端连线与 AB 的交点处。'];
      }
      if (k === 2) {
        const A = [150, 170], B = [190, 80];
        s += blob(220, 140) + D.ln(A[0], 40, A[0], 260, 'dsh') + D.ln(B[0], 40, B[0], 260, 'dsh') + D.af(...A, 90, 0, { c: 'u', g: 0, l: 'v_A' }) + D.af(...B, 90, 0, { c: 'u', g: 0, l: 'v_B' }) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.txt(A[0] - 14, A[1] - 6, 'A') + D.txt(B[0] - 14, B[1] - 6, 'B');
        return [s, '$v_A=v_B$：两条垂线平行，瞬心在无穷远。该瞬时 ω = 0，各点速度相同，但加速度不同。'];
      }
      const O = [220, 140], R = 100;
      s += D.hatch(60, 240, 390, 240, 1) + wheel(O, R, 30) + D.af(...O, 50, 0, { c: 'k', g: 0, l: 'v_O' }) + D.af(O[0], 40, 100, 0, { c: 'u', g: 0, l: '2v_O', lp: [O[0] + 120, 36] }) + ic([O[0], 240], 'C', {}, [16, -6]) + D.txt(O[0] - 12, O[1] + 20, 'O');
      return [s, '车轮只滚不滑，接触点 C 与地面无相对滑动，速度为零，就是瞬心：$ω=#frac{v_O}{R}$，最高点速度 $2v_O$。'];
    });
  }
});
kp({
  id: 't24-7', task: 't24', title: '基点法求加速度',
  sum: '$a_B=a_A+a_{BA}^t+a_{BA}^n$。$a_{BA}^t=AB·α$，垂直于 AB；$a_{BA}^n=AB·ω^2$，由 B 指向基点 A。',
  how: '先做速度分析求出 ω。矢量式中最多两个未知量；向垂直于某一未知量的轴投影，一个方程解一个未知量。',
  w(el) {
    const w = sliderW(el, '0 0 560 360', [{ k: 'p', label: '曲柄转角', min: 0, max: 360, step: 1, val: 50, fmt: v => Math.round(v) + '°' }], P => {
      const m = map([100, 180], 400), Q = cs(P.p), A = m(Q.A), B = m(Q.B), s0 = 110;
      const t1 = [B[0] + Q.aA[0] * s0, B[1] - Q.aA[1] * s0], t2 = [t1[0] + Q.an[0] * s0, t1[1] - Q.an[1] * s0], t3 = [t2[0] + Q.at[0] * s0, t2[1] - Q.at[1] * s0];
      let s = csDraw(m, Q) + vec(A, Q.aA, s0, { c: 'k', l: 'a_A', sd: -1 });
      s += vec(B, Q.aA, s0, { c: 'g', dash: 1, l: '' }) + vec(t1, Q.an, s0, { c: 'g', l: '' }) + vec(t2, Q.at, s0, { c: 'g', l: aL('t', 'BA'), mid: 1 }) + vec(B, Q.aB, s0, { c: 'r', l: 'a_B', sd: -1 });
      return [s, `$a_A=OA·ω_0^2$ = 0.80 m/s²，$ω_{AB}$ = ${fx(Math.abs(Q.wAB))} rad/s，$a_{BA}^n$ = ${fx(nrm(Q.an))} m/s²<br>$α_{AB}$ = ${fx(Math.abs(Q.al))} rad/s²，$a_{BA}^t$ = ${fx(nrm(Q.at))} m/s²，$a_B$ = <b>${fx(Math.abs(Q.aB[0]))} m/s²</b>`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'p', 1.2, 360, 0);
  }
});
kp({
  id: 't24-8', task: 't24', title: '纯滚动车轮的速度和加速度',
  sum: '半径为 R 的车轮沿直线只滚不滑：接触点 C 是速度瞬心，$ω=#frac{v_O}{R}$，$α=#frac{a_O}{R}$。C 点速度为零，加速度 $a_C=Rω^2=#frac{v_O^2}{R}$，指向轮心。',
  how: '轮缘上各点速度垂直于该点与 C 的连线，大小与到 C 的距离成正比，最高点为 $2v_O$。',
  w(el) {
    const w = sliderW(el, '0 0 460 300', [
      { k: 'v', label: '轮心速度 v_O', min: 0.5, max: 2, step: 0.1, val: 1, fmt: v => n1(v) + ' m/s' },
      { k: 'th', label: '车轮转角', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' }
    ], P => {
      const R = 0.5, O = [200, 140], Rp = 90, C = [O[0], O[1] + Rp], om = P.v / R, sv = 34;
      let s = D.hatch(40, C[1], 400, C[1], 1) + wheel(O, Rp, -P.th);
      for (let i = 0; i < 8; i++) { const a = i * 45, p = pol(...O, Rp, a), rp = [(p[0] - C[0]) / Rp * R, -(p[1] - C[1]) / Rp * R], v = kx(-om, rp); if (i !== 6) s += vec(p, v, sv, { c: 'u', l: '' }) + `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" class="kdot"/>`; }
      s += vec(O, [P.v, 0], sv, { c: 'k', l: 'v_O', lp: [O[0] + P.v * sv + 8, O[1] - 10] }) + D.af(C[0] + 40, C[1] - 4, om * om * R * 9, 90, { c: 'r', g: 0, l: 'a_C', lp: [C[0] + 62, C[1] - om * om * R * 9 + 2] }) + ic(C, 'C', {}, [-16, -6]) + D.txt(O[0] - 16, O[1] - 8, 'O');
      return [s, `ω = $#frac{v_O}{R}$ = ${fx(om)} rad/s（顺时针），最高点 v = $2v_O$ = <b>${fx(2 * P.v)} m/s</b><br>$v_C$ = 0，$a_C=#frac{v_O^2}{R}$ = <b>${fx(P.v * P.v / R)} m/s²</b>，指向轮心（与 $a_O$ 无关）`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'th', 2, 360, 0);
  }
});

/* ================= 例题 ================= */

/* ---------- 任务实施：车轮接触点的加速度 ---------- */
reg({
  id: 'e24-0', nav: '实施', short: '车轮接触点加速度', no: '任务实施',
  tag: '任务四 · 任务描述与实施 · 图 2-4-1、图 2-4-22',
  title: '车轮沿直线纯滚动，求接触点 C 的加速度',
  orig: '半径为 R 的车轮沿直线轨道做无滑动的滚动，如图 2-4-1 所示。已知在某瞬时轮心 O 的速度为 $v_O$，加速度为 $a_O$，试求车轮与轨道的接触点 C 的加速度。',
  given: '半径 R；轮心速度 $v_O$、加速度 $a_O$（水平向右）；只滚不滑', ask: '接触点 C 的加速度 $a_C$',
  kp: ['t24-8', 't24-6', 't24-7'],
  sum: ['纯滚动车轮接触点的加速度', '$a_C=#frac{v_O^2}{R}$，由 C 指向轮心 O'],
  variants: [{
    phn: PHN, ph: [0, 1, 1, 2, 3],
    kst: { 1: ['t24-6'], 3: ['t24-7'], 4: ['t24-8'] },
    qz: { 3: ['$a_{CO}^t$ 沿什么方向？', ['水平向左，与 $a_O$ 相反', '水平向右，与 $a_O$ 相同', '铅直，指向 O'], 0, 'α 顺时针，C 在 O 正下方，C 绕 O 的切向加速度水平向左，大小 Rα = $a_O$。'] },
    params: { th: { label: '车轮转角', min: 0, max: 180, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const R = 70, O = [220, 160], C = [O[0], O[1] + R];
      let s = gnd(90, 400, C[1], R * P.th * RAD) + wheel(O, R, -P.th) + D.txt(O[0] - 14, O[1] - 10, 'O') + D.txt(C[0] - 14, C[1] + 22, 'C');
      s += D.af(...O, 56, 0, { c: 'k', g: 0, l: 'v_O', lp: [O[0] + 50, O[1] - 12] }) + D.af(O[0] + R + 14, O[1] - 30, 46, 0, { c: 'k', g: 0, l: 'a_O', lp: [O[0] + R + 40, O[1] - 42] });
      s += ic(C, '', { s: 1 }) + D.couple(...O, 30, true, 'ω', { c: 'r', s: 1, a1: 160, a2: 40, lp: [O[0] - 34, O[1] - 30] }) + D.couple(...O, 44, true, 'α', { c: 'r', s: 2, a1: 240, a2: 190, lp: [O[0] - 58, O[1] + 34] });
      s += D.af(...C, 46, 0, { c: 'g', g: 0, dash: 1, s: 3, l: 'a_O', lp: [C[0] + 54, C[1] - 8] }) + D.af(...C, 46, 180, { c: 'g', g: 0, s: 3, l: aL('t', 'CO'), lp: [C[0] - 60, C[1] - 10] }) + D.af(...C, 50, 90, { c: 'g', g: 0, s: 3, u: 4, l: aL('n', 'CO'), lp: [C[0] + 24, C[1] - 34] });
      s += D.af(...C, 50, 90, { c: 'r', g: 0, s: 4, l: 'a_C', lp: [C[0] + 20, C[1] - 34] });
      return s;
    },
    steps: [
      ['读题', '车轮做平面运动。已知轮心 O 的速度 $v_O$、加速度 $a_O$，只滚不滑，求接触点 C 的加速度。'],
      ['角速度', '纯滚动时接触点 C 是速度瞬心：$$ω=#frac{v_O}{R}$$由 $v_O$ 向右判断，ω 顺时针。'],
      ['角加速度', '上式任一瞬时都成立，R 为常量，对 t 求导：$$α=#frac{dω}{dt}=#frac{1}{R}#frac{dv_O}{dt}=#frac{a_O}{R}$$'],
      ['基点法', '以 O 为基点：$$a_C=a_O+a_{CO}^t+a_{CO}^n$$$a_{CO}^t=Rα=a_O$，水平向左；$a_{CO}^n=Rω^2=#frac{v_O^2}{R}$，由 C 指向 O。'],
      ['结果', '$a_O$ 与 $a_{CO}^t$ 等值反向，相互抵消：$$a_C=a_{CO}^n=#frac{v_O^2}{R}$$瞬心 C 的速度为零，加速度不为零，指向轮心。']
    ]
  }],
  write: [['解：车轮做平面运动，接触点 C 为速度瞬心。'], '$ω=#frac{v_O}{R}$（顺时针），$α=#frac{dω}{dt}=#frac{a_O}{R}$', ['以 O 为基点：'], '$a_C=a_O+a_{CO}^t+a_{CO}^n$', '$a_{CO}^t=Rα=a_O$（与 $a_O$ 反向），$a_{CO}^n=Rω^2=#frac{v_O^2}{R}$（指向 O）', '$a_C=a_{CO}^n=#frac{v_O^2}{R}$', ['答：$a_C=#frac{v_O^2}{R}$，方向由 C 指向轮心 O。']],
  rd: ['只滚不滑，接触点速度为零。', 'ω = v_O/R 对任意瞬时成立，才能对时间求导得 α。', '', '基点选运动已知的轮心 O。', 'C 在 O 正下方：切向分量水平，法向分量铅直向上。', '水平方向两项抵消，只剩法向分量。'],
  ans: '$a_C=#frac{v_O^2}{R}$，由 C 指向轮心 O。',
  pit: ['瞬心的速度为零，加速度不为零。', '不能把 $a_C$ 写成 $Rα$，C 点相对 O 还有法向加速度。']
});

/* ---------- 例 2-4-1 椭圆规（基点法、速度投影法） ---------- */
function ellBase(P, o = {}) {
  const p = P.p * RAD, m = map([90, 330], 250), A = m([Math.cos(p), 0]), B = m([0, Math.sin(p)]), O = m([0, 0]);
  let s = D.arrow(O[0] - 20, O[1], O[0] + 320, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [O[0] + 330, O[1] + 5] }) + D.arrow(O[0], O[1] + 20, O[0], O[1] - 290, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] + 12, O[1] - 284] });
  s += D.hatch(O[0] + 60, O[1] + 11, O[0] + 290, O[1] + 11, 1) + D.hatch(O[0] - 11, O[1] - 260, O[0] - 11, O[1] - 60, 1);
  s += D.rod([A, B]) + blk(A) + blk(B, 90) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.txt(O[0] - 14, O[1] + 20, 'O') + D.txt(A[0] + 4, A[1] + 34, 'A') + D.txt(B[0] + 24, B[1] + 22, 'B') + D.arc(...A, 30, 180 - P.p, 180, 'φ', { lo: 10 });
  return { s, A, B, O, m, p };
}
const ELLP = { p: { label: '规尺倾角 φ', min: 25, max: 70, step: 1, val: 40, fmt: v => Math.round(v) + '°' } };
reg({
  id: 'e24-1', nav: '例1', short: '椭圆规（基点法）', no: '例 2-4-1',
  tag: '任务四 · 例 2-4-1 · 图 2-4-8', title: '椭圆规：已知滑块 A 的速度，求滑块 B 的速度和规尺的角速度',
  orig: '椭圆规如图 2-4-8 所示，滑块 A 和 B 分别沿互相垂直的滑道 Ox、Oy 滑动，在图示位置时，已知滑块 A 的速度 $v_A$，规尺长度 AB = l，求滑块 B 的速度及规尺 AB 的角速度。',
  given: '$v_A$（水平向左）；AB = l；AB 与 x 轴夹角 φ', ask: '$v_B$、$ω_{AB}$',
  kp: ['t24-1', 't24-2', 't24-3', 't24-4'],
  sum: ['椭圆规滑块 B 的速度、规尺角速度', '$v_B=v_Acotφ$，$ω_{AB}=#frac{v_A}{lsinφ}$（顺时针）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t24-1', 't24-3'], 4: ['t24-4'] },
    qz: { 1: ['选哪个点作基点？', ['A，速度大小和方向都已知', 'B，速度方向已知'], 0, '基点选运动已知的点，矢量式中只剩 $v_B$ 的大小和 $v_{BA}$ 的大小两个未知量。'] },
    params: ELLP, anim: { k: 'p', speed: 12, mode: 'bounce' }, tools: [animTool()],
    readout: P => { const p = P.p * RAD; return `φ = ${P.p}°：$v_B=v_Acotφ$ = <b>${fx(1 / Math.tan(p))} $v_A$</b>，$ω_{AB}=#frac{v_A}{lsinφ}$ = <b>${fx(1 / Math.sin(p))} $v_A/l$</b>`; },
    svg(P) {
      const { s: s0, A, B, p } = ellBase(P), sv = 64, vB = sv / Math.tan(p), vBA = sv / Math.sin(p), tA = [B[0] - sv, B[1]], tB = [B[0], B[1] - vB];
      let s = s0 + D.af(...A, sv, 180, { c: 'k', g: 0, l: 'v_A', lp: [A[0] - sv - 4, A[1] - 12] });
      s += D.g(D.ln(B[0], B[1] + 40, B[0], B[1] - vB - 30, 'dsh h') + D.ln(...pol(...B, 30, -P.p), ...pol(...B, vBA + 20, 180 - P.p - 90 + 180), 'dsh h'), { s: 1, u: 2 });
      s += D.af(...B, sv, 180, { c: 'g', g: 0, dash: 1, s: 2, l: 'v_A', lp: [B[0] - sv - 2, B[1] + 20] }) + D.af(...B, vBA, 90 - P.p, { c: 'g', g: 0, s: 2, l: 'v_{BA}', lp: pol(...B, vBA + 18, 90 - P.p) }) + D.ln(...tA, ...tB, 'dsh', { s: 2 }) + D.ln(...pol(...B, vBA, 90 - P.p), ...tB, 'dsh', { s: 2 });
      s += D.af(...B, vB, 90, { c: 'r', g: 0, s: 2, l: 'v_B', lp: [B[0] - 38, B[1] - vB + 8] }) + D.couple(...pol(...A, 120, 180 - P.p), 24, true, 'ω', { c: 'r', s: 3, lp: pol(...pol(...A, 120, 180 - P.p), 38, -P.p) });
      const fA = foot(A, B, [A[0] - sv, A[1]]), fB = foot(A, B, tB);
      s += D.ln(A[0] - sv, A[1], ...fA, 'dsh h', { s: 4 }) + D.ln(...tB, ...fB, 'dsh h', { s: 4 });
      return s;
    },
    steps: [
      ['读图', '滑块 A、B 分别沿 Ox、Oy 滑动，规尺 AB = l，与 x 轴夹角 φ。$v_A$ 水平向左，已知；$v_B$ 沿 Oy，大小未知。'],
      ['分析运动', '滑块 A、B 平移，规尺 AB 做平面运动。取速度已知的 A 为基点：$$v_B=v_A+v_{BA}$$$v_B$ 方位铅直，$v_{BA}$ 垂直于 AB，两者大小未知。'],
      ['速度平行四边形', '以 $v_A$、$v_{BA}$ 为边作平行四边形，对角线为铅直的 $v_B$，由几何关系：$$v_B=v_Acotφ，v_{BA}=#frac{v_A}{sinφ}$$'],
      ['规尺的角速度', '$$ω_{AB}=#frac{v_{BA}}{l}=#frac{v_A}{lsinφ}$$由 $v_{BA}$ 的指向判断，ω 顺时针。'],
      ['速度投影法', '$v_A$、$v_B$ 向 AB 投影相等：$$v_Bsinφ=v_Acosφ ⇒ v_B=v_Acotφ$$只求速度时用投影法更快；还要求角速度时用基点法。']
    ]
  }],
  write: [['解：滑块 A、B 平移，规尺 AB 平面运动。以 A 为基点：'], '$v_B=v_A+v_{BA}$', ['作速度平行四边形，由几何关系得：'], '$v_B=v_Acotφ，v_{BA}=#frac{v_A}{sinφ}$', '$ω_{AB}=#frac{v_{BA}}{l}=#frac{v_A}{lsinφ}$（顺时针）', ['或用速度投影定理：$v_Bsinφ=v_Acosφ$，$v_B=v_Acotφ$。'], ['答：$v_B=v_Acotφ$，铅直向上；$ω_{AB}=#frac{v_A}{lsinφ}$，顺时针。']],
  rd: ['', '$v_A$ 已知大小方向，$v_B$ 已知方位，$v_{BA}$ 已知方位，两个未知量。', '', '$v_A$ 与 $v_{BA}$ 的夹角为 90° − φ。', '$v_{BA}=AB·ω$，由 $v_{BA}$ 绕 A 的转向定 ω 的转向。', '$v_A$ 与 AB 夹角 φ，$v_B$ 与 AB 夹角 90° − φ。'],
  ans: '$v_B=v_Acotφ$（铅直向上），$ω_{AB}=#frac{v_A}{lsinφ}$（顺时针）。',
  pit: ['$v_{BA}$ 垂直于 AB，不沿 AB。', '速度投影法求不出角速度。']
});

/* ---------- 例 2-4-2 四连杆 ---------- */
const FB2 = th => fourBar([0, 0], [1.4434, 0], 0.5, 1, 1.1547, (90 - th) * RAD, -4, 0);
reg({
  id: 'e24-2', nav: '例2', short: '四连杆机构', no: '例 2-4-2',
  tag: '任务四 · 例 2-4-2 · 图 2-4-9', title: '四连杆机构：求点 B 的速度及杆 BC、连杆 AB 的角速度',
  orig: '四连杆机构如图 2-4-9 所示。已知曲柄 OA 的长度 r = 0.5 m，AB = 2r = 1 m，OA 的角速度 ω = 4 rad/s，试求图示位置时（∠ABC = 90°，∠OCB = 60°），点 B 的速度及杆 BC 的角速度和连杆 AB 的角速度。',
  given: 'OA = r = 0.5 m，AB = 1 m，ω = 4 rad/s；图示位置 OA 铅直，∠ABC = 90°，∠OCB = 60°', ask: '$v_B$、$ω_{BC}$、$ω_{AB}$',
  kp: ['t24-1', 't24-3'],
  sum: ['四连杆机构 B 点速度和角速度', '$v_B$ = 1.73 m/s，$ω_{BC}$ = 1.5 rad/s，$ω_{AB}$ = 1 rad/s'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t24-1'], 2: ['t24-3'] },
    qz: { 2: ['$v_A$ 与 AB 的夹角是多少？', ['30°', '60°', '90°'], 0, '$v_A$ 水平，AB 与水平线成 30°。'] },
    params: { th: { label: '曲柄转过的角度', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: { 0: { th: 0 } },
    readout: P => { const R = FB2(P.th); return `$v_B$ = <b>${fx(nrm(R.vB))} m/s</b>，$ω_{AB}$ = ${fx(Math.abs(R.w1))} rad/s（${rot(R.w1)}），$ω_{BC}$ = ${fx(Math.abs(R.w2))} rad/s（${rot(R.w2)}）`; },
    svg(P) {
      const R = FB2(P.th), m = map([90, 330], 180), O = m([0, 0]), C = m([1.4434, 0]), A = m(R.A), B = m(R.B), sv = 40, d0 = P.th === 0;
      let s = D.ln(O[0] - 20, O[1], C[0] + 30, C[1], 'dsh') + D.rod([O, A]) + D.rod([A, B]) + D.rod([B, C]) + D.fixed(...O) + D.fixed(...C) + D.pin(...A) + D.pin(...B);
      s += D.txt(O[0] - 18, O[1] - 6, 'O') + D.txt(C[0] + 18, C[1] - 6, 'C') + D.txt(...pol(...A, 18, 200), 'A') + D.txt(B[0] - 4, B[1] - 16, 'B') + D.couple(...O, 26, true, 'ω', { c: 'k', a1: 150, a2: 40, lp: [O[0] - 32, O[1] - 28] });
      if (d0) s += D.arc(...A, 40, 0, 30, '30°', { lo: 18 }) + D.arc(...C, 36, 120, 180, '60°', { lo: 16 }) + D.rt(...B, 210, 300, 10);
      s += vec(A, R.vA, sv, { c: 'k', l: 'v_A', lp: [A[0] + R.vA[0] * sv + 4, A[1] + 20] });
      const u = sub(R.B, R.A), uu = mul(u, 1 / nrm(u));
      s += D.ln(...m(add(R.B, mul(uu, -0.25))), ...m(add(R.B, mul(uu, 0.6))), 'dsh h', { s: 1, u: 2 });
      const vBA = sub(R.vB, R.vA), tA = [B[0] + R.vA[0] * sv, B[1] - R.vA[1] * sv], tB = [B[0] + R.vB[0] * sv, B[1] - R.vB[1] * sv];
      s += D.g(vec(B, R.vA, sv, { c: 'g', dash: 1, l: 'v_A', lp: [tA[0] + 4, tA[1] + 22] }) + vec(B, vBA, sv, { c: 'g', l: 'v_{BA}', lp: [B[0] + vBA[0] * sv - 30, B[1] - vBA[1] * sv - 2] }) + D.ln(...tA, ...tB, 'dsh') + D.ln(B[0] + vBA[0] * sv, B[1] - vBA[1] * sv, ...tB, 'dsh'), { s: 2 });
      s += vec(B, R.vB, sv, { c: 'r', s: 2, l: 'v_B' });
      s += D.couple(...m(mul(add(R.A, R.B), 0.5)), 20, R.w1 < 0, 'ω_{AB}', { c: 'r', s: 3, lp: add(m(mul(add(R.A, R.B), 0.5)), [8, 40]) }) + D.couple(...m(mul(add(R.B, [1.4434, 0]), 0.5)), 20, R.w2 < 0, 'ω_{BC}', { c: 'r', s: 3, lp: add(m(mul(add(R.B, [1.4434, 0]), 0.5)), [46, 6]) });
      return s;
    },
    steps: [
      ['读图', '曲柄 OA = 0.5 m，ω = 4 rad/s；连杆 AB = 1 m；图示位置 OA 铅直，AB 与水平线成 30°，∠ABC = 90°，∠OCB = 60°。'],
      ['分析运动', 'OA、BC 定轴转动，AB 平面运动。$$v_A=rω=0.5*4=2 #t{m/s}$$垂直于 OA 向右。$v_B$ 垂直于 BC，即沿 AB 方向，大小未知。'],
      ['基点法', '以 A 为基点：$v_B=v_A+v_{BA}$，$v_{BA}$ 垂直于 AB。$v_A$ 与 AB 成 30°：$$v_B=v_Acos30°=1.73 #t{m/s}$$$$v_{BA}=v_Asin30°=1 #t{m/s}$$'],
      ['角速度', 'B 比 O 高 $OA+ABsin30°$ = 1 m：$$BC=#frac{1}{sin60°}=1.155 #t{m}$$$$ω_{BC}=#frac{v_B}{BC}=1.5 #t{rad/s}，ω_{AB}=#frac{v_{BA}}{AB}=1 #t{rad/s}$$'],
      ['检查', '由 $v_B$ 绕 C 的转向，$ω_{BC}$ 顺时针；由 $v_{BA}$ 绕 A 的转向，$ω_{AB}$ 逆时针。']
    ]
  }],
  write: [['解：OA、BC 定轴转动，AB 平面运动。'], '$v_A=rω=0.5*4=2 #t{m/s}$', ['以 A 为基点：$v_B=v_A+v_{BA}$，作速度平行四边形：'], '$v_B=v_Acos30°=1.73 #t{m/s}，v_{BA}=v_Asin30°=1 #t{m/s}$', '$BC=#frac{OA+ABsin30°}{sin60°}=1.155 #t{m}$', '$ω_{BC}=#frac{v_B}{BC}=#frac{1.73}{1.155}=1.5 #t{rad/s}$（顺时针）', '$ω_{AB}=#frac{v_{BA}}{AB}=#frac{1}{1}=1 #t{rad/s}$（逆时针）', ['答：$v_B$ = 1.73 m/s，$ω_{BC}$ = 1.5 rad/s，$ω_{AB}$ = 1 rad/s。']],
  rd: ['', '$v_A$ 垂直于曲柄 OA。', '$v_B$ 垂直于 BC，而 BC ⊥ AB，所以 $v_B$ 沿 AB。', '$v_A$ 在 AB 方向和垂直于 AB 方向的分量。', 'B 到地面的高度为 1 m。', '', ''],
  ans: '$v_B$ = 1.73 m/s，$ω_{BC}$ = 1.5 rad/s（顺时针），$ω_{AB}$ = 1 rad/s（逆时针）。',
  pit: ['$v_B$ 的方位由 BC 定轴转动确定：垂直于 BC。', '$v_{BA}$ 垂直于 AB，作平行四边形时 $v_B$ 是对角线。']
});

/* ---------- 例 2-4-3 椭圆规（瞬心法） ---------- */
reg({
  id: 'e24-3', nav: '例3', short: '椭圆规（瞬心法）', no: '例 2-4-3',
  tag: '任务四 · 例 2-4-3 · 图 2-4-17', title: '用瞬心法求椭圆规滑块 B 和规尺中点 D 的速度',
  orig: '用瞬心法求例 2-4-1 的椭圆规尺中滑块 B 的速度和规尺中点 D 的速度。',
  given: '$v_A$（水平向左）；AB = l；AB 与 x 轴夹角 φ；D 为 AB 中点', ask: '$v_B$、$v_D$',
  kp: ['t24-5', 't24-6'],
  sum: ['椭圆规 B、D 两点的速度（瞬心法）', '$v_B=v_Acotφ$，$v_D=#frac{v_A}{2sinφ}$'],
  variants: [{
    phn: PHN, ph: [0, 2, 3, 3],
    kst: { 1: ['t24-6'], 2: ['t24-5'] },
    qz: { 1: ['规尺 AB 的瞬心在哪里？', ['过 A 的铅直线与过 B 的水平线的交点', '原点 O', 'AB 的中点'], 0, '$v_A$ 水平，其垂线铅直；$v_B$ 铅直，其垂线水平。'] },
    params: ELLP, anim: { k: 'p', speed: 12, mode: 'bounce' }, tools: [animTool()],
    readout: P => { const p = P.p * RAD; return `φ = ${P.p}°：$ω=#frac{v_A}{lsinφ}$ = ${fx(1 / Math.sin(p))} $v_A/l$，$v_B$ = <b>${fx(1 / Math.tan(p))} $v_A$</b>，$v_D$ = <b>${fx(0.5 / Math.sin(p))} $v_A$</b>`; },
    svg(P) {
      const { s: s0, A, B, m, p } = ellBase(P), sv = 64, C = m([Math.cos(p), Math.sin(p)]), Dm = m([Math.cos(p) / 2, Math.sin(p) / 2]);
      let s = s0 + D.af(...A, sv, 180, { c: 'k', g: 0, l: 'v_A', lp: [A[0] - sv - 4, A[1] - 12] }) + `<circle cx="${f(Dm[0])}" cy="${f(Dm[1])}" r="4" class="kdot"/>` + D.txt(Dm[0] - 4, Dm[1] + 26, 'D');
      s += D.g(D.ln(A[0], A[1] + 20, C[0], C[1] - 30, 'dsh') + D.ln(B[0] - 20, B[1], C[0] + 30, C[1], 'dsh') + ic(C, 'C', {}, [14, -6]), { s: 1 });
      s += D.ln(...Dm, ...C, 'dsh h', { s: 2 }) + D.couple(...C, 22, true, 'ω', { c: 'r', s: 2, a1: 0, a2: -110, lp: [C[0] + 34, C[1] + 30] });
      const vD = kx(-1 / Math.sin(p), sub([Math.cos(p) / 2, Math.sin(p) / 2], [Math.cos(p), Math.sin(p)]));
      s += D.af(...B, sv / Math.tan(p), 90, { c: 'r', g: 0, s: 3, l: 'v_B', lp: [B[0] - 38, B[1] - sv / Math.tan(p) + 8] }) + vec(Dm, vD, sv, { c: 'r', s: 3, l: 'v_D', sd: -1 });
      return s;
    },
    steps: [
      ['读题', '规尺 AB 做平面运动。$v_A$ 水平向左，已知；$v_B$ 铅直，大小未知。D 为 AB 中点。'],
      ['找瞬心', '过 A、B 分别作 $v_A$、$v_B$ 的垂线，交点 C 就是 AB 的速度瞬心。OACB 为矩形：$$AC=lsinφ，BC=lcosφ，DC=#frac{l}{2}$$'],
      ['角速度', '$$ω=#frac{v_A}{AC}=#frac{v_A}{lsinφ}$$由 $v_A$ 的方向判断，ω 顺时针。'],
      ['各点速度', '$$v_B=BC·ω=v_Acotφ$$$$v_D=DC·ω=#frac{v_A}{2sinφ}$$$v_D$ 垂直于 DC，指向左上方。']
    ]
  }],
  write: [['解：规尺 AB 平面运动。过 A、B 作 $v_A$、$v_B$ 的垂线，交点 C 为瞬心。'], '$ω=#frac{v_A}{AC}=#frac{v_A}{lsinφ}$（顺时针）', '$v_B=BC·ω=lcosφ·#frac{v_A}{lsinφ}=v_Acotφ$', '$v_D=DC·ω=#frac{l}{2}·#frac{v_A}{lsinφ}=#frac{v_A}{2sinφ}$', ['答：$v_B=v_Acotφ$，铅直向上；$v_D=#frac{v_A}{2sinφ}$，垂直于 DC 指向左上方。']],
  rd: ['速度垂线的交点就是瞬心。', 'AC 为矩形 OACB 的一边，等于 OB = lsinφ。', 'BC = OA = lcosφ。', 'DC 是矩形对角线的一半。'],
  ans: '$v_B=v_Acotφ$，$v_D=#frac{v_A}{2sinφ}$（垂直于 DC，指向左上方）。',
  pit: ['瞬心 C 不在规尺上，在规尺的延拓部分上。']
});

/* ---------- 例 2-4-4 火车车轮 ---------- */
reg({
  id: 'e24-4', nav: '例4', short: '火车车轮', no: '例 2-4-4',
  tag: '任务四 · 例 2-4-4 · 图 2-4-18', title: '火车车轮纯滚动，求轮上 A、B、D 三点的速度',
  orig: '火车以 10 m/s 的速度在直线轨道上行驶，设车轮做无滑动的滚动，车轮半径 R = 0.5 m，求车轮上 A、B、D 三点的速度（图 2-4-18）。',
  given: '$v_O$ = 10 m/s，R = 0.5 m；A 在最高点，B、D 在水平直径两端', ask: '$v_A$、$v_B$、$v_D$',
  kp: ['t24-5', 't24-8'],
  sum: ['火车车轮 A、B、D 三点的速度', '$v_A$ = 20 m/s，$v_B=v_D$ = 14.1 m/s'],
  variants: [{
    phn: PHN, ph: [0, 2, 3],
    kst: { 1: ['t24-8'], 2: ['t24-5'] },
    qz: { 1: ['车轮的速度瞬心在哪里？', ['轮与轨道的接触点 C', '轮心 O', '最高点 A'], 0, '只滚不滑，接触点相对轨道无滑动，速度为零。'] },
    params: { th: { label: '车轮转角', min: 0, max: 180, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const R = 90, O = [220, 160], C = [O[0], O[1] + R], A = [O[0], O[1] - R], B = [O[0] + R, O[1]], Dd = [O[0] - R, O[1]], sv = 5;
      let s = gnd(80, 400, C[1], R * P.th * RAD) + wheel(O, R, -P.th) + D.txt(O[0] - 14, O[1] + 22, 'O') + D.txt(A[0] - 14, A[1] - 8, 'A') + D.txt(B[0] - 6, B[1] - 12, 'B') + D.txt(Dd[0] - 16, Dd[1] - 6, 'D');
      s += D.af(...O, 50, 0, { c: 'k', g: 0, l: 'v_O', lp: [O[0] + 50, O[1] - 12] }) + D.g(ic(C, 'C', {}, [16, -6]) + D.ln(...C, ...A, 'dsh h') + D.ln(...C, ...B, 'dsh h') + D.ln(...C, ...Dd, 'dsh h') + D.couple(...O, 34, true, 'ω', { c: 'r', a1: 250, a2: 200, lp: [O[0] - 50, O[1] + 46] }), { s: 1 });
      s += D.af(...A, 20 * sv, 0, { c: 'r', g: 0, s: 2, l: 'v_A', lp: [A[0] + 100, A[1] - 12] }) + D.af(...B, 14.14 * sv, -45, { c: 'r', g: 0, s: 2, l: 'v_B', lp: pol(...B, 88, -30) }) + D.af(...Dd, 14.14 * sv, 45, { c: 'r', g: 0, s: 2, l: 'v_D', lp: pol(...Dd, 84, 62) });
      return s;
    },
    steps: [
      ['读图', '车轮沿直线轨道只滚不滑，$v_O$ = 10 m/s，R = 0.5 m。A 为最高点，B、D 为水平直径的两端。'],
      ['瞬心和角速度', '接触点 C 是速度瞬心：$$ω=#frac{v_O}{R}=#frac{10}{0.5}=20 #t{rad/s}$$由 $v_O$ 向右判断，ω 顺时针。'],
      ['各点速度', '$AC=2R$，$BC=DC=#sqrt{2}R$：$$v_A=2Rω=20 #t{m/s}$$$$v_B=v_D=#sqrt{2}Rω=14.1 #t{m/s}$$方向分别垂直于 AC、BC、DC。']
    ]
  }],
  write: [['解：车轮只滚不滑，接触点 C 为速度瞬心。'], '$ω=#frac{v_O}{R}=#frac{10}{0.5}=20 #t{rad/s}$（顺时针）', '$v_A=AC·ω=2Rω=2*0.5*20=20 #t{m/s}$', '$v_B=BC·ω=#sqrt{2}Rω=#sqrt{2}*0.5*20=14.1 #t{m/s}$', '$v_D=DC·ω=#sqrt{2}Rω=14.1 #t{m/s}$', ['答：$v_A$ = 20 m/s，水平向右；$v_B=v_D$ = 14.1 m/s，分别垂直于 BC、DC。']],
  rd: ['', '', '最高点速度是轮心速度的 2 倍。', 'BC 是边长为 R 的正方形的对角线。', ''],
  ans: '$v_A$ = 20 m/s；$v_B=v_D$ = 14.1 m/s，方向分别垂直于 BC、DC。',
  pit: ['轮心 O 不是瞬心，各点速度要按到接触点 C 的距离计算。']
});

/* ---------- 例 2-4-5 滚压机构 ---------- */
function roll5(th) {
  const r = 0.15, l = 0.15 * Math.sqrt(3), R = 0.15, w = 2 * Math.PI, p = (60 + th) * RAD, A = [r * Math.cos(p), r * Math.sin(p)], B = [A[0] + Math.sqrt(l * l - A[1] * A[1]), 0];
  const vA = kx(w, A), wAB = -vA[1] / (B[0] - A[0]), vB = vA[0] + wAB * A[1], C1 = Math.abs(Math.cos(p)) > 1e-3 ? [B[0], B[0] * Math.tan(p)] : null;
  return { A, B, vA, wAB, vB, wB: -vB / R, C1, p };
}
reg({
  id: 'e24-5', nav: '例5', short: '滚压机构', no: '例 2-4-5',
  tag: '任务四 · 例 2-4-5 · 图 2-4-19', title: '滚压机构：求滚子的角速度和滚子前进的速度',
  orig: '图 2-4-19 所示的滚压机构的滚子沿水平面做无滑动的滚动。已知曲柄 OA 长 0.15 m，绕 O 轴的转速 n = 60 r/min，滚子的半径 R = 0.15 m。求当曲柄与水平面的夹角为 60°，且曲柄与连杆垂直时，滚子的角速度与滚子前进的速度。',
  given: 'OA = 0.15 m，n = 60 r/min（逆时针），R = 0.15 m；OA 与水平面成 60°，OA ⊥ AB；B 与 O 同高', ask: '$v_B$、$ω_B$',
  kp: ['t24-5', 't24-6', 't24-8'],
  sum: ['滚压机构滚子的速度和角速度', '$v_B$ = 1.09 m/s（向左），$ω_B$ = 7.26 rad/s（逆时针）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 3],
    kst: { 2: ['t24-6'], 3: ['t24-5'], 4: ['t24-8'] },
    qz: { 2: ['连杆 AB 的瞬心 $C_1$ 在哪里？', ['OA 延长线与过 B 的铅直线的交点', '滚子与地面的接触点', 'O 点'], 0, '$v_A$ ⊥ OA，其垂线是 OA 所在直线；$v_B$ 水平，其垂线是过 B 的铅直线。'] },
    params: { th: { label: '曲柄转过的角度', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: { 0: { th: 0 } },
    readout: P => { const R = roll5(P.th); return `$ω_{AB}$ = ${fx(Math.abs(R.wAB))} rad/s，$v_B$ = <b>${fx(Math.abs(R.vB))} m/s</b>（${R.vB < 0 ? '向左' : '向右'}），$ω_B$ = <b>${fx(Math.abs(R.wB))} rad/s</b>`; },
    svg(P) {
      const R = roll5(P.th), m = map([60, 330], 600), O = m([0, 0]), A = m(R.A), B = m(R.B), Rp = 90, C2 = [B[0], B[1] + Rp], sv = 85, d0 = P.th === 0;
      let s = D.hatch(120, C2[1], 420, C2[1], 1) + D.ln(O[0], O[1], B[0] + Rp + 20, O[1], 'dsh') + wheel(B, Rp, -R.B[0] / 0.15 / RAD) + D.rod([O, A]) + D.rod([A, B]) + D.fixed(...O) + D.pin(...A) + D.pin(...B);
      s += D.txt(O[0] - 18, O[1] - 4, 'O') + D.txt(...pol(...A, 18, dg(R.A) + 30), 'A') + D.txt(B[0] + 14, B[1] + 24, 'B') + D.couple(...O, 30, false, 'ω', { c: 'k', a1: 100, a2: 190, lp: [O[0] - 32, O[1] - 26] });
      if (d0) s += D.arc(...O, 40, 0, 60, '60°', { lo: 16 }) + D.rt(...A, 240, -30, 9);
      s += vec(A, R.vA, sv, { c: 'k', s: 1, l: 'v_A' });
      const C1 = R.C1 && m(R.C1);
      if (inb(C1, 0, 0, 480, 420)) s += D.g(D.ln(...O, ...C1, 'dsh') + D.ln(B[0], B[1] - Rp - 4, ...C1, 'dsh') + ic(C1, 'C_1', {}, [18, 4]), { s: 2 });
      const Mab = mul(add(A, B), 0.5); s += D.couple(...Mab, 18, R.wAB < 0, 'ω_{AB}', { c: 'r', s: 3, lp: [Mab[0] + 6, Mab[1] - 26] });
      s += D.af(...B, Math.abs(R.vB) * sv, R.vB < 0 ? 180 : 0, { c: 'r', g: 0, s: 3, l: 'v_B', lp: [B[0] + (R.vB < 0 ? -1 : 1) * Math.abs(R.vB) * sv + 6, B[1] + 22] });
      s += ic(C2, 'C_2', { s: 4 }, [20, -6]) + D.couple(...B, 34, R.wB < 0, 'ω_B', { c: 'r', s: 4, a1: -80, a2: 10, lp: [B[0] + 50, B[1] + 40] });
      return s;
    },
    steps: [
      ['读图', '曲柄 OA = 0.15 m，n = 60 r/min；滚子半径 R = 0.15 m，沿水平面纯滚动。图示位置 OA 与水平线成 60°，OA ⊥ AB，B 与 O 同高。'],
      ['分析运动', 'OA 定轴转动，AB 和滚子平面运动。$$ω=#frac{πn}{30}=2π #t{rad/s}，v_A=OA·ω=0.3π=0.942 #t{m/s}$$$v_A$ 垂直于 OA。'],
      ['连杆的瞬心', '过 A 作 $v_A$ 的垂线（OA 延长线），过 B 作 $v_B$ 的垂线（铅直线），交点 $C_1$ 为 AB 的瞬心：$$OB=#frac{OA}{cos60°}=0.3 #t{m}，AC_1=#frac{OB}{cos60°}-OA=0.45 #t{m}，BC_1=OBtan60°=0.52 #t{m}$$'],
      ['滚子前进的速度', '$$ω_{AB}=#frac{v_A}{AC_1}=2.09 #t{rad/s}$$$$v_B=BC_1·ω_{AB}=v_A#frac{BC_1}{AC_1}=0.3π*#frac{2}{#sqrt{3}}=1.09 #t{m/s}$$ω_AB 顺时针，$v_B$ 水平向左。'],
      ['滚子的角速度', '滚子与地面的接触点 $C_2$ 是滚子的瞬心：$$ω_B=#frac{v_B}{R}=#frac{1.088}{0.15}=7.26 #t{rad/s}$$由 $v_B$ 向左判断，逆时针。']
    ]
  }],
  write: [['解：OA 定轴转动，连杆 AB、滚子平面运动。'], '$ω=#frac{πn}{30}=2π #t{rad/s}，v_A=OA·ω=0.3π #t{m/s}$', ['过 A、B 作 $v_A$、$v_B$ 的垂线，交点 $C_1$ 为连杆瞬心。'], '$AC_1=0.45 #t{m}，BC_1=0.52 #t{m}$', '$ω_{AB}=#frac{v_A}{AC_1}=2.09 #t{rad/s}$（顺时针）', '$v_B=BC_1·ω_{AB}=v_A#frac{BC_1}{AC_1}=1.09 #t{m/s}$（向左）', ['滚子与地面接触点 $C_2$ 为滚子瞬心：'], '$ω_B=#frac{v_B}{R}=#frac{1.088}{0.15}=7.26 #t{rad/s}$（逆时针）', ['答：滚子前进的速度 $v_B$ = 1.09 m/s，向左；角速度 $ω_B$ = 7.26 rad/s，逆时针。']],
  rd: ['', '转速换算成角速度：ω = πn/30。', '', 'OB = 0.3 m，O$C_1$ = 0.6 m。', '', '', '', ''],
  ans: '$v_B$ = 1.09 m/s（水平向左），$ω_B$ = 7.26 rad/s（逆时针）。',
  pit: ['连杆和滚子各有各的瞬心，不能混用。', 'n 的单位是 r/min，要换算成 rad/s。']
});

/* ---------- 例 2-4-6 曲柄连杆机构的加速度 ---------- */
function cs6(th) {
  const r = 20, l = 100, w0 = 10, e = -40 * Math.SQRT2, p = (45 + th) * RAD, A = [r * Math.cos(p), r * Math.sin(p)], B = [e, A[1] + Math.sqrt(l * l - (e - A[0]) ** 2)], BA = sub(B, A);
  const vA = kx(w0, A), wAB = vA[0] / BA[1], vB = vA[1] + wAB * BA[0], aA = mul(A, -w0 * w0), al = (aA[0] - wAB * wAB * BA[0]) / BA[1], aB = aA[1] + al * BA[0] - wAB * wAB * BA[1];
  const C = Math.abs(Math.sin(p)) > 1e-3 ? [B[1] / Math.tan(p), B[1]] : null;
  return { A, B, vA, wAB, vB, aA, al, aB, C, an: mul(BA, -wAB * wAB), at: kx(al, BA) };
}
reg({
  id: 'e24-6', nav: '例6', short: '曲柄连杆加速度', no: '例 2-4-6',
  tag: '任务四 · 例 2-4-6 · 图 2-4-21', title: '曲柄连杆机构：求连杆的角速度、角加速度和滑块 B 的加速度',
  orig: '在图 2-4-21 所示的曲柄连杆机构中，曲柄长 OA = 20 cm，以匀角速度 $ω_O$ = 10 rad/s 绕 O 轴逆时针方向转动，连杆 AB 长 l = 100 cm，在图示瞬时，OA ⊥ AB，曲柄与水平线的夹角 φ = 45°，试求该瞬时连杆的角速度 $ω_{AB}$、角加速度 $α_{AB}$ 和滑块 B 的加速度 $a_B$。',
  given: 'OA = 20 cm，$ω_O$ = 10 rad/s（逆时针匀速）；AB = 100 cm；φ = 45°，OA ⊥ AB；滑块 B 沿铅直导轨', ask: '$ω_{AB}$、$α_{AB}$、$a_B$',
  kp: ['t24-6', 't24-7'],
  sum: ['曲柄连杆机构连杆角速度、角加速度和滑块加速度', '$ω_{AB}$ = 2 rad/s，$α_{AB}$ = 16 rad/s²（均顺时针），$a_B$ = 565.7 cm/s²（向下）'],
  variants: [{
    vb: '70 25 600 440', phn: PHN, ph: [0, 1, 2, 3, 3, 4],
    kst: { 1: ['t24-6'], 2: ['t24-7'] },
    qz: { 3: ['只求 $a_B$，投影轴取什么方向最省事？', ['沿 AB 方向（垂直于 $a_{BA}^t$）', '水平方向', '铅直方向'], 0, '沿 AB 投影，$a_{BA}^t$ 和 $a_A$（⊥ AB）的投影都是零，方程只含 $a_B$。'] },
    params: { th: { label: '曲柄转过的角度', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: { 0: { th: 0 } },
    readout: P => { const R = cs6(P.th); return `$ω_{AB}$ = ${fx(Math.abs(R.wAB))} rad/s（${rot(R.wAB)}），$α_{AB}$ = ${fx(Math.abs(R.al), 1)} rad/s²（${rot(R.al)}）<br>$a_B$ = <b>${fx(Math.abs(R.aB), 1)} cm/s²</b>（${R.aB < 0 ? '向下' : '向上'}）`; },
    svg(P) {
      const R = cs6(P.th), m = map([330, 420], 3.2), O = m([0, 0]), A = m(R.A), B = m(R.B), d0 = P.th === 0, sv = 0.35, sa = 0.03, sb = 0.08;
      const u = mul(sub(R.B, R.A), 1 / 100), nl = [-u[1], u[0]];
      let s = D.hatch(B[0] - 12, 40, B[0] - 12, 300, 1) + D.hatch(B[0] + 12, 40, B[0] + 12, 300, -1) + D.rod([O, A]) + D.rod([A, B]) + blk(B, 90) + D.fixed(...O) + D.pin(...A) + D.pin(...B, { r: 4 });
      s += D.txt(O[0] - 18, O[1] - 4, 'O') + D.txt(...pol(...A, 20, dg(R.A) - 60), 'A') + D.txt(B[0] - 34, B[1] - 12, 'B') + D.couple(...O, 24, false, 'ω_O', { c: 'k', a1: 100, a2: 200, lp: [O[0] - 46, O[1] - 16] });
      if (d0) s += D.arc(...O, 36, 0, 45, 'φ', { lo: 12 }) + D.rt(...A, 225, 135, 8);
      const P0 = [A[0] + nl[0] * 14, A[1] - nl[1] * 14];
      s += D.g(vec(P0, R.vA, sv, { c: 'k', l: 'v_A', sd: -1 }), { s: 1, u: 2 }) + (Math.abs(R.vB) * sv > 4 ? D.af(...B, Math.abs(R.vB) * sv, R.vB > 0 ? 90 : 270, { c: 'r', g: 0, s: 1, u: 2, l: 'v_B', lp: [B[0] + 32, B[1] - (R.vB > 0 ? 1 : -1) * Math.abs(R.vB) * sv + 8] }) : '');
      const C = R.C && m(R.C);
      if (inb(C, 110, 30, 640, 455)) s += D.g(D.ln(...O, ...C, 'dsh') + D.ln(B[0] + 16, B[1], ...C, 'dsh') + ic(C, 'C', {}, [14, -8]), { s: 1 });
      const M = m(mul(add(R.A, R.B), 0.5)), M2 = m(add(R.A, mul(sub(R.B, R.A), 0.3)));
      s += D.couple(...M, 18, R.wAB < 0, 'ω_{AB}', { c: 'r', s: 1, lp: [M[0] + 34, M[1] - 18] });
      s += D.ai(...A, nrm(R.aA) * sa, dg(R.aA), { c: 'k', s: 2, g: 6, l: 'a_A', lp: pol(...A, nrm(R.aA) * sa + 20, dg(R.aA) + 180) }) + D.ai(...B, nrm(R.an) * sb, dg(R.an), { c: 'k', s: 2, g: 6, l: aL('n', 'BA'), lp: [B[0] - 62, B[1] - 34] });
      s += D.g(vec(B, mul(nl, -1), 128, { c: 'u', l: aL('t', 'BA') }), { s: 2, u: 4 }) + D.g(D.af(...B, 40, 270, { c: 'u', g: 0, l: 'a_B', lp: [B[0] - 40, B[1] + 46] }), { s: 2, u: 3 });
      s += (Math.abs(R.aB) * sb > 4 ? D.af(...B, Math.abs(R.aB) * sb, R.aB < 0 ? 270 : 90, { c: 'r', g: 0, s: 3, l: 'a_B', lp: [B[0] - 40, B[1] + (R.aB < 0 ? 1 : -1) * Math.abs(R.aB) * sb] }) : '') + vec(B, R.at, sb, { c: 'r', s: 4, l: aL('t', 'BA') });
      s += D.couple(...M2, 18, R.al < 0, 'α_{AB}', { c: 'r', s: 5, lp: [M2[0] - 40, M2[1] + 10] });
      return s;
    },
    steps: [
      ['读图', 'OA = 20 cm，$ω_O$ = 10 rad/s，逆时针匀速；AB = 100 cm；图示 φ = 45°，OA ⊥ AB；滑块 B 沿铅直导轨滑动。'],
      ['速度分析', '$v_A=OA·ω_O$ = 200 cm/s，⊥ OA，恰沿 AB；$v_B$ 铅直。两速度垂线的交点 C 为 AB 的瞬心，△ABC 为等腰直角三角形，CA = AB = 100 cm：$$ω_{AB}=#frac{v_A}{CA}=2 #t{rad/s}$$顺时针。'],
      ['加速度矢量式', '以 A 为基点：$$a_B=a_A+a_{BA}^t+a_{BA}^n$$$a_A=OA·ω_O^2$ = 2000 cm/s²，指向 O；$a_{BA}^n=AB·ω_{AB}^2$ = 400 cm/s²，由 B 指向 A；$a_B$（铅直）和 $a_{BA}^t$（⊥ AB）大小未知，先假设方向。'],
      ['向 η 轴投影', 'η 轴沿 BA，$a_A$、$a_{BA}^t$ 都垂直于 AB，投影为零：$$a_Bcos45°=a_{BA}^n ⇒ a_B=400#sqrt{2}=565.7 #t{cm/s^2}$$正值，向下。'],
      ['向 ξ 轴投影', 'ξ 轴垂直于 AB，沿 OA 方向：$$-a_Bsin45°=-a_A+a_{BA}^t$$$$a_{BA}^t=2000-400=1600 #t{cm/s^2}$$'],
      ['角加速度', '$$α_{AB}=#frac{a_{BA}^t}{AB}=#frac{1600}{100}=16 #t{rad/s^2}$$由 $a_{BA}^t$ 绕 A 的指向判断，顺时针。']
    ]
  }],
  write: [['解：连杆 AB 平面运动。$v_A=OA·ω_O=200 #t{cm/s}$，由瞬心 C 得：'], '$ω_{AB}=#frac{v_A}{CA}=#frac{200}{100}=2 #t{rad/s}$（顺时针）', ['以 A 为基点：$a_B=a_A+a_{BA}^t+a_{BA}^n$'], '$a_A=OA·ω_O^2=2000 #t{cm/s^2}，a_{BA}^n=AB·ω_{AB}^2=400 #t{cm/s^2}$', ['向 η 轴（沿 BA）投影：'], '$a_Bcos45°=a_{BA}^n，a_B=400#sqrt{2}=565.7 #t{cm/s^2}$（向下）', ['向 ξ 轴（⊥ AB）投影：'], '$-a_Bsin45°=-a_A+a_{BA}^t，a_{BA}^t=1600 #t{cm/s^2}$', '$α_{AB}=#frac{a_{BA}^t}{AB}=16 #t{rad/s^2}$（顺时针）', ['答：$ω_{AB}$ = 2 rad/s，$α_{AB}$ = 16 rad/s²，均为顺时针；$a_B$ = 565.7 cm/s²，铅直向下。']],
  rd: ['用瞬心法求角速度最快。', 'C 在 OA 延长线上，CA ⊥ AB。', '', '曲柄匀速，$a_A$ 只有法向分量。', '', '投影轴垂直于 $a_{BA}^t$，消去一个未知量。', '', 'ξ 轴沿 OA 方向，$a_A$ 指向 O，取负。', ''],
  ans: '$ω_{AB}$ = 2 rad/s（顺时针），$α_{AB}$ = 16 rad/s²（顺时针），$a_B$ = 565.7 cm/s²（向下）。',
  pit: ['求加速度前必须先求出 $ω_{AB}$，$a_{BA}^n$ 才能算。', '$a_{BA}^n$ 由 B 指向基点 A，不能画反。']
});

/* ================= 思考与练习 ================= */
const TH = (id, nav, short, no, title, orig, kps, sum, qz, kst, body, write, ans, pit, extra) => reg(Object.assign({
  id, nav, short, think: 1, tag: `P140 · 第 ${no} 题`, title, orig, given: '', ask: '回答', kp: kps, sum,
  variants: [{ qz: { 0: qz }, kst: { 0: kst }, steps: [['解答', body]] }],
  write: [[write]], ans, pit
}, extra || {}));

TH('h24-1', '1', 'v_A 与 v_B 的关系', 1, '平面图形上两点速度的关系；$v_{BA}$ 为什么垂直于 AB；$v_{BA}$ 与 $v_{AB}$ 的区别',
  '平面图形上任意两点 A、B 的速度 $v_A$ 和 $v_B$ 之间有何关系？为什么 $v_{BA}$ 一定与 AB 垂直？$v_{BA}$ 与 $v_{AB}$ 有何不同？',
  ['t24-3', 't24-4', 't24-2'], ['$v_A$、$v_B$ 的关系', '$v_B=v_A+v_{BA}$；$v_{BA}$ ⊥ AB；$v_{AB}=-v_{BA}$'],
  ['$v_{BA}$ 为什么一定垂直于 AB？', ['AB 长度不变，B 相对 A 做圆周运动', '$v_A$ 垂直于 AB', '$v_B$ 垂直于 AB'], 0, '刚体上两点距离不变，B 相对于随 A 平移的动系的轨迹是以 A 为圆心的圆。'], ['t24-3'],
  '关系：$v_B=v_A+v_{BA}$，两者在 AB 上的投影相等。<br>B 相对于随 A 平移的动系，轨迹是以 A 为圆心、AB 为半径的圆，所以 $v_{BA}=AB·ω$ 垂直于 AB。<br>$v_{BA}$ 是 B 绕 A 转动的速度，$v_{AB}$ 是 A 绕 B 转动的速度，大小都是 AB·ω，方向相反。',
  '答：$v_B=v_A+v_{BA}$，两速度在 AB 上的投影相等。AB 长度不变，B 相对 A 做圆周运动，$v_{BA}$ 垂直于 AB。$v_{BA}$ 与 $v_{AB}$ 大小相等（AB·ω），方向相反。',
  '$v_B=v_A+v_{BA}$；$v_{BA}$ ⊥ AB，因为 B 相对 A 做圆周运动；$v_{AB}=-v_{BA}$。', ['$v_{BA}$ 的大小用的是图形的角速度 ω，与基点无关。']);

TH('h24-2', '2', '绕瞬心转动与定轴转动', 2, '平面运动刚体绕速度瞬心的转动与定轴转动有何异同？',
  '做平面运动的刚体绕速度瞬心的转动与刚体绕定轴转动有何异同？',
  ['t24-5', 't24-8'], ['绕瞬心转动与定轴转动', '速度分布相同；瞬心位置在变、加速度不为零，加速度分布不同'],
  ['绕瞬心转动时，各点加速度能否按定轴转动公式、以瞬心为圆心计算？', ['不能', '能'], 0, '瞬心本身有加速度，且位置随时间改变。'], ['t24-5'],
  '相同：在该瞬时，各点速度大小等于到转动中心的距离乘以 ω，方向垂直于该点与转动中心的连线，速度分布规律一样。<br>不同：定轴转动的转轴固定，速度为零，加速度也为零；瞬心只是该瞬时速度为零的点，位置随时间改变，加速度一般不为零，所以各点加速度分布与定轴转动不同。',
  '答：同：该瞬时各点速度的分布规律相同，$v=ω·$到中心的距离，方向垂直于连线。异：定轴转动的转轴固定不动；瞬心位置随时间改变，加速度一般不为零，加速度分布不能按定轴转动计算。',
  '速度分布相同；瞬心是瞬时概念，位置在变、加速度一般不为零，加速度分布不同。', ['不能用 $a_n=MC·ω^2$ 指向瞬心求各点的加速度。']);

TH('h24-3', '3', '关于瞬心的两句话', 3, '“瞬心不在刚体上则无瞬心”“瞬心速度为零、加速度也为零”，这两句话对吗？',
  '“速度瞬心不在平面运动刚体上，则该刚体无速度瞬心”，“瞬心的速度为零，加速度也为零”，这两句话对吗？试做出正确分析。',
  ['t24-5', 't24-6', 't24-8'], ['关于瞬心的两句话', '都不对'],
  ['“瞬心的速度为零，加速度也为零”对吗？', ['不对', '对'], 0, '纯滚动车轮的接触点是瞬心，加速度 $v_O^2/R$，指向轮心。'], ['t24-5', 't24-8'],
  '第一句不对：瞬心可以在刚体的延拓部分上，例如椭圆规规尺的瞬心在尺外；瞬时平移时瞬心在无穷远。<br>第二句不对：瞬心只是该瞬时速度为零的点，加速度一般不为零。例如纯滚动车轮的接触点 C，$a_C=#frac{v_O^2}{R}$，指向轮心。',
  '答：两句都不对。瞬心可以在刚体的延拓部分上（瞬时平移时在无穷远）。瞬心速度为零，加速度一般不为零，如纯滚动车轮接触点的加速度为 $v_O^2/R$。',
  '都不对：瞬心可在刚体的延拓部分上；瞬心加速度一般不为零。', []);

TH('h24-4', '4', '分解与基点；科氏加速度', 4, '平面运动分解的两个运动与基点有无关系？求加速度要不要考虑科氏加速度？',
  '刚体平面运动通常分解为两个运动，它们与基点的选择有无关系？求刚体上各点的加速度时，要不要考虑科氏加速度？',
  ['t24-2', 't24-7'], ['分解与基点；科氏加速度', '平移与基点有关，转动无关；不考虑科氏加速度'],
  ['求平面运动刚体上点的加速度，要不要加科氏加速度？', ['不要，动系随基点平移', '要'], 0, '牵连运动是平移，牵连角速度为零，科氏加速度为零。'], ['t24-2'],
  '平移部分的速度、加速度与基点的选择有关；转动部分的角速度、角加速度与基点的选择无关。<br>不要考虑科氏加速度：动系随基点平移，牵连角速度 $ω_e=0$，$a_C=2ω_e×v_r=0$。',
  '答：随基点的平移与基点选择有关，绕基点的转动（ω、α）与基点选择无关。动系做平移，$ω_e=0$，科氏加速度为零，不必考虑。',
  '平移与基点有关，转动与基点无关；不考虑科氏加速度（动系平移）。', []);

/* ---------- 第 5 题 ---------- */
reg({
  id: 'h24-5', nav: '5', short: 'ω、α 是否相等', think: 1,
  tag: 'P140 · 第 5 题 · 图 2-4-23', title: '已知 $O_1A=O_2B$，判断 $ω_1$ 与 $ω_2$、$α_1$ 与 $α_2$ 是否相等',
  orig: '已知 $O_1A=O_2B$，问在图 2-4-23 所示瞬时，$ω_1$ 与 $ω_2$，$α_1$ 与 $α_2$ 是否相等？', given: '$O_1A=O_2B$', ask: '判断 $ω_1$ 与 $ω_2$、$α_1$ 与 $α_2$ 是否相等',
  kp: ['t24-6', 't24-3'],
  sum: ['$ω_1$、$ω_2$，$α_1$、$α_2$ 是否相等', 'a）$ω_1=ω_2$，$α_1=α_2$；b）$ω_1=ω_2$，$α_1≠α_2$'],
  variants: [{
    label: '图 a', qz: { 0: ['图 a 中 AB 做什么运动？', ['平移', '平面运动，有转动'], 0, '$O_1ABO_2$ 始终是平行四边形，AB 方向不变。'] }, kst: { 0: ['t24-3'] },
    params: { p: { label: '曲柄转角', min: 30, max: 150, step: 1, val: 65, fmt: v => Math.round(v) + '°' } }, anim: { k: 'p', speed: 30, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const O1 = [80, 300], O2 = [300, 300], A = pol(...O1, 130, P.p), B = pol(...O2, 130, P.p);
      let s = D.rod([O1, A]) + D.rod([A, B]) + D.rod([O2, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A) + D.pin(...B) + D.txt(O1[0] - 20, O1[1] - 4, 'O_1') + D.txt(O2[0] - 20, O2[1] - 4, 'O_2') + D.txt(A[0], A[1] - 16, 'A') + D.txt(B[0], B[1] - 16, 'B');
      s += D.couple(...O1, 40, true, 'ω_1', { c: 'k', a1: 150, a2: 40, lp: [O1[0] + 56, O1[1] - 30] }) + D.couple(...O2, 40, true, 'ω_2', { c: 'k', a1: 150, a2: 40, lp: [O2[0] + 56, O2[1] - 30] });
      s += D.af(...A, 50, P.p - 90, { c: 'r', g: 0, s: 1, l: 'v_A' }) + D.af(...B, 50, P.p - 90, { c: 'r', g: 0, s: 1, l: 'v_B' });
      return s;
    },
    steps: [['读图', '$O_1A=O_2B$，且 $O_1A∥O_2B$，$O_1ABO_2$ 是平行四边形。'], ['判断', 'AB 在运动中方向不变，做平移，任一瞬时 $v_A=v_B$，$a_A=a_B$。$$v_A=O_1A·ω_1，v_B=O_2B·ω_2 ⇒ ω_1=ω_2$$$$a_A^t=O_1A·α_1，a_B^t=O_2B·α_2 ⇒ α_1=α_2$$']],
    write: [['答：图 a 中 AB 平移，$v_A=v_B$、$a_A=a_B$，又 $O_1A=O_2B$，所以 $ω_1=ω_2$，$α_1=α_2$。']], ans: '图 a：$ω_1=ω_2$，$α_1=α_2$。'
  }, {
    label: '图 b', qz: { 0: ['图示瞬时 AB 做什么运动？', ['瞬时平移', '平移', '定轴转动'], 0, '$v_A$、$v_B$ 都水平，两条垂线平行，瞬心在无穷远。'] }, kst: { 1: ['t24-6'] },
    svg() {
      const O1 = [80, 320], A = [80, 160], O2 = [330, 60], B = [330, 220];
      let s = D.rod([O1, A]) + D.rod([A, B]) + D.rod([O2, B]) + D.fixed(...O1) + D.fixed(...O2, 180) + D.pin(...A) + D.pin(...B) + D.txt(O1[0] - 22, O1[1] - 4, 'O_1') + D.txt(O2[0] - 24, O2[1] + 6, 'O_2') + D.txt(A[0] - 4, A[1] - 16, 'A') + D.txt(B[0] + 16, B[1] + 6, 'B');
      s += D.couple(80, 260, 30, true, 'ω_1', { c: 'k', a1: 160, a2: 20, lp: [130, 252] }) + D.couple(330, 120, 30, false, 'ω_2', { c: 'k', a1: 20, a2: 160, lp: [380, 112] });
      s += D.af(...A, 60, 0, { c: 'r', g: 0, s: 1, l: 'v_A', lp: [A[0] + 62, A[1] - 14] }) + D.af(...B, 60, 0, { c: 'r', g: 0, s: 1, l: 'v_B', lp: [B[0] + 62, B[1] - 14] }) + D.ln(A[0], 100, A[0], 200, 'dsh h', { s: 1 }) + D.ln(B[0], 170, B[0], 270, 'dsh h', { s: 1 });
      return s;
    },
    steps: [['读图', '图示瞬时 $O_1A$、$O_2B$ 都铅直，连杆 AB 倾斜，$O_1A=O_2B$。'], ['角速度', '$v_A⊥O_1A$、$v_B⊥O_2B$，都水平。两速度平行，A、B 连线不垂直于速度，AB 瞬时平移：$v_A=v_B$，故 $ω_1=ω_2$。'], ['角加速度', '瞬时平移时各点加速度一般不同，$a_A≠a_B$。由 $a_{BA}^t$ 一般不为零可知 $α_1$ 与 $α_2$ 一般不相等。']],
    write: [['答：图 b 中 AB 瞬时平移，$v_A=v_B$，$ω_1=ω_2$；但瞬时平移时 $a_A≠a_B$，$α_1$ 与 $α_2$ 一般不相等。']], ans: '图 b：$ω_1=ω_2$，$α_1≠α_2$（一般）。'
  }],
  ans: 'a）$ω_1=ω_2$，$α_1=α_2$；b）$ω_1=ω_2$，$α_1$ 与 $α_2$ 一般不相等。', pit: ['平移和瞬时平移不同：瞬时平移只有该瞬时速度相同。']
});

/* ---------- 第 6 题 ---------- */
reg({
  id: 'h24-6', nav: '6', short: '速度分布对不对', think: 1,
  tag: 'P140 · 第 6 题 · 图 2-4-24', title: '判断图中 $O_1A$ 和 AC 上各点的速度分布是否正确',
  orig: '如图 2-4-24 所示，$O_1A$ 的角速度为 $ω_1$，板 ABC 和杆 $O_1A$ 铰接。问图中 $O_1A$ 和 AC 上各点的速度分布规律对不对？', given: '$O_1A$ 以 $ω_1$ 转动；板 ABC 在 A 与 $O_1A$ 铰接，在 B 与 $O_2B$ 铰接', ask: '判断速度分布',
  kp: ['t24-5', 't24-6'],
  sum: ['$O_1A$、AC 上的速度分布', '$O_1A$ 上对；AC 上不对，应以 $O_1A$ 与 $O_2B$ 延长线的交点为瞬心'],
  variants: [{
    qz: { 0: ['板上 AC 段的速度分布对吗？', ['不对', '对'], 0, '板 ABC 做平面运动，它的瞬心不是 $O_1$。'] }, kst: { 1: ['t24-5'], 2: ['t24-6'] },
    svg() {
      const O1 = [130, 380], A = [130, 250], C = [130, 120], B = [350, 250], O2 = [220, 380];
      const P2 = meet([O2[0], -O2[1]], [B[0] - O2[0], -(B[1] - O2[1])], [130, -380], [0, 1]), Pp = [P2[0], -P2[1]];
      let s = `<polygon points="${A} ${C} ${B}" class="body"/>` + D.rod([O1, C]) + D.rod([O2, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A) + D.pin(...B) + D.pin(...C, { r: 4 });
      s += D.txt(O1[0] + 22, O1[1] - 4, 'O_1') + D.txt(O2[0] + 22, O2[1] - 4, 'O_2') + D.txt(A[0] + 14, A[1] + 20, 'A') + D.txt(B[0] + 14, B[1] - 4, 'B') + D.txt(C[0] + 4, C[1] - 14, 'C') + D.couple(...O1, 30, false, 'ω_1', { c: 'k', a1: 30, a2: 150, lp: [O1[0] + 44, O1[1] - 26] });
      for (let y = 140; y <= 370; y += 20) { const L = (380 - y) * 0.5; if (L > 6) s += D.arrow(130, y, 130 - L, y, { c: 'g', h: 8, w: 3.5, dl: '2' }); }
      s += D.ln(130, 380, 130 - 130, 120, 'dsh', { dl: '2' });
      s += D.g(D.ln(...O2, ...Pp, 'dsh h') + D.ln(...O1, ...Pp, 'dsh h') + ic(Pp, 'P', {}, [16, 4]), { s: 2 });
      const vA = (380 - 250) * 0.5, k = vA / (Pp[1] - 250);
      for (let y = 120; y <= 250; y += 20) s += D.arrow(130, y, 130 - (Pp[1] - y) * k, y, { c: 'r', h: 8, w: 3.5, s: 2 });
      s += D.ln(130, Pp[1], 130 - (Pp[1] - 120) * k, 120, 'dsh r', { s: 2 });
      return s;
    },
    steps: [
      ['读图', '图中把 $O_1A$ 和 AC 上的速度画成同一条直线分布：大小与到 $O_1$ 的距离成正比。'],
      ['$O_1A$ 段', '$O_1A$ 绕 $O_1$ 定轴转动，各点速度 $v=r·ω_1$，垂直于 $O_1A$，线性分布。这一段对。'],
      ['AC 段', '板 ABC 做平面运动。$v_A$ 的垂线是直线 $O_1A$，$v_B$ 的垂线是直线 $O_2B$，交点 P 是板的瞬心，在 $O_1$ 下方。AC 上各点速度与到 P 的距离成正比，C 点 $v_C=v_A#frac{PC}{PA}$，比图中的小。这一段不对。']
    ]
  }],
  write: [['答：$O_1A$ 上的速度分布正确。AC 上的不对：板 ABC 的瞬心是 $O_1A$ 与 $O_2B$ 延长线的交点 P，不是 $O_1$，AC 上各点速度应与到 P 的距离成正比。']],
  ans: '$O_1A$ 上正确；AC 上不正确，应按板 ABC 的瞬心 P（$O_1A$ 与 $O_2B$ 延长线的交点）线性分布。', pit: ['杆和板在 A 点速度相同，但角速度不同，分布直线的斜率不同。']
});

/* ---------- 第 7 题 ---------- */
const H7 = (vAd, vBd) => () => {
  const A = [130, 110], B = [300, 220], u = dg([B[0] - A[0], A[1] - B[1]]);
  let s = `<path d="M60,90 C70,10 270,0 340,90 C400,170 360,290 250,290 C150,290 70,230 60,160 Z" class="body"/>` + D.ln(...A, ...B, 'dsh') + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.txt(A[0] - 16, A[1] + 4, 'A') + D.txt(B[0] + 16, B[1] + 4, 'B');
  const tA = pol(...A, 80, vAd), tB = pol(...B, 80, vBd), fA = foot(A, B, tA), fB = foot(A, B, tB);
  s += D.af(...A, 80, vAd, { c: 'k', g: 0, l: 'v_A' }) + D.af(...B, 80, vBd, { c: 'k', g: 0, l: 'v_B' });
  s += D.g(D.ln(...tA, ...fA, 'dsh h') + D.ln(...tB, ...fB, 'dsh h') + `<line x1="${A[0]}" y1="${A[1]}" x2="${f(fA[0])}" y2="${f(fA[1])}" style="stroke:var(--hl);stroke-width:5;opacity:.6"/><line x1="${B[0]}" y1="${B[1]}" x2="${f(fB[0])}" y2="${f(fB[1])}" style="stroke:var(--hl);stroke-width:5;opacity:.6"/>`, { s: 1 });
  return s;
};
reg({
  id: 'h24-7', nav: '7', short: '两点速度方向', think: 1,
  tag: 'P140 · 第 7 题 · 图 2-4-25', title: '平面图形上 A、B 两点的速度方向可能是这样的吗？',
  orig: '图 2-4-25 所示平面图形上两点 A、B 的速度方向可能是这样的吗？为什么？', given: '', ask: '判断并说明理由',
  kp: ['t24-4'],
  sum: ['图 2-4-25 两种速度方向', '都不可能'],
  variants: [{
    label: '左图', qz: { 0: ['左图的速度方向可能吗？', ['不可能', '可能'], 0, '$v_B$ 几乎垂直于 AB，投影为零；$v_A$ 在 AB 上的投影不为零。'] }, kst: { 1: ['t24-4'] }, svg: H7(17, -123),
    steps: [['读图', '$v_A$ 斜向右上，$v_B$ 指向左下，几乎垂直于 AB。'], ['速度投影', '$v_A$ 在 AB 上的投影指向 B，不为零；$v_B$ 在 AB 上的投影近于零。两投影不相等，违背速度投影定理，不可能。']]
  }, {
    label: '右图', qz: { 0: ['右图的速度方向可能吗？', ['不可能', '可能'], 0, '两投影方向相反，A、B 之间的距离会缩短。'] }, kst: { 1: ['t24-4'] }, svg: H7(27, -153),
    steps: [['读图', '$v_A$ 斜向右上，$v_B$ 指向左下。'], ['速度投影', '$v_A$ 在 AB 上的投影由 A 指向 B，$v_B$ 的投影由 B 指向 A，两者方向相反，AB 长度会变，违背速度投影定理，不可能。']]
  }],
  write: [['答：都不可能。由速度投影定理，A、B 两点速度在 AB 连线上的投影必须相等。左图 $v_B$ 几乎垂直于 AB，投影近于零，而 $v_A$ 的投影不为零；右图两投影方向相反。']],
  ans: '两种都不可能，A、B 两点速度在 AB 上的投影不相等。', pit: ['投影相等包括大小和指向都相同。']
});

TH('h24-8', '8', '为什么先做速度分析', 8, '求平面图形上一点的加速度时，为什么要先进行速度分析？',
  '求平面图形上一点的加速度时，为什么要先进行速度分析？',
  ['t24-7'], ['为什么先做速度分析', '法向加速度 $a_{BA}^n=AB·ω^2$ 要用 ω'],
  ['基点法加速度公式中哪一项要用到角速度 ω？', ['$a_{BA}^n=AB·ω^2$', '$a_{BA}^t=AB·α$', '$a_A$'], 0, '法向分量的大小与 $ω^2$ 成正比。'], ['t24-7'],
  '基点法 $a_B=a_A+a_{BA}^t+a_{BA}^n$ 中，$a_{BA}^n=AB·ω^2$ 要用图形的角速度 ω；做曲线运动的点（如绕定轴转动的点）的法向加速度 $#frac{v^2}{ρ}$ 也要用速度。这些量只能由速度分析得到，所以先求速度和角速度，矢量式中才只剩两个未知量。',
  '答：$a_B=a_A+a_{BA}^t+a_{BA}^n$ 中 $a_{BA}^n=AB·ω^2$ 需要角速度 ω，曲线运动点的法向加速度 $v^2/ρ$ 需要速度，它们都由速度分析求出，否则矢量式中未知量多于两个，无法求解。',
  '$a_{BA}^n=AB·ω^2$、$v^2/ρ$ 要用速度分析的结果。', []);

/* ---------- 第 9 题 三角板四连杆 ---------- */
const FB9 = th => fourBar([0, 0], [0.05, 0], 0.1, 0.05 + 0.1 * Math.tan(30 * RAD), 0.1 / Math.cos(30 * RAD), (90 + th) * RAD, 2, 0);
reg({
  id: 'h24-9', nav: '9', short: '三角板的角速度', no: '第 9 题',
  tag: 'P140 · 第 9 题 · 图 2-4-26', title: '四连杆机构连杆上固连三角板，求三角板的角速度和点 D 的速度',
  orig: '四连杆机构中，连杆 AB 上固连一块三角板 ABD，如图 2-4-26 所示。机构由曲柄 $O_1A$ 带动。已知曲柄的角速度 $ω_{O_1A}$ = 2 rad/s，$O_1A$ = 0.1 m，水平距离 $O_1O_2$ = 0.05 m，AD = 0.05 m；当 $O_1A⊥O_1O_2$ 时，$AB∥O_1O_2$，且 AD 与 $AO_1$ 在同一直线上，φ = 30°。求三角板 ABD 的角速度和点 D 的速度。',
  given: '$ω_{O_1A}$ = 2 rad/s（逆时针），$O_1A$ = 0.1 m，$O_1O_2$ = 0.05 m，AD = 0.05 m；$O_1A$ 铅直，AB 水平，$O_2B$ 与铅直线成 φ = 30°', ask: '$ω_{ABD}$、$v_D$',
  kp: ['t24-5', 't24-6'],
  sum: ['三角板 ABD 的角速度和 D 点速度', '$ω_{ABD}$ = 1.072 rad/s，$v_D$ = 0.254 m/s'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3],
    kst: { 1: ['t24-5'], 2: ['t24-6'] },
    qz: { 2: ['三角板的瞬心 P 在哪里？', ['直线 $O_1A$ 与 $O_2B$ 延长线的交点', '$O_1$', '$O_2$'], 0, '$v_A$ 的垂线是 $O_1A$ 所在直线，$v_B$ 的垂线是 $O_2B$ 所在直线。'] },
    params: { th: { label: '曲柄转过的角度', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: { 0: { th: 0 } },
    readout: P => { const R = FB9(P.th), Dd = add(R.A, mul([-Math.sin(dg(sub(R.B, R.A)) * RAD), Math.cos(dg(sub(R.B, R.A)) * RAD)], 0.05)), vD = add(R.vA, kx(R.w1, sub(Dd, R.A))); return `$ω_{ABD}$ = <b>${fx(Math.abs(R.w1), 3)} rad/s</b>（${rot(R.w1)}），$v_D$ = <b>${fx(nrm(vD), 3)} m/s</b>`; },
    svg(P) {
      const R = FB9(P.th), m = map([110, 330], 1500), O1 = m([0, 0]), O2 = m([0.05, 0]), A = m(R.A), B = m(R.B), th = dg(sub(R.B, R.A)), Dm = add(R.A, mul([-Math.sin(th * RAD), Math.cos(th * RAD)], 0.05)), Dd = m(Dm), sv = 400, d0 = P.th === 0;
      let s = `<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(Dd[0])},${f(Dd[1])}" class="body"/>` + D.rod([O1, A]) + D.rod([O2, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A) + D.pin(...B) + D.pin(...Dd, { r: 3 });
      s += D.txt(O1[0] - 22, O1[1] - 4, 'O_1') + D.txt(O2[0] + 24, O2[1] - 4, 'O_2') + D.txt(A[0] + 14, A[1] + 22, 'A') + D.txt(B[0] + 16, B[1] - 4, 'B') + D.txt(Dd[0] + 6, Dd[1] - 12, 'D') + D.couple(...O1, 26, false, 'ω', { c: 'k', a1: 30, a2: 150, lp: [O1[0] - 40, O1[1] - 16] });
      if (d0) s += D.ln(O2[0], O2[1], O2[0], O2[1] - 100, 'dsh') + D.arc(...O2, 50, 60, 90, 'φ', { lo: 14 });
      s += vec(A, R.vA, sv, { c: 'k', s: 1, l: 'v_A', lp: [A[0] + R.vA[0] * sv - 6, A[1] - R.vA[1] * sv - 12] }) + D.g(vec(B, R.vB, 160, { c: 'u', l: 'v_B' }), { s: 1, u: 3 });
      const Pm = meet(R.A, sub(R.A, [0, 0]), R.B, sub(R.B, [0.05, 0])), Pp = Pm && m(Pm);
      if (inb(Pp, 0, 0, 480, 520)) s += D.g(D.ln(...O1, ...Pp, 'dsh') + D.ln(...O2, ...Pp, 'dsh') + ic(Pp, 'P', {}, [16, 6]) + D.ln(...Dd, ...Pp, 'dsh h'), { s: 2 });
      const vD = add(R.vA, kx(R.w1, sub(Dm, R.A)));
      s += vec(Dd, vD, sv, { c: 'r', s: 3, l: 'v_D', lp: [Dd[0] + vD[0] * sv - 6, Dd[1] - vD[1] * sv - 12] }) + D.couple(...m(mul(add(add(R.A, R.B), Dm), 1 / 3)), 18, R.w1 < 0, 'ω_{ABD}', { c: 'r', s: 3, lp: add(m(mul(add(add(R.A, R.B), Dm), 1 / 3)), [8, 40]) });
      return s;
    },
    steps: [
      ['读图', '$O_1A$ = 0.1 m 铅直，ω = 2 rad/s 逆时针；$O_1O_2$ = 0.05 m 水平；AB 水平，$O_2B$ 与铅直线成 30°；D 在 $O_1A$ 延长线上，AD = 0.05 m。'],
      ['分析运动', '$O_1A$、$O_2B$ 定轴转动，三角板 ABD 平面运动。$$v_A=O_1A·ω=0.2 #t{m/s}$$水平向左；$v_B$ 垂直于 $O_2B$。'],
      ['找瞬心', '$v_A$ 的垂线是直线 $O_1A$，$v_B$ 的垂线是直线 $O_2B$，交点 P 在 $O_1$ 正下方：$$O_1P=O_1O_2·cot30°=0.0866 #t{m}，AP=0.1866 #t{m}$$'],
      ['求解', '$$ω_{ABD}=#frac{v_A}{AP}=#frac{0.2}{0.1866}=1.072 #t{rad/s}$$逆时针。DP = 0.2366 m：$$v_D=DP·ω_{ABD}=0.254 #t{m/s}$$水平向左。']
    ]
  }],
  write: [['解：三角板 ABD 平面运动，$v_A=O_1A·ω=0.2 #t{m/s}$（水平向左）。'], ['$v_A$、$v_B$ 的垂线（直线 $O_1A$、$O_2B$）交于 P，P 为瞬心：'], '$O_1P=O_1O_2cot30°=0.0866 #t{m}，AP=0.1866 #t{m}$', '$ω_{ABD}=#frac{v_A}{AP}=#frac{0.2}{0.1866}=1.072 #t{rad/s}$（逆时针）', '$v_D=DP·ω_{ABD}=(0.1866+0.05)*1.072=0.254 #t{m/s}$（水平向左）', ['答：$ω_{ABD}$ = 1.072 rad/s，$v_D$ = 0.254 m/s。']],
  rd: ['', '', '$O_2B$ 与铅直线成 30°，向下延长交 $O_1A$ 延长线于 P。', '', 'D、A、P 共线，DP = AP + AD。'],
  ans: '$ω_{ABD}$ = 1.072 rad/s（逆时针），$v_D$ = 0.254 m/s（水平向左）。', pit: ['瞬心 P 在板外，要把 $O_2B$ 延长。']
});

/* ---------- 第 10 题 多杆机构 ---------- */
reg({
  id: 'h24-10', nav: '10', short: '多杆机构 F 点速度', no: '第 10 题',
  tag: 'P140 · 第 10 题 · 图 2-4-27', title: '多杆机构：求杆 EF 的角速度和点 F 的速度',
  orig: '图 2-4-27 所示机构中，已知：OA = 0.1 m，BD = 0.1 m，DE = 0.1 m，EF = $0.1#sqrt{3}$ m；曲柄 OA 的角速度 ω = 4 rad/s。在图示位置时，曲柄 OA 与水平线 OB 垂直；且 B、D 和 F 在同一铅直线上，又 DE ⊥ EF。求杆 EF 的角速度和点 F 的速度。',
  given: 'OA = 0.1 m，ω = 4 rad/s（逆时针）；BD = DE = 0.1 m，EF = 0.173 m；OA ⊥ OB，B、D、F 共铅直线，DE ⊥ EF', ask: '$ω_{EF}$、$v_F$',
  kp: ['t24-5', 't24-6'],
  sum: ['杆 EF 的角速度和 F 点速度', '$ω_{EF}$ = 1.333 rad/s，$v_F$ = 0.462 m/s'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 3, 3],
    kst: { 1: ['t24-6'], 2: ['t24-5'] },
    qz: { 1: ['图示瞬时杆 AB 做什么运动？', ['瞬时平移', '绕 O 转动', '平面运动，瞬心在 B'], 0, '$v_A$、$v_B$ 都水平，两垂线平行。'], 2: ['杆 BC 的瞬心在哪里？', ['D 点', 'B 点', 'C 点'], 0, '$v_B$ 的垂线是铅直线 BD，$v_C$ 的垂线是直线 DC，交于 D。'] },
    svg() {
      const m = map([70, 150], 1000), O = m([0, 0]), A = m([0, 0.1]), B = m([0.25, 0]), Dp = [0.25, -0.1], Dd = m(Dp), C = m(add(Dp, [0.0866, 0.17])), E = m(add(Dp, [0.0866, -0.05])), F = m(add(Dp, [0, -0.2])), Pp = m(add(Dp, [0.3464, -0.2])), sv = 150;
      let s = D.ln(...O, B[0] - 20, B[1], 'dsh') + D.ln(B[0], B[1] - 50, B[0], F[1] + 30, 'dd') + D.hatch(B[0] - 34, B[1] - 13, B[0] + 34, B[1] - 13, -1) + D.hatch(B[0] - 34, B[1] + 13, B[0] + 34, B[1] + 13, 1) + D.hatch(F[0] - 14, F[1] - 40, F[0] - 14, F[1] + 30, 1) + D.hatch(F[0] + 14, F[1] - 40, F[0] + 14, F[1] + 30, -1);
      s += `<polygon points="${C} ${Dd} ${E}" class="body"/>` + D.rod([O, A]) + D.rod([A, B]) + D.rod([B, C]) + D.rod([E, F]) + blk(B) + blk(F, 90) + D.fixed(...O) + D.fixed(...Dd, 90) + [A, B, C, E, F].map(p => D.pin(...p, { r: 4 })).join('') + D.rt(...E, dg(sub([0.25, -0.1], [0.3366, -0.15])), dg(sub([0.25, -0.3], [0.3366, -0.15])), 9);
      s += D.txt(O[0] - 18, O[1] - 4, 'O') + D.txt(A[0] - 16, A[1] - 6, 'A') + D.txt(B[0] - 4, B[1] - 22, 'B') + D.txt(C[0] + 16, C[1] - 4, 'C') + D.txt(Dd[0] - 42, Dd[1] + 6, 'D') + D.txt(E[0] + 16, E[1] + 4, 'E') + D.txt(F[0] - 30, F[1] + 6, 'F') + D.couple(...O, 26, false, 'ω', { c: 'k', a1: 30, a2: 160, lp: [O[0] - 40, O[1] - 18] });
      s += D.af(...A, 0.4 * sv, 180, { c: 'k', g: 0, s: 1, l: 'v_A' }) + D.af(...B, 0.4 * sv, 180, { c: 'r', g: 0, s: 1, l: 'v_B', lp: [B[0] - 50, B[1] + 32] }) + D.ln(A[0] + 30, A[1], A[0] + 30, A[1], 'dsh', { s: 1 });
      const vC = kx(4, [0.0866, 0.17]);
      s += D.g(D.ln(...Dd, ...C, 'dsh h') + vec(C, vC, sv, { c: 'r', l: 'v_C' }) + D.couple(...Dd, 20, false, 'ω_{BC}', { c: 'r', a1: 200, a2: 320, lp: [Dd[0] - 6, Dd[1] + 40] }), { s: 2 });
      s += vec(E, kx(4, [0.0866, -0.05]), sv, { c: 'r', s: 3, l: 'v_E', sd: -1 });
      s += D.g(D.ln(...E, ...Pp, 'dsh h') + D.ln(...F, ...Pp, 'dsh h') + ic(Pp, 'P', {}, [14, -8]), { s: 4 }) + D.g(D.af(...F, 0.462 * sv, 90, { c: 'r', g: 0, l: 'v_F', lp: [F[0] + 22, F[1] - 64] }) + D.couple(...Pp, 22, true, 'ω_{EF}', { c: 'r', a1: 160, a2: 60, lp: [Pp[0] - 30, Pp[1] - 30] }), { s: 5 });
      return s;
    },
    steps: [
      ['读图', 'OA = 0.1 m 铅直，ω = 4 rad/s 逆时针；滑块 B 在水平导轨中，与 O 同高；三角板 CDE 绕固定铰 D 转动，BD = DE = 0.1 m；EF = 0.173 m，DE ⊥ EF，滑块 F 在铅直导轨中；B、D、F 共铅直线。'],
      ['杆 AB', '$v_A=OA·ω=0.4 #t{m/s}$，水平向左；$v_B$ 水平。两速度平行，AB 不垂直于速度，AB 瞬时平移：$$v_B=v_A=0.4 #t{m/s}$$'],
      ['杆 BC 和三角板', '$v_B$ 的垂线是铅直线 BD，$v_C$（⊥ DC）的垂线是直线 DC，交于 D，D 是 BC 的瞬心：$$ω_{BC}=#frac{v_B}{BD}=4 #t{rad/s}$$$v_C=DC·ω_{BC}$，三角板 $ω_{CDE}=#frac{v_C}{DC}$ = 4 rad/s。'],
      ['E 点速度', '$$v_E=DE·ω_{CDE}=0.4 #t{m/s}$$垂直于 DE，因 DE ⊥ EF，$v_E$ 沿 EF 方向。'],
      ['杆 EF 的瞬心', '$v_E$ 的垂线是 DE 延长线，$v_F$ 的垂线是过 F 的水平线，交点 P 为 EF 的瞬心。△PEF 中 ∠E = 90°，∠F = 60°：$$PE=EF·tan60°=0.3 #t{m}，PF=#frac{EF}{cos60°}=0.346 #t{m}$$'],
      ['求解', '$$ω_{EF}=#frac{v_E}{PE}=#frac{0.4}{0.3}=1.333 #t{rad/s}$$$$v_F=PF·ω_{EF}=0.462 #t{m/s}$$$ω_{EF}$ 顺时针，$v_F$ 铅直向上。']
    ]
  }],
  write: [['解：（1）杆 AB 瞬时平移：$v_B=v_A=OA·ω=0.4 #t{m/s}$。'], ['（2）杆 BC 的瞬心为 D：'], '$ω_{BC}=#frac{v_B}{BD}=4 #t{rad/s}，ω_{CDE}=#frac{v_C}{DC}=ω_{BC}=4 #t{rad/s}$', '$v_E=DE·ω_{CDE}=0.4 #t{m/s}$（沿 EF 方向）', ['（3）杆 EF 的瞬心 P 为 DE 延长线与过 F 水平线的交点：'], '$PE=EF·tan60°=0.3 #t{m}，PF=#frac{EF}{cos60°}=0.346 #t{m}$', '$ω_{EF}=#frac{v_E}{PE}=#frac{0.4}{0.3}=1.333 #t{rad/s}$', '$v_F=PF·ω_{EF}=0.346*1.333=0.462 #t{m/s}$', ['答：$ω_{EF}$ = 1.333 rad/s（顺时针），$v_F$ = 0.462 m/s（铅直向上）。']],
  rd: ['速度平行、连线不垂直于速度，瞬时平移。', '', 'BC 与三角板在 C 点速度相同，DC 长度不必求出。', 'DE ⊥ EF，所以 $v_E$ 恰沿 EF。', '', '直角三角形 PEF，∠PFE = 60°。', '', '也可用投影：$v_Fcos30°=v_E$。'],
  ans: '$ω_{EF}$ = 1.333 rad/s（顺时针），$v_F$ = 0.462 m/s（铅直向上）。', pit: ['BC 的瞬心恰在 D，三角板的角速度等于 $v_B/BD$。']
});

/* ---------- 第 11 题 行星齿轮 ---------- */
reg({
  id: 'h24-11', nav: '11', short: '行星齿轮各点速度', no: '第 11 题',
  tag: 'P141 · 第 11 题 · 图 2-4-28', title: '曲柄带动齿轮在固定齿轮上滚动，求 A、B、C、D、E 各点的速度',
  orig: '如图 2-4-28 所示，曲柄 OA 以等角速度 $ω_0$ = 2.5 rad/s 绕 O 轴转动，并带动半径为 $r_1$ = 5 cm 的齿轮，使其在半径为 $r_2$ = 15 cm 的固定齿轮上滚动。如直径 CE ⊥ BD，BD 与 OA 共线，求齿轮上 A、B、C、D 和 E 各点的速度。',
  given: '$ω_0$ = 2.5 rad/s，$r_1$ = 5 cm，$r_2$ = 15 cm；BD 与 OA 共线，CE ⊥ BD', ask: '$v_A$、$v_B$、$v_C$、$v_D$、$v_E$',
  kp: ['t24-5', 't24-8'],
  sum: ['行星齿轮上各点速度', '$v_A$ = 50，$v_B$ = 0，$v_C=v_E$ = 70.7，$v_D$ = 100（cm/s）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3],
    kst: { 2: ['t24-8'], 3: ['t24-5'] },
    qz: { 2: ['动齿轮的瞬心在哪里？', ['两齿轮的啮合点 B', '轮心 A', '固定轴 O'], 0, '动齿轮在固定齿轮上纯滚动，啮合点速度为零。'] },
    params: { p: { label: '曲柄转角', min: 0, max: 360, step: 1, val: 35, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'p', speed: 30, mode: 'loop' }, tools: [animTool()],
    readout: () => '$v_A$ = 50 cm/s，$ω_1$ = 10 rad/s，$v_B$ = 0，$v_C=v_E$ = <b>70.7 cm/s</b>，$v_D$ = <b>100 cm/s</b>',
    svg(P) {
      const k = 10, O = [240, 250], r1 = 5 * k, r2 = 15 * k, u = P.p, A = pol(...O, r1 + r2, u), loc = (x, y) => pol(...pol(...A, x, u), y, u + 90);
      const B = loc(-r1, 0), Dd = loc(r1, 0), C = loc(0, r1), E = loc(0, -r1), sv = 0.6;
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${r2}" class="body"/>` + wheel(A, r1, 4 * u + 20) + D.ln(...B, ...Dd, 'dsh') + D.ln(...C, ...E, 'dsh') + D.rod([O, A]) + D.fixed(...O) + D.pin(...A, { r: 4 });
      s += D.txt(...pol(...O, 24, u + 200), 'O') + D.txt(...loc(-14, 16), 'A') + D.txt(...loc(-62, -14), 'B') + D.txt(...loc(66, 8), 'D') + D.txt(...loc(14, 64), 'C') + D.txt(...loc(-14, -64), 'E') + D.couple(...O, 30, false, 'ω_0', { c: 'k', a1: u + 20, a2: u + 100, lp: pol(...O, 50, u + 70) });
      s += D.af(...A, 50 * sv, u + 90, { c: 'k', g: 0, s: 1, u: 3, l: 'v_A', lp: loc(16, 20) });
      s += D.g(ic(B, '') + D.ln(...B, ...C, 'dsh h') + D.ln(...B, ...E, 'dsh h') + D.couple(...A, 24, false, 'ω_1', { c: 'r', a1: u + 195, a2: u + 255, lp: loc(-30, -32) }), { s: 2 });
      s += D.af(...Dd, 100 * sv, u + 90, { c: 'r', g: 0, s: 3, l: 'v_D', lp: loc(68, 62) }) + D.af(...C, 70.7 * sv, u + 135, { c: 'r', g: 0, s: 3, l: 'v_C', lp: loc(-40, 94) }) + D.af(...E, 70.7 * sv, u + 45, { c: 'r', g: 0, s: 3, l: 'v_E', lp: loc(30, -46) });
      return s;
    },
    steps: [
      ['读图', '曲柄 OA 带动齿轮 I（半径 $r_1$ = 5 cm）在固定齿轮 II（$r_2$ = 15 cm）外侧滚动，OA = $r_1+r_2$ = 20 cm。B 为啮合点，D 与 B 是 BD 直径两端，CE ⊥ BD。'],
      ['A 点速度', 'A 随曲柄绕 O 转动：$$v_A=OA·ω_0=20*2.5=50 #t{cm/s}$$垂直于 OA。'],
      ['瞬心和角速度', '齿轮 I 在固定齿轮上纯滚动，啮合点 B 是瞬心，$v_B=0$：$$ω_1=#frac{v_A}{r_1}=#frac{50}{5}=10 #t{rad/s}$$'],
      ['各点速度', '$BD=2r_1$，$BC=BE=#sqrt{2}r_1$：$$v_D=2r_1ω_1=100 #t{cm/s}$$$$v_C=v_E=#sqrt{2}r_1ω_1=70.7 #t{cm/s}$$方向分别垂直于 BD、BC、BE。']
    ]
  }],
  write: [['解：齿轮 I 平面运动，啮合点 B 为瞬心。'], '$v_A=OA·ω_0=(5+15)*2.5=50 #t{cm/s}$', '$v_B=0，ω_1=#frac{v_A}{BA}=#frac{50}{5}=10 #t{rad/s}$', '$v_C=v_E=BC·ω_1=5#sqrt{2}*10=70.7 #t{cm/s}$', '$v_D=BD·ω_1=10*10=100 #t{cm/s}$', ['答：$v_A$ = 50 cm/s，$v_B$ = 0，$v_C=v_E$ = 70.7 cm/s，$v_D$ = 100 cm/s，各速度垂直于该点与 B 的连线。']],
  rd: ['', 'OA 等于两齿轮半径之和。', '纯滚动：啮合点无相对滑动，固定齿轮上该点速度为零。', '', ''],
  ans: '$v_A$ = 50 cm/s，$v_B$ = 0，$v_C=v_E$ = 70.7 cm/s，$v_D$ = 100 cm/s。', pit: ['齿轮 I 的角速度 10 rad/s 不等于曲柄的角速度 2.5 rad/s。']
});

/* ---------- 第 12 题 齿条 ---------- */
reg({
  id: 'h24-12', nav: '12', short: '齿条带动齿轮', no: '第 12 题',
  tag: 'P141 · 第 12 题 · 图 2-4-29', title: '曲柄通过齿条带动齿轮 $O_1$ 转动，求齿轮的角速度',
  orig: '如图 2-4-29 所示机构中，曲柄 OA 以等角速度 $ω_0$ 绕 O 轴转动，通过齿条 AB 带动齿轮 $O_1$ 转动。已知齿轮半径 $r=#frac{OA}{2}$，齿条与曲柄夹角 α = 60°。求齿轮 $O_1$ 的角速度。',
  given: '$ω_0$（顺时针），$r=#frac{OA}{2}$，α = 60°', ask: '齿轮的角速度 $ω_{O_1}$',
  kp: ['t24-4'],
  sum: ['齿条带动的齿轮角速度', '$ω_{O_1}=#sqrt{3}ω_0$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3],
    kst: { 2: ['t24-4'] },
    qz: { 2: ['齿条在啮合点 P 的速度沿齿条方向的分量等于什么？', ['$v_A$ 在 AB 上的投影', '$v_A$', '零'], 0, '速度投影定理：齿条上各点速度在 AB 上的投影都相等。'] },
    svg() {
      const r = 50, O = [420, 330], A = pol(...O, 2 * r, 72), ub = 192, u = [Math.cos(ub * RAD), -Math.sin(ub * RAD)], n = [-u[1], u[0]];
      const nn = n[1] > 0 ? n : [-n[0], -n[1]], sA = (O[1] - A[1] - r * nn[1]) / u[1], P = [A[0] + u[0] * sA, A[1] + u[1] * sA], O1 = [P[0] + r * nn[0], P[1] + r * nn[1]], Bp = [A[0] + u[0] * (sA + 70), A[1] + u[1] * (sA + 70)];
      let s = `<circle cx="${f(O1[0])}" cy="${f(O1[1])}" r="${r}" class="body"/>` + D.ln(O1[0] - 20, O1[1], O[0] - 20, O[1], 'dsh') + D.rod([A, Bp]) + D.rod([O, A]) + D.fixed(...O) + D.fixed(...O1) + D.pin(...A);
      s += D.txt(O[0] + 18, O[1] - 6, 'O') + D.txt(O1[0] - 26, O1[1] - 6, 'O_1') + D.txt(A[0] + 14, A[1] - 6, 'A') + D.txt(Bp[0] - 10, Bp[1] + 20, 'B') + D.arc(...A, 36, ub, 252, 'α', { lo: 12 }) + D.couple(...O, 30, true, 'ω_0', { c: 'k', a1: 60, a2: -20, lp: [O[0] + 50, O[1] - 30] });
      const sv = 90, tA = pol(...A, sv, -18), fA = foot(A, Bp, tA);
      s += D.af(...A, sv, -18, { c: 'k', g: 0, s: 1, l: 'v_A' }) + D.g(D.ln(...tA, ...fA, 'dsh h') + `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(fA[0])}" y2="${f(fA[1])}" style="stroke:var(--hl);stroke-width:5;opacity:.6"/>`, { s: 2 });
      s += D.g(ic(P, 'P', {}, [-4, -12]) + D.af(...P, sv * Math.cos(30 * RAD), 12, { c: 'r', g: 0, l: 'v_P', lp: pol(...P, sv * 0.87 + 14, 30) }) + D.couple(...O1, 26, true, 'ω_{O1}', { c: 'r', a1: 200, a2: 100, lp: [O1[0] - 44, O1[1] + 40] }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '曲柄 OA 以 $ω_0$ 顺时针转动；齿条 AB 在 A 与曲柄铰接，与齿轮 $O_1$ 啮合于 P；齿轮半径 $r=#frac{OA}{2}$，齿条与曲柄夹角 α = 60°。'],
      ['A 点速度', '$$v_A=OA·ω_0=2rω_0$$垂直于 OA。$v_A$ 与齿条 AB 的夹角为 90° − α = 30°。'],
      ['速度投影', '齿条做平面运动，各点速度在 AB 上的投影相等。啮合点 P 处齿条与齿轮的速度相同，齿轮上 P 点速度沿切线即沿 AB：$$v_P=v_Acos30°=#sqrt{3}rω_0$$'],
      ['齿轮的角速度', '$$ω_{O_1}=#frac{v_P}{r}=#sqrt{3}ω_0$$由 $v_P$ 的指向判断，顺时针。']
    ]
  }],
  write: [['解：$v_A=OA·ω_0=2rω_0$，与齿条成 30°。'], ['齿条平面运动，由速度投影定理，啮合点 P 处：'], '$v_P=v_Acos30°=2rω_0*#frac{#sqrt{3}}{2}=#sqrt{3}rω_0$', '$ω_{O_1}=#frac{v_P}{r}=#sqrt{3}ω_0$', ['答：齿轮 $O_1$ 的角速度 $ω_{O_1}=#sqrt{3}ω_0$，顺时针。']],
  rd: ['$v_A$ ⊥ OA，与 AB 夹角为 90° − 60°。', '啮合时两齿轮（齿条）在节点处速度相同。', '', ''],
  ans: '$ω_{O_1}=#sqrt{3}ω_0$（顺时针）。', pit: ['$v_A$ 与齿条的夹角是 30°，不是 60°。']
});

/* ---------- 第 13 题 两轮纯滚动 ---------- */
function w13(b) {
  const r = 1, L = 3.5, p = b * RAD, C = [r * Math.sin(p), r + r * Math.cos(p)], B = [C[0] - Math.sqrt(L * L - (C[1] - r) ** 2), r];
  const vC = [1 + Math.cos(p), -Math.sin(p)], u = mul(sub(C, B), 1 / L), vB = dot(vC, u) / u[0];
  return { C, B, vC, vB };
}
reg({
  id: 'h24-13', nav: '13', short: '两轮纯滚动', no: '第 13 题',
  tag: 'P141 · 第 13 题 · 图 2-4-30', title: 'A、B 两轮纯滚动，求 β = 0° 和 β = 90° 时轮 B 中心的速度',
  orig: '如图 2-4-30 所示，A、B 两轮均在地面上做纯滚动。已知轮 A 中心的速度为 $v_A$，求当 β = 0° 和 β = 90° 时，轮 B 中心的速度。',
  given: '两轮半径均为 r，纯滚动；轮 A 中心速度 $v_A$（向右）；杆 BC 连接轮 B 中心与轮 A 轮缘上的 C 点，β 为 AC 与铅直线的夹角', ask: 'β = 0°、90° 时的 $v_B$',
  kp: ['t24-6', 't24-4', 't24-8'],
  sum: ['两轮纯滚动，轮 B 中心的速度', 'β = 0° 时 $v_B=2v_A$；β = 90° 时 $v_B=v_A$'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 3],
    kst: { 1: ['t24-8'], 2: ['t24-6'], 3: ['t24-4'] },
    qz: { 2: ['β = 0° 时杆 BC 做什么运动？', ['瞬时平移', '绕 B 转动', '绕 C 转动'], 0, '$v_C$、$v_B$ 都水平，BC 不垂直于它们。'] },
    params: { b: { label: '角 β', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'b', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('β = 0°', 'b', 0), jumpTool('β = 90°', 'b', 90)], set: { 2: { b: 0 }, 3: { b: 90 } },
    readout: P => { const R = w13(P.b); return `β = ${Math.round(P.b)}°：$v_C$ = ${fx(nrm(R.vC))} $v_A$，$v_B$ = <b>${fx(R.vB)} $v_A$</b>`; },
    svg(P) {
      const R = w13(P.b), k = 60, m = map([420, 300], k), A = m([0, 1]), C = m(R.C), B = m(R.B), K = m([0, 0]), sv = 55;
      let s = D.hatch(120, 300, 520, 300, 1) + wheel(A, k, -P.b) + wheel(B, k, -P.b - (R.B[0] - w13(0).B[0]) / RAD) + D.ln(A[0] - 80, A[1], A[0] + 80, A[1], 'dd') + D.ln(A[0], A[1] - 80, A[0], A[1] + 60, 'dd') + D.rod([B, C]) + D.pin(...C, { r: 4 });
      s += D.txt(A[0] - 14, A[1] + 22, 'A') + D.txt(B[0] - 14, B[1] + 22, 'B') + D.txt(...pol(...C, 18, 90 - P.b), 'C') + (P.b > 8 && P.b < 352 ? D.arc(...A, 30, 90 - Math.min(P.b, 180), 90, 'β', { lo: 12 }) : '');
      s += D.af(...A, sv, 0, { c: 'k', g: 0, l: 'v_A', lp: [A[0] + sv - 4, A[1] - 12] });
      s += D.g(ic(K, '', {}) + D.ln(...K, ...C, 'dsh h'), { s: 1 }) + vec(C, R.vC, sv, { c: 'u', s: 1, l: 'v_C' });
      s += D.af(...B, Math.abs(R.vB) * sv, R.vB >= 0 ? 0 : 180, { c: 'r', g: 0, s: 2, l: 'v_B', lp: [B[0] + R.vB * sv, B[1] - 12] });
      return s;
    },
    steps: [
      ['读图', '两轮半径均为 r，沿地面纯滚动；轮 A 中心速度 $v_A$ 向右；杆 BC 一端铰接轮 B 中心，一端铰接轮 A 轮缘上的 C；β 为 AC 与铅直线的夹角。'],
      ['C 点速度', '轮 A 的瞬心是它与地面的接触点，$ω_A=#frac{v_A}{r}$，顺时针。$v_C$ 垂直于 C 与接触点的连线，大小与该连线长度成正比。'],
      ['β = 0°', 'C 在最高点，$v_C=2v_A$，水平向右；$v_B$ 也水平。两速度平行且 BC 不垂直于速度，杆 BC 瞬时平移：$$v_B=v_C=2v_A$$'],
      ['β = 90°', 'C 与 A 同高，BC 水平；$v_C=#sqrt{2}v_A$，与水平成 45° 斜向下。由速度投影定理：$$v_B=v_Ccos45°=v_A$$']
    ]
  }],
  write: [['解：轮 A 纯滚动，接触点为瞬心，$ω_A=#frac{v_A}{r}$。'], ['（1）β = 0°：$v_C=2rω_A=2v_A$，水平；$v_B$ 水平，杆 BC 瞬时平移：'], '$v_B=v_C=2v_A$', ['（2）β = 90°：$v_C=#sqrt{2}rω_A=#sqrt{2}v_A$，与水平成 45°；BC 水平，由速度投影定理：'], '$v_B=v_Ccos45°=v_A$', ['答：β = 0° 时 $v_B=2v_A$；β = 90° 时 $v_B=v_A$，均水平向右。']],
  rd: ['', '', '瞬时平移，各点速度相同。', '', '$v_C$ 在水平方向的投影等于 $v_B$。'],
  ans: 'β = 0° 时 $v_B=2v_A$；β = 90° 时 $v_B=v_A$。', pit: ['β = 0° 时杆 BC 并不水平，但仍是瞬时平移。']
});

/* ---------- 第 14 题 平面连杆机构求加速度 ---------- */
const FB14 = th => fourBar([0, 0], [30, 0], 10, 10 * Math.SQRT2, 20 * Math.SQRT2, (90 - th) * RAD, -1, 0);
reg({
  id: 'h24-14', nav: '14', short: '连杆机构 C 点加速度', no: '第 14 题',
  tag: 'P141 · 第 14 题 · 图 2-4-31', title: '平面连杆机构 ABCD：AB 匀速转动，求 C 点的加速度',
  orig: '平面连杆机构 ABCD 的尺寸和位置如图 2-4-31 所示。如杆 AB 以等角速度 ω = 1 rad/s 绕 A 轴转动，求 C 点的加速度。',
  given: 'AB = 10 cm 铅直；BC 与水平成 45°，C 比 B 高 10 cm；CD 与水平成 45°，D 与 A 同高；ω = 1 rad/s（顺时针，匀速）', ask: '$a_C$',
  kp: ['t24-6', 't24-5', 't24-7'],
  sum: ['连杆机构 C 点的加速度', '$a_C$ = 10.75 cm/s²'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 3, 4],
    kst: { 1: ['t24-6'], 2: ['t24-7'] },
    qz: { 3: ['BC 与 CD 互相垂直。向 CD 方向投影，哪两个未知量消失？', ['$a_C^t$ 和 $a_{CB}^n$', '$a_{CB}^t$ 和 $a_C^n$'], 0, '$a_C^t$ ⊥ CD，$a_{CB}^n$ 沿 BC，也垂直于 CD。只剩 $a_{CB}^t$ 一个未知量。'] },
    params: { th: { label: '杆 AB 转过的角度', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: { 0: { th: 0 } },
    readout: P => { const R = FB14(P.th); return `$ω_{BC}$ = ${fx(Math.abs(R.w1), 3)} rad/s，$ω_{CD}$ = ${fx(Math.abs(R.w2), 3)} rad/s，$a_C$ = <b>${fx(nrm(R.aB))} cm/s²</b>`; },
    svg(P) {
      const R = FB14(P.th), m = map([90, 330], 9), A = m([0, 0]), Dd = m([30, 0]), B = m(R.A), C = m(R.B), d0 = P.th === 0, sv = 4, sa = 8;
      let s = D.ln(...A, ...Dd, 'dsh') + D.rod([A, B]) + D.rod([B, C]) + D.rod([C, Dd]) + D.fixed(...A) + D.fixed(...Dd) + D.pin(...B) + D.pin(...C);
      s += D.txt(A[0] - 18, A[1] - 4, 'A') + D.txt(Dd[0] + 18, Dd[1] - 4, 'D') + D.txt(...pol(...B, 18, dg(R.A) + 120), 'B') + D.txt(C[0], C[1] - 16, 'C') + D.couple(...A, 26, true, 'ω', { c: 'k', a1: 160, a2: 40, lp: [A[0] + 44, A[1] - 26] });
      if (d0) s += D.dim(40, A[1], 40, B[1], '10 cm', { off: -30 }) + D.dim(40, B[1], 40, C[1], '10 cm', { off: -30 }) + D.arc(...B, 30, 0, 45, '45°', { lo: 18 }) + D.arc(...Dd, 34, 135, 180, '45°', { lo: 18 });
      s += D.g(vec(B, kx(-1, R.A), sv, { c: 'k', l: 'v_B', lp: [B[0] + 40, B[1] + 22] }) + vec(C, R.vB, sv, { c: 'r', l: 'v_C' }), { s: 1, u: 2 });
      const I = meet([0, 0], R.A, [30, 0], sub(R.B, [30, 0])), Is = I && m(I);
      if (inb(Is, 0, 0, 480, 420)) s += D.g(D.ln(...B, ...Is, 'dsh') + D.ln(...C, ...Is, 'dsh') + ic(Is, 'I', {}, [14, -4]), { s: 1, u: 2 });
      if (d0) {
        s += D.ai(...B, 60, 270, { c: 'k', s: 2, u: 5, g: 5, l: 'a_B', lp: [B[0] + 20, B[1] - 44] }) + D.ai(...C, 3.54 * sa, 225, { c: 'k', s: 2, u: 5, g: 5, l: aL('n', 'CB'), lp: [C[0] + 40, C[1] - 34] }) + D.af(...C, 1.77 * sa, -45, { c: 'k', s: 2, g: 0, l: aL('n', 'C'), lp: [C[0] + 34, C[1] + 16] });
        s += D.af(...C, 5.3 * sa, 135, { c: 'r', s: 3, u: 5, g: 0, l: aL('t', 'CB'), lp: [C[0] - 44, C[1] - 30] }) + D.af(...C, 10.61 * sa, 225, { c: 'r', s: 4, u: 5, g: 0, l: aL('t', 'C'), lp: [C[0] - 22, C[1] + 54] });
        s += vec(C, [-6.25, -8.75], sa, { c: 'r', s: 5, l: 'a_C', lp: [C[0] - 70, C[1] + 86] });
      }
      return s;
    },
    steps: [
      ['读图', 'AB = 10 cm 铅直，ω = 1 rad/s 顺时针匀速；C 比 B 高 10 cm，BC 与水平成 45°，BC = $10#sqrt{2}$ cm；D 与 A 同高，CD 与水平成 45°，CD = $20#sqrt{2}$ cm；AD = 30 cm。BC ⊥ CD。'],
      ['速度分析', '$v_B=AB·ω=10 #t{cm/s}$，水平向右；$v_C⊥CD$。直线 AB 与直线 DC 交于 I（A 正上方 30 cm），I 为 BC 的瞬心，BI = 20 cm，CI = $10#sqrt{2}$ cm：$$ω_{BC}=#frac{v_B}{BI}=0.5 #t{rad/s}，v_C=CI·ω_{BC}=7.07 #t{cm/s}$$$$ω_{CD}=#frac{v_C}{CD}=0.25 #t{rad/s}$$'],
      ['加速度矢量式', '以 B 为基点，C 又绕 D 转动：$$a_C^t+a_C^n=a_B+a_{CB}^t+a_{CB}^n$$$a_B=AB·ω^2$ = 10 cm/s²（指向 A），$a_{CB}^n=BC·ω_{BC}^2$ = 3.54 cm/s²，$a_C^n=CD·ω_{CD}^2$ = 1.77 cm/s²。'],
      ['向 CD 方向投影', '取 C→D 为正，$a_C^t$、$a_{CB}^n$ 投影为零：$$a_C^n=a_Bcos45°+a_{CB}^t ⇒ a_{CB}^t=1.77-7.07=-5.30 #t{cm/s^2}$$负号表示实际指向与 C→D 相反。'],
      ['向 BC 方向投影', '取 B→C 为正，$a_C^n$、$a_{CB}^t$ 投影为零：$$a_C^t=-a_Bcos45°-a_{CB}^n=-7.07-3.54=-10.61 #t{cm/s^2}$$$a_C^t$ 实际由 C 指向 B 一侧。'],
      ['结果', '$$a_C=#sqrt{(a_C^t)^2+(a_C^n)^2}=#sqrt{10.61^2+1.77^2}=10.75 #t{cm/s^2}$$']
    ]
  }],
  write: [['解：$v_B=AB·ω=10 #t{cm/s}$；BC 的瞬心 I 在 A 上方 30 cm 处：'], '$ω_{BC}=#frac{v_B}{BI}=0.5 #t{rad/s}，v_C=CI·ω_{BC}=7.07 #t{cm/s}，ω_{CD}=#frac{v_C}{CD}=0.25 #t{rad/s}$', ['以 B 为基点：$a_C^t+a_C^n=a_B+a_{CB}^t+a_{CB}^n$'], '$a_B=10 #t{cm/s^2}，a_{CB}^n=BC·ω_{BC}^2=3.54 #t{cm/s^2}，a_C^n=CD·ω_{CD}^2=1.77 #t{cm/s^2}$', ['向 BC 方向投影：'], '$a_C^t=-a_Bcos45°-a_{CB}^n=-10.61 #t{cm/s^2}$', '$a_C=#sqrt{(a_C^t)^2+(a_C^n)^2}=#sqrt{10.61^2+1.77^2}=10.75 #t{cm/s^2}$', ['答：$a_C$ = 10.75 cm/s²。']],
  rd: ['I 是直线 AB 与直线 DC 的交点。', '', 'C 点既属于 BC，又属于绕 D 转动的 CD。', 'AB 匀速，$a_B$ 只有法向分量。', 'BC ⊥ CD，沿 BC 投影时 $a_C^n$、$a_{CB}^t$ 投影为零。', '', ''],
  ans: '$a_C$ = 10.75 cm/s²。', pit: ['C 点的加速度要写成切向加法向两项，$a_C^n=CD·ω_{CD}^2$ 不能漏。']
});

/* ---------- 第 15 题 斜面上的车轮 ---------- */
reg({
  id: 'h24-15', nav: '15', short: '斜面车轮四点加速度', no: '第 15 题',
  tag: 'P141 · 第 15 题 · 图 2-4-32', title: '车轮沿斜直线轨道纯滚动，求轮上 1、2、3、4 四点的加速度',
  orig: '如图 2-4-32 所示，车轮在铅直平面内沿倾斜直线轨道滚动而不滑动。轮的半径为 R = 0.5 m，轮中心在某瞬时的速度 $v_O$ = 1 m/s，加速度为 $a_O$ = 3 m/s²。求轮上 1、2、3、4 四点在该瞬时的加速度。',
  given: 'R = 0.5 m，$v_O$ = 1 m/s，$a_O$ = 3 m/s²（沿斜面向下）；1 为接触点，3 与 1 对称，2、4 在平行于斜面的直径两端', ask: '$a_1$、$a_2$、$a_3$、$a_4$',
  kp: ['t24-8', 't24-7'],
  sum: ['斜面车轮 1、2、3、4 点的加速度', '$a_1$ = 2，$a_2$ = 3.16，$a_3$ = 6.32，$a_4$ = 5.83（m/s²）'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t24-8'], 2: ['t24-7'] },
    qz: { 2: ['各点绕 O 的法向加速度 $a^n$ 指向哪里？', ['指向轮心 O', '指向接触点 1', '沿 $a_O$ 方向'], 0, '以 O 为基点，相对运动是绕 O 的圆周运动，法向加速度指向圆心 O。'] },
    params: { th: { label: '车轮转角', min: 0, max: 120, step: 1, val: 40, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 30, mode: 'loop' }, tools: [animTool()],
    readout: () => 'ω = 2 rad/s，α = 6 rad/s²；$a^t=Rα$ = 3 m/s²，$a^n=Rω^2$ = 2 m/s²',
    svg(P) {
      const k = 150, R = 0.5, t = [Math.cos(-30 * RAD), Math.sin(-30 * RAD)], n = [-t[1], t[0]], s0 = R * P.th * RAD, P0 = [0.3, 1.2], O = add(add(P0, mul(n, R)), mul(t, s0)), m = map([20, 400], k);
      const pts = [sub(O, mul(n, R)), add(O, mul(t, R)), add(O, mul(n, R)), sub(O, mul(t, R))], Os = m(O), sa = 14;
      const g1 = m(add(P0, mul(t, -0.25))), g2 = m(add(P0, mul(t, 2.0)));
      let s = D.hatch(...g1, ...g2, 1) + D.ln(g2[0] - 300, g2[1], g2[0] + 10, g2[1], 'ln') + wheel(Os, R * k, -30 - P.th) + D.ln(...m(pts[0]), ...m(pts[2]), 'dsh') + D.ln(...m(pts[1]), ...m(pts[3]), 'dsh') + D.txt(Os[0] - 16, Os[1] - 4, 'O');
      const lo = [[-14, 10], [16, 10], [8, -12], [-16, -6]];
      pts.forEach((p, i) => { const q = m(p); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.5" class="kdot"/>` + D.txt(q[0] + lo[i][0], q[1] + lo[i][1], String(i + 1)); });
      s += vec(Os, mul(t, 1), 40, { c: 'k', l: 'v_O', sd: -1 }) + D.couple(...Os, 26, true, 'ω', { c: 'r', s: 1, a1: -100, a2: -170, lp: pol(...Os, 44, -150) });
      const res = [mul(n, 2), add(mul(t, 1), mul(n, -3)), add(mul(t, 6), mul(n, -2)), add(mul(t, 5), mul(n, 3))];
      [0, 2].forEach(i => { s += vec(m(pts[i]), res[i], sa, { c: 'r', s: 3, l: 'a_' + (i + 1) }); });
      [1, 3].forEach(i => { s += vec(m(pts[i]), res[i], sa, { c: 'r', s: 4, l: 'a_' + (i + 1) }); });
      const p3 = m(pts[2]);
      s += D.g(vec(p3, mul(t, 3), sa, { c: 'g', l: aL('t', '3O'), sd: -1 }) + vec(p3, mul(n, -2), sa, { c: 'g', l: aL('n', '3O'), lp: [p3[0] - 36, p3[1] + 2] }), { s: 2, u: 3 });
      return s;
    },
    steps: [
      ['读图', '车轮沿斜面向下纯滚动，R = 0.5 m，$v_O$ = 1 m/s，$a_O$ = 3 m/s²，均沿斜面向下。1 为接触点，3 为对面点，2、4 在平行于斜面的直径两端，2 在前方（下坡一侧）。'],
      ['角速度和角加速度', '接触点 1 是瞬心：$$ω=#frac{v_O}{R}=2 #t{rad/s}，α=#frac{a_O}{R}=6 #t{rad/s^2}$$都为顺时针。'],
      ['基点法', '以 O 为基点：$a_i=a_O+a_{iO}^t+a_{iO}^n$。$$a_{iO}^t=Rα=3 #t{m/s^2}，a_{iO}^n=Rω^2=2 #t{m/s^2}$$$a^t$ 垂直于 Oi，$a^n$ 指向 O。图中为点 3 的两个分量。'],
      ['点 1、点 3', '点 1：$a_{1O}^t$ 与 $a_O$ 等值反向抵消，$a_1=a_{1O}^n$ = 2 m/s²，指向 O。<br>点 3：$a_O$ 与 $a_{3O}^t$ 同向相加为 6，$a_{3O}^n$ = 2 垂直于斜面：$$a_3=#sqrt{6^2+2^2}=6.32 #t{m/s^2}$$'],
      ['点 2、点 4', '点 2：沿斜面 $a_O-a^n$ = 1，垂直斜面 $a^t$ = 3：$$a_2=#sqrt{1^2+3^2}=3.16 #t{m/s^2}$$点 4：沿斜面 $a_O+a^n$ = 5，垂直斜面 $a^t$ = 3：$$a_4=#sqrt{5^2+3^2}=5.83 #t{m/s^2}$$']
    ]
  }],
  write: [['解：接触点 1 为瞬心：$ω=#frac{v_O}{R}=2 #t{rad/s}$，$α=#frac{a_O}{R}=6 #t{rad/s^2}$。'], ['以 O 为基点：$a_i=a_O+a_{iO}^t+a_{iO}^n$，$a_{iO}^t=Rα=3 #t{m/s^2}$，$a_{iO}^n=Rω^2=2 #t{m/s^2}$。'], '$a_1=a_{1O}^n=2 #t{m/s^2}$（指向 O）', '$a_2=#sqrt{(3-2)^2+3^2}=3.16 #t{m/s^2}$', '$a_3=#sqrt{(3+3)^2+2^2}=6.32 #t{m/s^2}$', '$a_4=#sqrt{(3+2)^2+3^2}=5.83 #t{m/s^2}$', ['答：$a_1$ = 2 m/s²，$a_2$ = 3.16 m/s²，$a_3$ = 6.32 m/s²，$a_4$ = 5.83 m/s²。']],
  rd: ['', '', '点 1 的切向分量与 $a_O$ 抵消。', '点 2 在前方，法向分量指向 O，与 $a_O$ 反向。', '点 3 的切向分量与 $a_O$ 同向。', '点 4 在后方，法向分量与 $a_O$ 同向。'],
  ans: '$a_1$ = 2 m/s²，$a_2$ = 3.16 m/s²，$a_3$ = 6.32 m/s²，$a_4$ = 5.83 m/s²。', pit: ['先判断各点 $a^t$、$a^n$ 的方向，再分沿斜面和垂直斜面两个方向合成。']
});

/* ---------- 第 16 题 圆槽滑块 ---------- */
const FB16 = (th, w, al) => fourBar([0, 0], [2.5, -Math.sqrt(3) / 2], 1, 2 * Math.sqrt(3), 2, (-60 - th) * RAD, w, al);
reg({
  id: 'h24-16', nav: '16', short: '圆槽滑块的加速度', no: '第 16 题',
  tag: 'P141 · 第 16 题 · 图 2-4-33', title: '滑块 B 在圆形槽内滑动，求该瞬时 B 的切向和法向加速度',
  orig: '在图 2-4-33 所示曲柄滑块机构中，曲柄 OA 绕 O 轴转动，其角速度为 $ω_O$，角加速度为 $α_O$。在某瞬时曲柄与水平线间成 60° 角，AB ⊥ OA。滑块 B 在圆形槽内滑动，此时半径 $O_1B$ 与连杆 AB 间成 30° 角。如 OA = r，AB = $2#sqrt{3}r$，$O_1B$ = 2r，求在该瞬时滑块 B 的切向和法向加速度。',
  given: 'OA = r，$ω_O$、$α_O$（均顺时针）；OA 与水平线成 60°，AB ⊥ OA，AB = $2#sqrt{3}r$；$O_1B$ = 2r，与 AB 成 30°', ask: '$a_B^t$、$a_B^n$',
  kp: ['t24-4', 't24-5', 't24-7'],
  sum: ['圆槽滑块 B 的切向、法向加速度', '$a_B^n=2rω_O^2$，$a_B^t=r(#sqrt{3}ω_O^2-2α_O)$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 3, 4],
    kst: { 1: ['t24-4'], 3: ['t24-7'] },
    qz: { 4: ['取哪个方向投影，可以消去 $a_{BA}^t$？', ['沿 BA 方向', '沿 $O_1B$ 方向', '水平方向'], 0, '$a_{BA}^t$ 垂直于 AB，在 AB 方向的投影为零。'] },
    params: { th: { label: '曲柄转过的角度', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 40, mode: 'loop' }, tools: [animTool(), jumpTool('回到图示位置', 'th', 0)], set: { 0: { th: 0 } },
    readout: P => {
      const R1 = FB16(P.th, -1, 0), R2 = FB16(P.th, 0, -1), rB = sub(R1.B, [2.5, -Math.sqrt(3) / 2]), n = mul(rB, -1 / 2), tv = nrm(R1.vB) > 1e-6 ? mul(R1.vB, 1 / nrm(R1.vB)) : [-n[1], n[0]];
      return `$v_B$ = ${fx(nrm(R1.vB))} $rω_O$，$a_B^n$ = <b>${fx(dot(R1.aB, n))} $rω_O^2$</b><br>沿 $v_B$ 方向：$a_B^t$ = <b>${fx(dot(R1.aB, tv))} $rω_O^2$ ${dot(R2.aB, tv) < 0 ? '−' : '+'} ${fx(Math.abs(dot(R2.aB, tv)))} $rα_O$</b>`;
    },
    svg(P) {
      const R = FB16(P.th, -1, 0), k = 80, m = map([100, 180], k), O = m([0, 0]), O1m = [2.5, -Math.sqrt(3) / 2], O1 = m(O1m), A = m(R.A), B = m(R.B), d0 = P.th === 0, sv = 40, sa = 40;
      const arc = rr => { const a1 = pol(...O1, rr, 5), a2 = pol(...O1, rr, 112); return `M${f(a1[0])},${f(a1[1])} A${rr},${rr} 0 0 0 ${f(a2[0])},${f(a2[1])}`; };
      let s = `<path d="${arc(2 * k - 14)}" class="ln"/><path d="${arc(2 * k + 14)}" class="ln"/>` + D.rod([O, A]) + D.rod([A, B]) + blk(B, dg(sub(R.B, O1m)) - 90, 30, 22) + D.fixed(...O, 180) + D.pin(...A) + D.pin(...B, { r: 4 }) + `<circle cx="${f(O1[0])}" cy="${f(O1[1])}" r="3.5" class="inkf"/>`;
      s += D.txt(O[0] - 20, O[1] + 4, 'O') + D.txt(O1[0] + 22, O1[1] + 6, 'O_1') + D.txt(...pol(...A, 20, dg(R.A) - 70), 'A') + D.txt(...pol(...B, 30, dg(sub(R.B, O1m)) + 12), 'B') + D.couple(...O, 26, true, 'ω_O', { c: 'k', a1: 200, a2: 110, lp: [O[0] - 34, O[1] - 30] });
      if (d0) s += D.ln(O[0], O[1], O[0] + 60, O[1], 'ln') + D.arc(...O, 40, -60, 0, '60°', { lo: 18 }) + D.ln(...O1, ...B, 'dsh') + D.arc(...B, 44, 210, 240, '30°', { lo: 16 }) + D.rt(...A, 120, 30, 9);
      s += vec(A, R.vA, sv, { c: 'k', s: 1, u: 3, l: 'v_A', sd: -1 }) + vec(B, R.vB, sv, { c: 'r', s: 1, u: 3, l: 'v_B' });
      const Pm = meet([0, 0], R.A, O1m, sub(R.B, O1m)), Pp = Pm && m(Pm);
      if (inb(Pp, 0, 0, 520, 460)) s += D.g(D.ln(...A, ...Pp, 'dsh') + D.ln(...O1, ...Pp, 'dsh') + ic(Pp, 'P', {}, [14, 4]), { s: 1, u: 2 });
      if (d0) {
        s += D.af(...B, 2 * sa, 240, { c: 'r', g: 0, s: 2, l: aL('n', 'B'), lp: pol(...B, 2 * sa + 10, 225) });
        s += D.ai(...A, sa, 120, { c: 'k', s: 3, g: 5, l: aL('n', 'A'), lp: pol(...A, sa + 22, -50) }) + D.af(...A, sa, 210, { c: 'k', g: 0, s: 3, l: aL('t', 'A'), lp: pol(...A, sa + 18, 230) }) + D.ai(...B, 0.866 * sa, 210, { c: 'k', s: 3, g: 5, l: aL('n', 'BA'), lp: pol(...B, 0.866 * sa + 30, 18) });
        s += D.af(...B, sa, 150, { c: 'u', g: 0, s: 3, l: aL('t', 'B'), lp: pol(...B, sa + 16, 162) }) + D.af(...B, sa, 300, { c: 'u', g: 0, s: 3, l: aL('t', 'BA'), lp: pol(...B, sa + 22, 300) });
      }
      return s;
    },
    steps: [
      ['读图', 'OA = r，$ω_O$、$α_O$ 顺时针；OA 与水平线成 60°，AB ⊥ OA，AB = $2#sqrt{3}r$；滑块 B 在以 $O_1$ 为圆心、$O_1B$ = 2r 的圆槽内滑动，$O_1B$ 与 AB 成 30°。'],
      ['速度分析', '$v_A=rω_O$，⊥ OA，恰沿 AB；$v_B⊥O_1B$，与 AB 成 60°。由速度投影定理：$$v_Bcos60°=v_A ⇒ v_B=2rω_O$$瞬心 P 为直线 OA 与 $O_1B$ 的交点，AP = 2r：$$ω_{AB}=#frac{v_A}{AP}=#frac{ω_O}{2}$$'],
      ['法向加速度', 'B 做圆周运动：$$a_B^n=#frac{v_B^2}{O_1B}=#frac{(2rω_O)^2}{2r}=2rω_O^2$$指向 $O_1$。'],
      ['加速度矢量式', '以 A 为基点：$$a_B^t+a_B^n=a_A^t+a_A^n+a_{BA}^t+a_{BA}^n$$$a_A^t=rα_O$（沿 $v_A$），$a_A^n=rω_O^2$（指向 O），$a_{BA}^n=AB·ω_{AB}^2=#frac{#sqrt{3}}{2}rω_O^2$（指向 A）。$a_B^t$ 设沿 $v_B$。'],
      ['向 ξ 轴投影', 'ξ 轴沿 BA，$a_{BA}^t$、$a_A^n$ 投影为零：$$a_B^tcos60°+a_B^ncos30°=a_A^t+a_{BA}^n$$$$a_B^t=r(2α_O-#sqrt{3}ω_O^2)$$'],
      ['结果', '$$a_B^n=2rω_O^2，a_B^t=r(#sqrt{3}ω_O^2-2α_O)$$后一式的正向与 $v_B$ 相反。']
    ]
  }],
  write: [['解：（1）速度。$v_A=rω_O$ 沿 AB，由速度投影定理：'], '$v_Bcos60°=v_A，v_B=2rω_O，ω_{AB}=#frac{v_A}{AP}=#frac{ω_O}{2}$', '$a_B^n=#frac{v_B^2}{O_1B}=2rω_O^2$', ['（2）以 A 为基点：$a_B^t+a_B^n=a_A^t+a_A^n+a_{BA}^t+a_{BA}^n$，向 BA 方向投影：'], '$a_B^tcos60°+a_B^ncos30°=a_A^t+a_{BA}^n=rα_O+#frac{#sqrt{3}}{2}rω_O^2$', '$a_B^t=2rα_O-#sqrt{3}rω_O^2$（以 $v_B$ 方向为正）', ['答：$a_B^n=2rω_O^2$，指向 $O_1$；$a_B^t=r(#sqrt{3}ω_O^2-2α_O)$，正值时与 $v_B$ 反向。']],
  rd: ['$v_A$ ⊥ OA，而 AB ⊥ OA，所以 $v_A$ 沿 AB。', 'P 在 OA 延长线上，AP = 2r。', 'B 的轨迹是半径 2r 的圆。', '', '$a_A^n$ 沿 AO，垂直于 BA，投影为零。', ''],
  ans: '$a_B^n=2rω_O^2$（指向 $O_1$），$a_B^t=r(#sqrt{3}ω_O^2-2α_O)$（正值时与 $v_B$ 反向）。', pit: ['滑块 B 做圆周运动，加速度要分切向、法向两项，不能只写一个 $a_B$。']
});
})();
