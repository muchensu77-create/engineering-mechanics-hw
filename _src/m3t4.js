/* ================= 模块三 任务四 动能定理：知识点、例题、作业 ================= */
(() => {
const G = 9.8;
const PHK = ['读题', '分析做功', '计算动能', '列动能定理', '求加速度'];
const n2 = v => (Math.round(v * 100) / 100).toFixed(2);
const n3 = v => (Math.round(v * 1000) / 1000).toFixed(3);
const sgn = v => (v < -1e-9 ? '−' : '') + Math.abs(v);
// 矩形物块（中心、宽、高）
const box = (cx, cy, w, h, o = {}) => `<rect x="${f(cx - w / 2)}" y="${f(cy - h / 2)}" width="${w}" height="${h}" class="${o.cls || 'body'}"${at(o)}/>`;
// 旋转的矩形（deg 为数学角）
const rbox = (cx, cy, w, h, deg, o = {}) => `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" class="${o.cls || 'body'}" transform="translate(${f(cx)} ${f(cy)}) rotate(${f(-deg)})"${at(o)}/>`;
const disk = (cx, cy, r, o = {}) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" class="${o.cls || 'body'}"${at(o)}/>`;
// 轮上的标记直径，表示转过的角度
const marks = (cx, cy, r, deg, n = 2) => { let s = ''; for (let i = 0; i < n; i++) { const a = deg + i * 180 / n; s += D.ln(...pol(cx, cy, r, a), ...pol(cx, cy, r, a + 180)); } return s; };
// 弹簧（锯齿线）
function spring(x1, y1, x2, y2, n = 10, w = 9) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux, a = Math.min(10, L * 0.12);
  const pts = [[x1, y1], [x1 + ux * a, y1 + uy * a]];
  for (let i = 0; i < n; i++) { const t = a + (L - 2 * a) * (i + 0.5) / n, s = i % 2 ? -1 : 1; pts.push([x1 + ux * t + nx * w * s, y1 + uy * t + ny * w * s]); }
  pts.push([x2 - ux * a, y2 - uy * a], [x2, y2]);
  return D.pl(pts, 'ln');
}
// 能量条：items = [[标签, 数值, 颜色变量]]，基线 y0，向上为正
function bars(x0, y0, items, sc, wd = 34, gap = 26) {
  let s = D.ln(x0 - 10, y0, x0 + items.length * (wd + gap) - gap + 10, y0);
  items.forEach(([t, v, c], i) => {
    const x = x0 + i * (wd + gap), h = v * sc;
    s += `<rect x="${f(x)}" y="${f(Math.min(y0, y0 - h))}" width="${wd}" height="${f(Math.abs(h)) || 0.1}" style="fill:var(${c});opacity:.75"/>`;
    s += D.note(x + wd / 2, h >= 0 ? y0 - h - 6 : y0 - h + 16, n1(v)) + D.txt(x + wd / 2, h >= 0 ? y0 + 20 : y0 - 8, t);
  });
  return s;
}
const sp = (x1, x2, y) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="1" style="fill:none;stroke:none"/>`;
// δ 带下标（lab 不处理 δ）
const dsub = (x, y, sub) => `<text x="${f(x)}" y="${f(y)}" class="pt" text-anchor="middle">δ<tspan dy="5" style="font-size:12px;font-style:normal">${sub}</tspan></text>`;
const ceil = (x1, x2, y) => D.hatch(x1, y, x2, y, -1);
const ground = (x1, x2, y) => D.hatch(x1, y, x2, y, 1);

taskDesc('t34', '从能量角度研究质点系的运动。质点系动能的改变量等于作用于质点系的全部力所做功的和：$T_2-T_1=ΣW$。');

/* ================= 知识点 ================= */
kp({
  id: 't34-1', task: 't34', title: '力的功',
  sum: '常力沿直线做功 $W=Fcosθ·s$，θ 为力与位移方向的夹角；变力的元功 $δW=F·dr$。功是代数量，单位 J。',
  how: 'θ < 90° 做正功，θ = 90° 不做功，θ > 90° 做负功。力始终垂直于位移时不做功。',
  w(el) {
    sliderW(el, '0 0 460 230', [
      { k: 'a', label: '力与位移的夹角 θ', min: 0, max: 180, step: 1, val: 30, fmt: v => v + '°' },
      { k: 's', label: '位移 s', min: 1, max: 4, step: 0.1, val: 3, fmt: v => n1(v) + ' m' }
    ], P => {
      const y = 170, x0 = 70, x1 = x0 + P.s * 70, c = [x1 + 30, y - 22];
      let s = ground(30, 440, y) + box(x0 + 30, y - 22, 60, 44, { cls: 'dsh' }) + box(...c, 60, 44);
      s += D.arrow(x0 + 30, y + 26, x1 + 30, y + 26, { c: 'g', h: 10, w: 4 }) + D.note((x0 + x1) / 2 + 30, y + 46, 's = ' + n1(P.s) + ' m');
      s += D.ln(c[0], c[1], c[0] + 90, c[1], 'dsh') + D.af(...c, 80, P.a, { g: 0, l: 'F', lp: pol(...c, 96, P.a) });
      if (P.a > 4) s += D.arc(...c, 30, 0, P.a, 'θ', { lo: 12 });
      const W = 10 * Math.cos(P.a * RAD) * P.s;
      return [s, `F = 10 N：$W=Fcosθ·s$ = 10 × cos${P.a}° × ${n1(P.s)} = <b>${n1(W)} J</b>（${Math.abs(W) < 0.05 ? '不做功' : W > 0 ? '正功' : '负功'}）`];
    });
  }
});
kp({
  id: 't34-2', task: 't34', title: '重力的功',
  sum: '$W_{12}=mg(z_1-z_2)$；质点系 $ΣW_{12}=mg(z_{C1}-z_{C2})$。只与始末位置的高度差有关，与路径无关。',
  how: '质心下降，重力做正功；质心上升，重力做负功。',
  w(el) {
    const A = [80, 60], B = [380, 220];
    const paths = [
      t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t],
      t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 200 * t * (1 - t)],
      t => t < 0.5 ? [A[0] + 40 * Math.sin(Math.PI * t), A[1] + (B[1] + 40 - A[1]) * Math.sin(Math.PI * t)] : [A[0] + 40 + (B[0] - A[0] - 40) * (2 * t - 1), B[1] + 40 - 40 * (2 * t - 1) ** 2]
    ];
    const pl = fn => { const p = []; for (let i = 0; i <= 60; i++) p.push(fn(i / 60)); return p; };
    const L = paths.map(fn => { const p = pl(fn); let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s / 100; });
    stepW(el, '0 0 460 290', ['路径 1', '路径 2', '路径 3'], k => {
      let s = ground(40, 440, 270);
      paths.forEach((fn, i) => { s += D.pl(pl(fn), i === k ? 'trace' : 'dsh'); });
      s += D.ln(A[0], A[1], 440, A[1], 'dsh') + D.ln(B[0], B[1], 440, B[1], 'dsh') + D.dim(425, A[1], 425, B[1], 'z_1 - z_2', { off: -12 });
      s += `<circle cx="${A[0]}" cy="${A[1]}" r="6" class="kdot"/><circle cx="${B[0]}" cy="${B[1]}" r="6" class="kdot"/>` + D.txt(A[0] - 6, A[1] - 12, 'M_1') + D.txt(B[0] - 16, B[1] + 22, 'M_2');
      return [s, `m = 2 kg，$z_1-z_2$ = 1.6 m。路径 ${k + 1} 长 ${n1(L[k])} m，$W=mg(z_1-z_2)$ = 2 × 9.8 × 1.6 = <b>31.4 J</b>，三条路径相同。`];
    });
  }
});
kp({
  id: 't34-3', task: 't34', title: '弹性力的功',
  sum: '$W_{12}=#frac{k}{2}(δ_1^2-δ_2^2)$，δ 为弹簧的变形量。只与始末变形量有关，与作用点的路径无关。',
  how: '变形量减小（$δ_1>δ_2$）做正功；变形量增大做负功。功等于 F–δ 图上 $δ_1$、$δ_2$ 之间梯形的面积。',
  w(el) {
    sliderW(el, '0 0 460 290', [
      { k: 'a', label: '初变形 δ₁', min: 0, max: 0.1, step: 0.005, val: 0.08, fmt: v => n3(v) + ' m' },
      { k: 'b', label: '末变形 δ₂', min: 0, max: 0.1, step: 0.005, val: 0.03, fmt: v => n3(v) + ' m' }
    ], P => {
      const O = [70, 250], sx = 3000, sy = 1, k = 2000, X = d => O[0] + d * sx, Y = d => O[1] - k * d * sy;
      let s = D.arrow(O[0] - 10, O[1], 420, O[1], { c: 'ax', h: 9, w: 4, l: 'δ', lp: [432, O[1] + 5] }) + D.arrow(O[0], O[1] + 10, O[0], 20, { c: 'ax', h: 9, w: 4, l: 'F', lp: [O[0] - 16, 28] });
      const lo = Math.min(P.a, P.b), hi = Math.max(P.a, P.b);
      s += `<polygon points="${f(X(lo))},${O[1]} ${f(X(hi))},${O[1]} ${f(X(hi))},${f(Y(hi))} ${f(X(lo))},${f(Y(lo))}" style="fill:var(${P.a >= P.b ? '--res' : '--unk'});opacity:.3"/>`;
      s += D.ln(O[0], O[1], X(0.11), Y(0.11)) + D.note(X(0.11) + 4, Y(0.11) - 6, 'F = kδ', { a: 'start' });
      s += D.ln(X(P.a), O[1], X(P.a), Y(P.a), 'dsh') + D.ln(X(P.b), O[1], X(P.b), Y(P.b), 'dsh');
      if (Math.abs(P.a - P.b) > 0.012) s += dsub(X(P.a), O[1] + 22, '1') + dsub(X(P.b), O[1] + 22, '2');
      else s += dsub(X(lo) - 14, O[1] + 22, '1') + dsub(X(lo) + 14, O[1] + 22, '2');
      const W = k / 2 * (P.a * P.a - P.b * P.b);
      return [s, `k = 2000 N/m：$W=#frac{k}{2}(δ_1^2-δ_2^2)$ = <b>${n2(W)} J</b>（${Math.abs(W) < 1e-3 ? '不做功' : W > 0 ? '变形减小，正功' : '变形增大，负功'}）`];
    });
  }
});
kp({
  id: 't34-4', task: 't34', title: '力偶的功（定轴转动刚体上力的功）',
  sum: '作用在定轴转动刚体上的力或力偶：$δW=M_zdφ$，$W_{12}=∫_{φ_1}^{φ_2}M_zdφ$；$M_z$ 为常量时 $W=M_zφ$。',
  how: '$M_z$ 是力（或力偶）对转轴之矩，与转向相同做正功，相反做负功；φ 用 rad。',
  w(el) {
    const w = sliderW(el, '0 0 460 260', [
      { k: 'p', label: '转角 φ', min: 0, max: 720, step: 1, val: 120, fmt: v => Math.round(v) + '°' },
      { k: 'M', label: '力偶矩 M', min: 5, max: 30, step: 1, val: 20, fmt: v => v + ' N·m' }
    ], P => {
      const O = [150, 130], r = 80, ph = P.p * RAD;
      let s = disk(...O, r) + marks(...O, r, P.p, 1) + `<circle cx="${f(pol(...O, r, P.p)[0])}" cy="${f(pol(...O, r, P.p)[1])}" r="5" class="kdot"/>` + D.ln(O[0], O[1], O[0] + r + 20, O[1], 'dsh');
      const a = P.p % 360; if (a > 3) s += D.wedge(...O, 0, 40, 0, a);
      s += D.fixed(...O) + D.couple(...O, r + 22, false, 'M', { c: 'k', a1: 30, a2: 150, lp: [O[0], O[1] - r - 36] });
      s += bars(330, 230, [['W', P.M * ph, '--res']], 0.48, 40);
      return [s, `$W=Mφ$ = ${P.M} × ${n2(ph)} rad = <b>${n1(P.M * ph)} J</b>（转了 ${n2(P.p / 360)} 圈）`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'p', 2, 720, 0);
  }
});
kp({
  id: 't34-5', task: 't34', title: '摩擦力、内力和约束力的功',
  sum: '动滑动摩擦力的功 $W=-∫fF_Nds$，恒为负，与路径有关。约束力做功之和为零的约束称为理想约束。',
  how: '纯滚动时接触点是速度瞬心，摩擦力不做功。刚体内力、不可伸长的绳的内力做功之和为零；弹簧内力、机器内的摩擦力做功。',
  w(el) {
    stepW(el, '0 0 460 250', ['滑动摩擦力', '纯滚动', '光滑铰链、绳'], k => {
      let s = '';
      if (k === 0) {
        const A = [110, 180], B = [400, 180];
        s += `<path d="M${A} L${B}" class="trace"/><path d="M${A} Q230,-10 ${B}" class="dsh"/>` + box(...A, 30, 30) + `<circle cx="${B[0]}" cy="${B[1]}" r="6" class="kdot"/>`;
        s += D.af(A[0] - 15, A[1], 44, 180, { c: 'u', l: "F′", lp: [A[0] - 72, A[1] + 6] }) + D.af(A[0] + 15, A[1], 40, 0, { c: 'g', dash: 1, l: 'v', lp: [A[0] + 66, A[1] - 6] });
        s += D.txt(A[0], A[1] + 34, 'A') + D.txt(B[0] + 4, B[1] + 26, 'B') + D.note(230, 200, '直线 4 m') + D.note(230, 70, '曲线 6 m');
        return [s, 'm = 5 kg，f = 0.2（俯视图）：直线 $W=-fmgs$ = <b>−39.2 J</b>；曲线 <b>−58.8 J</b>。滑动摩擦力的功与路径有关。'];
      }
      if (k === 1) {
        const C = [230, 120], R = 70, Pp = [230, 190];
        s += ground(60, 400, 190) + disk(...C, R) + D.pin(...C, { r: 4 }) + D.txt(C[0] + 14, C[1] - 8, 'C') + D.txt(Pp[0] - 18, Pp[1] + 22, 'P');
        s += D.af(...C, 60, 0, { c: 'g', l: 'v_C' }) + D.af(Pp[0], Pp[1], 50, 180, { c: 'u', l: 'F_S', lp: [Pp[0] - 70, Pp[1] + 6] }) + D.af(Pp[0], Pp[1], 44, 90, { c: 'u', g: 6, l: 'F_N', lp: [Pp[0] + 24, Pp[1] - 40] });
        s += D.af(C[0], C[1] - R, 120, 0, { c: 'g', dash: 1, l: '2v_C', lp: [C[0] + 140, C[1] - R + 6] }) + `<circle cx="${Pp[0]}" cy="${Pp[1]}" r="5" class="kdot"/>`;
        return [s, '接触点 P 是速度瞬心，$v_P=0$，$δW=F·v_Pdt=0$：$F_N$、$F_S$ 都不做功。'];
      }
      const O = [230, 70], r = 34, A = [O[0] - r, 190], B = [O[0] + r, 150];
      s += ceil(180, 280, 20) + D.ln(O[0], 20, O[0], O[1]) + disk(...O, r) + D.pin(...O) + D.ln(A[0], O[1], A[0], A[1] - 20, 'rope') + D.ln(B[0], O[1], B[0], B[1] - 20, 'rope');
      s += box(A[0], A[1], 40, 40) + box(B[0], B[1], 40, 40) + D.txt(A[0] - 34, A[1] + 6, 'A') + D.txt(B[0] + 34, B[1] + 6, 'B');
      s += D.af(A[0], A[1] - 20, 40, 90, { c: 'u', g: 0, l: 'F_A', lp: [A[0] - 28, A[1] - 50] }) + D.af(B[0], B[1] - 20, 40, 90, { c: 'u', g: 0, l: 'F_B', lp: [B[0] + 30, B[1] - 50] });
      s += D.af(A[0] - 30, A[1] + 30, 34, 270, { c: 'g', dash: 1, l: 'dr_A', lp: [A[0] - 60, A[1] + 60] }) + D.af(B[0] + 30, B[1] - 10, 34, 90, { c: 'g', dash: 1, l: 'dr_B', lp: [B[0] + 62, B[1] - 34] });
      return [s, '$F_A=F_B$，绳不可伸长，$dr_A$、$dr_B$ 大小相等：$F_A$ 做负功、$F_B$ 做正功，和为零。光滑铰链、二力杆同理。'];
    });
  }
});
kp({
  id: 't34-6', task: 't34', title: '功率',
  sum: '单位时间内力做的功：$P=#frac{δW}{dt}=F·v=F_tv$；转动刚体 $P=M_zω$。单位 W，1 W = 1 J/s。',
  how: '功率一定时，力（力矩）与速度（角速度）成反比：上坡、切削力大时要降低速度。',
  w(el) {
    sliderW(el, '0 0 460 220', [{ k: 'v', label: '速度 v', min: 2, max: 30, step: 0.5, val: 10, fmt: v => n1(v) + ' m/s' }], P => {
      const th = 12, B0 = [30, 200], c = pol(...pol(...B0, 200, th), 26, th + 90), Ft = 60 / P.v;
      let s = D.hatch(...B0, ...pol(...B0, 420, th), 1) + rbox(...c, 80, 44, th) + disk(...pol(...pol(...B0, 175, th), 10, th + 90), 10) + disk(...pol(...pol(...B0, 225, th), 10, th + 90), 10);
      s += D.af(...pol(...c, 40, th), 10 + Ft * 5, th, { g: 0, l: 'F_t' }) + D.af(...pol(...c, 30, th + 90), P.v * 5, th, { c: 'g', dash: 1, g: 0, l: 'v' });
      return [s, `P = 60 kW 不变：$F_t=#frac{P}{v}$ = 60 / ${n1(P.v)} = <b>${n1(Ft)} kN</b>`];
    });
  }
});
kp({
  id: 't34-7', task: 't34', title: '质点和质点系的动能',
  sum: '质点 $T=#frac{1}{2}mv^2$，是标量，恒为正。质点系 $T=Σ#frac{1}{2}m_iv_i^2$，为各质点动能的算术和。',
  how: '计算质点系动能不必考虑各速度的方向，先找出各质点速度与某一个速度的关系，再相加。',
  w(el) {
    const w = sliderW(el, '0 0 460 300', [
      { k: 'v', label: '速度 v', min: 0, max: 3, step: 0.1, val: 2, fmt: v => n1(v) + ' m/s' },
      { k: 'x', label: '位置', min: 0, max: 50, step: 1, val: 10, fmt: v => Math.round(v) + '' }
    ], P => {
      const L = [150, 110], Rt = [330, 110], r = 10, d = P.x;
      let s = `<polygon points="150,110 330,110 330,290 90,290 60,200" class="body"/>` + D.hatch(60, 200, 150, 110, 1) + D.hatch(150, 110, 330, 110, -1);
      s += disk(...L, r) + disk(...Rt, r) + D.pin(...L, { r: 3 }) + D.pin(...Rt, { r: 3 });
      const m3 = pol(...pol(60, 200, 30 + d, 45), 16, 135), m2 = [200 + d, 110 - r - 14], m1 = [Rt[0] + r, 200 + d];
      s += D.ln(...pol(...m3, 16, 45), ...pol(...L, r, 135), 'rope') + D.ln(L[0], L[1] - r, m2[0] - 20, L[1] - r, 'rope') + D.ln(m2[0] + 20, Rt[1] - r, Rt[0], Rt[1] - r, 'rope') + D.ln(Rt[0] + r, Rt[1], m1[0], m1[1] - 16, 'rope');
      s += rbox(...m3, 34, 28, 45) + box(...m2, 40, 28) + box(...m1, 30, 32);
      s += D.txt(m3[0], m3[1] + 6, 'm_3') + D.txt(m2[0], m2[1] + 6, 'm_2') + D.txt(m1[0], m1[1] + 6, 'm_1');
      if (P.v > 0.1) { const l = 14 + P.v * 14; s += D.af(...pol(...m3, 22, 135), l, 45, { c: 'g', g: 0, l: 'v_3', lp: pol(...pol(...m3, 22, 135), l + 6, 70) }) + D.af(m2[0] + 22, m2[1] - 18, l, 0, { c: 'g', g: 0, l: 'v_2', lp: [m2[0] + 30 + l, m2[1] - 26] }) + D.af(m1[0] + 22, m1[1], l, 270, { c: 'g', g: 0, l: 'v_1', lp: [m1[0] + 44, m1[1] + l / 2 + 10] }); }
      return [s, `$m_1=2m_2=4m_3$，取 $m_3$ = 1 kg：$T=#frac{1}{2}(m_1+m_2+m_3)v^2=#frac{7}{2}m_3v^2$ = <b>${n2(3.5 * P.v * P.v)} J</b>`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'x', 0.4, 50, 0);
  }
});
kp({
  id: 't34-8', task: 't34', title: '平移和定轴转动刚体的动能',
  sum: '平移刚体 $T=#frac{1}{2}mv_C^2$；绕定轴 z 转动的刚体 $T=#frac{1}{2}J_zω^2$。',
  how: '定轴转动刚体上各点速度 $v_i=r_iω$，$Σ#frac{1}{2}m_ir_i^2ω^2=#frac{1}{2}J_zω^2$。$J_z$ 用平行移轴定理 $J_z=J_C+md^2$ 求。',
  w(el) {
    stepW(el, '0 0 460 250', ['平移', '定轴转动'], k => {
      let s = '';
      if (k === 0) {
        s += ground(40, 420, 200) + box(200, 150, 160, 100) + D.txt(200, 156, 'C');
        [[140, 120], [260, 120], [140, 180], [260, 180], [200, 150]].forEach(p => { s += D.af(...p, 50, 0, { c: 'g', g: 6 }); });
        return [s, 'm = 2 kg，各点速度相同，v = 3 m/s：$T=#frac{1}{2}mv^2$ = <b>9 J</b>'];
      }
      const O = [200, 140], R = 92;
      s += disk(...O, R) + D.fixed(...O) + D.txt(O[0] - 18, O[1] - 8, 'O') + D.couple(...O, R + 18, false, 'ω', { c: 'k', a1: 60, a2: 120, lp: [O[0], O[1] - R - 30] });
      [30, 60, 100].forEach((r, i) => { const p = pol(...O, r, -20 - i * 8); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" class="kdot"/>` + D.af(...p, r * 0.7, 70 - i * 8, { c: 'g', g: 4 }); });
      return [s, '均质圆盘 m = 2 kg，R = 0.5 m，ω = 6 rad/s：$J_O=#frac{1}{2}mR^2$ = 0.25 kg·m²，$T=#frac{1}{2}J_Oω^2$ = <b>4.5 J</b>'];
    });
  }
});
kp({
  id: 't34-9', task: 't34', title: '平面运动刚体的动能',
  sum: '$T=#frac{1}{2}mv_C^2+#frac{1}{2}J_Cω^2$：随质心平移的动能与绕质心转动的动能之和。也可写成 $T=#frac{1}{2}J_Pω^2$，P 为速度瞬心。',
  how: '纯滚动的轮 $ω=#frac{v_C}{R}$。均质圆盘 $T=#frac{3}{4}mv_C^2$，质量集中在轮缘的圆环 $T=mv_C^2$。',
  w(el) {
    const w = sliderW(el, '0 0 460 250', [
      { k: 'v', label: '轮心速度', min: 0.5, max: 4, step: 0.1, val: 2, fmt: v => n1(v) + ' m/s' },
      { k: 'x', label: '位置', min: 0, max: 200, step: 1, val: 40, fmt: v => Math.round(v) + '' }
    ], P => {
      const R = 70, C = [100 + P.x, 120], y0 = C[1] + R;
      let s = ground(20, 440, y0) + disk(...C, R) + marks(...C, R, -P.x / R / RAD, 2) + D.pin(...C, { r: 4 }) + D.txt(C[0] + 16, C[1] + 22, 'C') + D.txt(C[0] - 14, y0 + 22, 'P');
      for (let i = -2; i <= 2; i++) { const y = C[1] + i * R / 2, l = (y0 - y) / R * P.v * 18; if (l > 3) s += D.af(C[0], y, l, 0, { c: 'g', g: 0, h: 9, w: 4 }); }
      s += D.ln(C[0], y0, C[0] + 2 * P.v * 18, C[1] - R, 'dsh');
      const T1 = 0.5 * 2 * P.v ** 2, T2 = 0.5 * 0.25 * (P.v / 0.5) ** 2;
      return [s, `均质圆盘 m = 2 kg，R = 0.5 m：$#frac{1}{2}mv_C^2$ = ${n2(T1)} J，$#frac{1}{2}J_Cω^2$ = ${n2(T2)} J，T = <b>${n2(T1 + T2)} J</b>`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'x', 1, 200, 0);
  }
});
kp({
  id: 't34-10', task: 't34', title: '动能定理',
  sum: '质点系在某一过程中动能的改变量，等于作用于质点系的全部力在这一过程中所做功的和：$T_2-T_1=ΣW_i$；微分形式 $dT=ΣδW_i$。',
  how: '解题步骤：选对象，分析哪些力做功并写出功；分析各物体的运动，写出始末动能；列方程求解。理想约束的约束力不必画出。',
  w(el) {
    const w = sliderW(el, '0 0 460 260', [{ k: 's', label: '滑过的距离 s', min: 0, max: 4, step: 0.05, val: 2, fmt: v => n2(v) + ' m' }], P => {
      const y = 200, x = 80 + P.s * 28;
      let s = ground(20, 280, y) + box(x + 25, y - 20, 50, 40) + D.af(x + 50, y - 20, 50, 0, { g: 0, l: 'F', lp: [x + 112, y - 14] }) + D.af(x, y - 2, 36, 180, { c: 'u', g: 0, l: 'F_f', lp: [x - 54, y - 8] });
      const WF = 20 * P.s, Wf = -0.2 * 2 * G * P.s, T = WF + Wf;
      s += bars(320, 150, [['W_F', WF, '--known'], ['W_f', Wf, '--unk'], ['T', T, '--res']], 1.3, 28, 18);
      return [s, `m = 2 kg，F = 20 N，f = 0.2；G、$F_N$ 不做功。$T_2-0=W_F+W_f$ = ${n1(WF)} − ${n1(-Wf)} = <b>${n1(T)} J</b>，v = <b>${n2(Math.sqrt(T))} m/s</b>`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 's', 0.02, 4, 0);
  }
});
kp({
  id: 't34-11', task: 't34', title: '功率方程',
  sum: '$#frac{dT}{dt}=ΣP_i$：质点系动能对时间的一阶导数，等于作用于质点系所有力的功率的代数和。机械效率 $η=#frac{有效功率}{输入功率}$，η < 1。',
  how: '求加速度：写出任一位置的 T 和 ΣP，T 对 t 求导，其中 $#frac{dv}{dt}=a$、$#frac{dω}{dt}=α$，两边消去 v。也可把动能定理积分式两边对 t 求导。',
  w(el) {
    sliderW(el, '0 0 460 290', [{ k: 'M', label: '力矩 M', min: 10, max: 50, step: 1, val: 30, fmt: v => v + ' N·m' }], P => {
      const O = [150, 90], r = 60, a = (P.M - 19.6) / 2.4;
      let s = ceil(110, 190, 20) + D.ln(O[0], 20, O[0], O[1]) + disk(...O, r) + D.pin(...O) + D.couple(...O, 30, false, 'M', { c: 'k', lp: [O[0] - 40, O[1] - 26] });
      s += D.ln(O[0] + r, O[1], O[0] + r, 200, 'rope') + box(O[0] + r, 220, 46, 40) + D.txt(O[0] + r + 40, 226, 'm_2');
      if (Math.abs(a) > 0.2) s += D.af(O[0] + r + 40, 200, 14 + Math.abs(a) * 4, a > 0 ? 90 : 270, { c: 'r', g: 0, l: 'a', lp: [O[0] + r + 56, a > 0 ? 176 - Math.abs(a) * 4 : 236 + Math.abs(a) * 4] });
      return [s, `$m_1$ = 4 kg，$m_2$ = 10 kg，r = 0.2 m：$T=#frac{1}{4}(2m_2+m_1)v^2$，$ΣP=(#frac{M}{r}-m_2g)v$<br>求导：$a=#frac{2(M-m_2gr)}{r(2m_2+m_1)}$ = <b>${n2(a)} m/s²</b>（${a > 0.005 ? '向上' : a < -0.005 ? '向下' : '匀速'}）`];
    });
  }
});
kp({
  id: 't34-12', task: 't34', title: '势能与机械能守恒定律',
  sum: '势能：有势力从所在位置到零势能位置所做的功。重力 $V=mg(z-z_0)$，弹簧 $V=#frac{k}{2}δ^2$（零点取自然长度）。只有有势力做功时，$T_1+V_1=T_2+V_2$。',
  how: '有势力的功等于势能之差：$W_{12}=V_1-V_2$。有非保守力（如摩擦力）做功时：$(T_2+V_2)-(T_1+V_1)=W′_{12}$。',
  w(el) {
    const w = sliderW(el, '0 0 460 260', [{ k: 't', label: '相位', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' }], P => {
      const O = [150, 30], l = 160, th = 50 * Math.cos(P.t * RAD), B = pol(...O, l, 270 + th), V = G * (1 - Math.cos(th * RAD)), T = G * (Math.cos(th * RAD) - Math.cos(50 * RAD));
      let s = ceil(110, 190, O[1]) + D.ln(O[0], O[1], O[0], O[1] + l + 30, 'dsh') + D.ln(...O, ...B, 'rope') + disk(...B, 14) + D.pin(...O, { r: 3 }) + D.note(O[0] + 30, O[1] + l + 30, '零势能位置', { a: 'start' });
      s += bars(300, 220, [['T', T, '--res'], ['V', V, '--known'], ['T+V', T + V, '--geo']], 40, 30, 22);
      return [s, `m = 1 kg，l = 1 m，最大摆角 50°：T = ${n2(T)} J，V = ${n2(V)} J，<b>T + V = ${n2(T + V)} J</b> 不变`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 2, 360, 0);
  }
});
kp({
  id: 't34-13', task: 't34', title: '普遍定理的综合应用',
  sum: '动能定理是标量形式，理想约束的约束力不出现，适合求运动；动量定理、质心运动定理是矢量形式，适合已知运动求约束力。',
  how: '已知主动力求运动和约束力：先用动能定理（或动量矩定理）求速度、加速度，再用质心运动定理求约束力。',
  w(el) {
    stepW(el, '0 0 460 290', ['① 动能定理求 a', '② 质心运动定理求约束力'], k => {
      const O = [180, 90], r = 60, y = 220;
      let s = disk(...O, r) + D.fixed(...O) + D.couple(...O, 34, false, 'M', { c: 'k', lp: [O[0] - 6, O[1] - 44] }) + D.ln(O[0] + r, O[1], O[0] + r, y - 20, 'rope') + box(O[0] + r, y, 46, 40);
      s += D.af(O[0] + r, y + 20, 36, 270, { c: 'k', g: 0, l: 'm_{2}g', lp: [O[0] + r + 30, y + 54] }) + D.af(...O, 40, 270, { c: 'k', g: 26, l: 'm_{1}g', lp: [O[0] - 34, O[1] + 70] });
      if (k === 0) s += D.af(O[0] + r + 36, y, 40, 90, { c: 'r', g: 0, l: 'a', lp: [O[0] + r + 52, y - 30] });
      else s += D.af(...O, 50, 90, { c: 'r', g: 6, l: 'F_{Ox}', lp: [O[0] + 30, O[1] - 58] }) + D.af(...O, 40, 180, { c: 'r', g: 6, l: 'F_{Oy}', lp: [O[0] - 56, O[1] - 12] });
      return [s, k === 0 ? '$m_1$ = 4 kg，$m_2$ = 10 kg，r = 0.2 m，M = 30 N·m。约束力不做功：$a=#frac{2(M-m_2gr)}{r(2m_2+m_1)}$ = <b>4.33 m/s²</b>' : '质心运动定理（x 轴向上）：$m_2a=F_{Ox}-(m_1+m_2)g$，$F_{Ox}$ = 137.2 + 43.3 = <b>180.5 N</b>，$F_{Oy}$ = 0'];
    });
  }
});

/* ================= 例题 ================= */
/* ---------- 任务实施：鼓轮制动 ---------- */
reg({
  id: 'e34-0', nav: '实施', short: '鼓轮制动压力', no: '任务实施',
  tag: '任务四 · 任务描述与实施 · 图 3-4-1、图 3-4-17',
  title: '制动块压紧鼓轮，求使鼓轮转 10 圈后停止的压力 F',
  orig: '如图 3-4-1 所示鼓轮和制动块制动系统，已知鼓轮质量 m、半径 r、回转半径 ρ 及转动时的角速度 ω，制动块与轮缘的摩擦因数为 f，试求作用于制动块上的压力 F 应该为多大才能使鼓轮经 n 转后停止。假设 m = 150 kg，r = 0.34 m，ρ = 0.3 m，ω = 31.4 rad/s，f = 0.2，n = 10 转。',
  given: 'm = 150 kg，r = 0.34 m，ρ = 0.3 m，$ω_0$ = 31.4 rad/s，f = 0.2，n = 10 转', ask: '压力 F',
  kp: ['t34-5', 't34-4', 't34-8', 't34-10'],
  sum: ['制动块压力', 'F = 1.56 kN'],
  variants: [{
    phn: PHK.slice(0, 4), ph: [0, 1, 2, 3],
    kst: { 1: ['t34-5', 't34-4'], 2: ['t34-8'], 3: ['t34-10'] },
    qz: { 1: ['制动过程中哪些力做功？', ['只有摩擦力 $F_f$', '压力 F 和摩擦力 $F_f$', '所有力都做功'], 0, '轴承约束力和重力作用在不动的 O 点；F 沿半径方向，垂直于轮缘速度。'] },
    params: { t: { label: '制动时间', min: 0, max: 4, step: 0.01, val: 0, fmt: v => n2(v) + ' s' } },
    anim: { k: 't', speed: 0.4, mode: 'loop' }, tools: [animTool()],
    readout: P => { const ts = 4.0025, w0 = 31.4, ph = w0 * P.t - 0.5 * w0 / ts * P.t * P.t, n = ph / 2 / Math.PI, T = 6655.2 * (1 - n / 10); return `转过 ${n2(n)} 圈：ω = ${n1(w0 * (1 - P.t / ts))} rad/s，$W=-F_frφ$ = ${n1(-665.5 * n)} J，T = <b>${Math.round(Math.max(0, T))} J</b>`; },
    svg(P) {
      const O = [200, 190], R = 110, ts = 4.0025, ph = 31.4 * P.t - 0.5 * 31.4 / ts * P.t * P.t, a = ph / RAD;
      let s = disk(...O, R) + `<circle cx="${O[0]}" cy="${O[1]}" r="96" class="hole"/>` + disk(...O, 26);
      for (let i = 0; i < 4; i++) { const b = a + i * 90; s += D.ln(...pol(...O, 26, b - 5), ...pol(...O, 96, b - 3)) + D.ln(...pol(...O, 26, b + 5), ...pol(...O, 96, b + 3)); }
      s += `<circle cx="${O[0]}" cy="${O[1]}" r="12" class="hole"/>` + D.pin(...O, { r: 4 }) + D.txt(O[0] - 20, O[1] + 26, 'O');
      s += box(328, O[1], 36, 70) + D.ai(346, O[1], 60, 180, { g: 0, l: 'F', lp: [400, O[1] - 10] });
      s += D.couple(...O, R + 16, false, 'ω', { c: 'k', a1: 100, a2: 150, lp: pol(...O, R + 36, 135) }) + D.ln(...O, ...pol(...O, R, 55), 'dsh') + D.note(...pol(...O, 84, 64), 'r');
      s += D.af(O[0] + R, O[1] + 6, 54, 270, { c: 'u', g: 0, s: 1, l: 'F_f', lp: [O[0] + R - 22, O[1] + 62] });
      return s;
    },
    steps: [
      ['读题', '鼓轮绕 O 轴转动，初角速度 $ω_0$ = 31.4 rad/s。制动块以压力 F 压紧轮缘，f = 0.2，要求转 n = 10 圈后停止。取鼓轮为研究对象。'],
      ['分析做功', '轴承约束力和重力作用在不动的 O 点，不做功；F 垂直于轮缘速度，不做功。只有摩擦力 $F_f=fF$ 做负功，其力矩 $M_O=F_fr$：$$W=-M_Oφ=-fFr·2πn=-0.2*0.34*20πF=-4.27F$$'],
      ['计算动能', '定轴转动，$J_O=mρ^2$：$$T_1=#frac{1}{2}mρ^2ω_0^2=#frac{1}{2}*150*0.3^2*31.4^2=6655 #t{J}$$停止时 $T_2=0$。'],
      ['列动能定理', '$$T_2-T_1=ΣW：0-6655=-4.27F$$$$F=1558 #t{N}≈1.56 #t{kN}$$']
    ]
  }],
  write: [['解：取鼓轮为研究对象。只有摩擦力 $F_f=fF$ 做功。'], '$T_1=#frac{1}{2}J_Oω^2=#frac{1}{2}mρ^2ω^2=#frac{1}{2}*150*0.3^2*31.4^2=6655 #t{J}，T_2=0$', '$ΣW=-F_fr·2πn=-0.2*0.34*20πF=-4.27F$', '$T_2-T_1=ΣW：0-6655=-4.27F$', ['答：F = 1.56 kN。']],
  rd: ['约束力、重力不做功，压力 F 与速度垂直也不做功。', '回转半径 ρ 给出 $J_O=mρ^2$，不要用 $#frac{1}{2}mr^2$。', '10 圈对应转角 20π rad。', '', ''],
  ans: 'F = 1.56 kN。',
  pit: ['转动惯量用回转半径 ρ 计算，$J_O=mρ^2$。', '转角要换成 rad：n 圈为 2πn。']
});

/* ---------- 例 3-4-1 落到弹簧板上 ---------- */
reg({
  id: 'e34-1', nav: '例1', short: '弹簧最大压缩量', no: '例 3-4-1',
  tag: '任务四 · 例 3-4-1 · 图 3-4-13',
  title: '质点自由落到弹簧支持的板上，求弹簧的最大压缩量',
  orig: '质量为 m 的质点，自高处自由落下，落到下面有弹簧支持的板上，如图 3-4-13 所示。设板和弹簧的质量都可忽略不计，弹簧的刚度系数为 k，求弹簧的最大压缩量。',
  given: '质量 m，下落高度 h（位置 Ⅰ 到 Ⅱ），刚度系数 k；板和弹簧质量不计', ask: '弹簧最大压缩量 $δ_{max}$',
  kp: ['t34-2', 't34-3', 't34-10', 't34-12'],
  sum: ['弹簧最大压缩量', '$δ_{max}=#frac{mg}{k}+#frac{1}{k}#sqrt{m^2g^2+2kmgh}$'],
  variants: [{
    phn: ['读题', '第一段', '第二段', '解出', '检查'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-2', 't34-10'], 2: ['t34-3'], 4: ['t34-12'] },
    qz: { 2: ['第二段中弹性力做正功还是负功？', ['负功', '正功'], 0, '弹簧被压缩，变形量由 0 增大到 $δ_{max}$。'] },
    params: { x: { label: '下落距离', min: 0, max: 0.3103, step: 0.001, val: 0, fmt: v => n3(v) + ' m' } },
    anim: { k: 'x', speed: 0.12, mode: 'bounce' }, tools: [animTool()],
    set: { 0: { x: 0 }, 1: { x: 0.2 }, 2: { x: 0.3103 }, 3: { x: 0.3103 }, 4: { x: 0.3103 } },
    readout: P => { const WG = G * P.x, Wk = P.x > 0.2 ? -250 * (P.x - 0.2) ** 2 : 0; return `取 m = 1 kg，h = 0.2 m，k = 500 N/m：$W_G$ = ${n2(WG)} J，$W_k$ = ${n2(Wk)} J，T = <b>${n2(Math.max(0, WG + Wk))} J</b>`; },
    svg(P) {
      const S = 600, yI = 100, yII = yI + 0.2 * S, yIII = yI + 0.3103 * S, yb = yI + P.x * S, yp = Math.max(yII, yb), gy = 350, cx = 200;
      let s = sp(60, 420, 300) + ground(120, 280, gy) + spring(cx, yp + 6, cx, gy, 9, 14) + `<rect x="${cx - 70}" y="${f(yp)}" width="140" height="6" class="body"/>` + box(cx, yb - 16, 50, 32) + D.txt(cx, yb - 10, 'm');
      [[yI, 'Ⅰ'], [yII, 'Ⅱ'], [yIII, 'Ⅲ']].forEach(([y, t]) => { s += D.ln(250, y, 340, y, 'dsh') + D.note(354, y + 5, t); });
      s += D.dim(300, yI, 300, yII, 'h', { off: 12 }) + D.dim(320, yII, 320, yIII, '', { off: 12 }) + `<text x="306" y="${f((yII + yIII) / 2 + 5)}" class="dmt" text-anchor="end">δ<tspan class="sb" dy="4" style="font-size:11px">max</tspan></text>`;
      s += D.af(cx + 34, yb - 16, 36, 270, { g: 0, s: 1, l: 'mg', lp: [cx + 56, yb + 16] });
      if (yb > yII + 3) s += D.af(cx - 50, yp, 8 + (yb - yII) * 0.7, 90, { c: 'u', g: 0, l: 'F', lp: [cx - 66, yp - 10 - (yb - yII) * 0.35] });
      return s;
    },
    steps: [
      ['读题', '质点从位置 Ⅰ 自由下落 h 到板上（位置 Ⅱ），再压缩弹簧，速度为零时到达最低位置 Ⅲ，压缩量最大。板和弹簧质量不计。'],
      ['第一段 Ⅰ → Ⅱ', '只有重力做功 mgh，初动能为零：$$#frac{1}{2}mv_1^2-0=mgh ⇒ v_1=#sqrt{2gh}$$'],
      ['第二段 Ⅱ → Ⅲ', '末速度为零。重力做功 $mgδ_{max}$，弹性力做功 $#frac{k}{2}(0-δ_{max}^2)$：$$0-#frac{1}{2}mv_1^2=mgδ_{max}-#frac{1}{2}kδ_{max}^2$$'],
      ['解出', '代入 $v_1^2=2gh$，解关于 $δ_{max}$ 的二次方程，压缩量为正，取正号：$$δ_{max}=#frac{mg}{k}+#frac{1}{k}#sqrt{m^2g^2+2kmgh}$$'],
      ['全程列一个方程', 'Ⅰ → Ⅲ 始末动能都为零：$$0-0=mg(h+δ_{max})-#frac{1}{2}kδ_{max}^2$$解得同一结果。动能定理只看始末状态，不必考虑中间速度的变化。']
    ]
  }],
  write: [['解：取质点为研究对象，对 Ⅰ → Ⅲ 全过程应用动能定理，始末动能均为零。'], '$0-0=mg(h+δ_{max})-#frac{1}{2}kδ_{max}^2$', '$kδ_{max}^2-2mgδ_{max}-2mgh=0$', '$δ_{max}=#frac{mg}{k}+#frac{1}{k}#sqrt{m^2g^2+2kmgh}$', ['答：弹簧最大压缩量 $δ_{max}=#frac{mg}{k}+#frac{1}{k}#sqrt{m^2g^2+2kmgh}$。']],
  rd: ['分两段也可以，全程一个方程更简单。', '重力做功的高度差是 h + δmax；弹簧变形由 0 到 δmax，做负功。', '整理成一元二次方程。', '负根舍去。', ''],
  ans: '$δ_{max}=#frac{mg}{k}+#frac{1}{k}#sqrt{m^2g^2+2kmgh}$。',
  pit: ['全程重力下降的高度是 h + δmax，不是 h。', '弹性力的功按变形量算：$#frac{k}{2}(δ_1^2-δ_2^2)$，δ 从 0 开始。']
});

/* ---------- 斜坡 + 圆柱 + 鼓轮（例 3-4-2、第 20 题共用） ---------- */
function winch(o, d) {
  const B1 = pol(...o.B0, o.R2, o.th + 90), C = pol(...B1, d, o.th), Tp = pol(...B1, o.Lc, o.th), O = pol(...Tp, o.R1, o.th - 90), Dp = pol(...C, o.R2, o.th - 90);
  let s = D.hatch(...o.B0, ...pol(...o.B0, o.Ls, o.th), 1) + D.ln(...o.B0, o.B0[0] + 80, o.B0[1]) + D.arc(...o.B0, 40, 0, o.th, 'θ', { lo: 12 });
  s += disk(...C, o.R2) + marks(...C, o.R2, -d / o.R2 / RAD, 2) + D.pin(...C, { r: 4 });
  s += disk(...O, o.R1) + marks(...O, o.R1, -d / o.R1 / RAD, 1) + D.fixed(...O) + D.ln(...C, ...Tp, 'rope');
  return { s, C, O, Tp, Dp };
}

/* ---------- 例 3-4-2 卷扬机 ---------- */
const W2 = { th: 25, R1: 26, R2: 60, B0: [40, 400], Lc: 470, Ls: 380 };
reg({
  id: 'e34-2', nav: '例2', short: '卷扬机拉圆柱', no: '例 3-4-2',
  tag: '任务四 · 例 3-4-2 · 图 3-4-14',
  title: '鼓轮在常力偶作用下把圆柱沿斜坡上拉，求圆柱中心的速度和加速度',
  orig: '卷扬机如图 3-4-14 所示。鼓轮在常力偶 M 的作用下将圆柱沿斜坡上拉。已知鼓轮的半径为 $R_1$，质量为 $m_1$，质量分布在轮缘上；圆柱的半径为 $R_2$，质量为 $m_2$，质量均匀分布。设斜坡的倾角为 θ，圆柱只滚不滑。系统从静止开始运动，求圆柱中心 C 经过路程 s 时的速度和加速度。',
  given: '鼓轮 $m_1$、$R_1$（质量在轮缘）；圆柱 $m_2$、$R_2$（均质）；常力偶 M；倾角 θ；只滚不滑，由静止开始', ask: '圆柱中心 C 经过路程 s 时的 $v_C$、$a_C$',
  kp: ['t34-4', 't34-5', 't34-8', 't34-9', 't34-10', 't34-11'],
  sum: ['圆柱中心的速度和加速度', '$v_C=2#sqrt{#frac{(M-m_2gR_1sinθ)s}{R_1(2m_1+3m_2)}}$，$a=#frac{2(M-m_2gR_1sinθ)}{R_1(2m_1+3m_2)}$'],
  variants: [{
    phn: PHK, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-5', 't34-4'], 2: ['t34-8', 't34-9'], 3: ['t34-10'], 4: ['t34-11'] },
    qz: { 1: ['圆柱只滚不滑，静摩擦力 $F_S$ 做不做功？', ['不做功', '做负功'], 0, '$F_S$ 作用在速度瞬心 D 上，D 的速度为零。'] },
    params: { s: { label: '圆柱中心走过的路程', min: 0, max: 1, step: 0.01, val: 0.2, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 's', speed: 0.25, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const d = 110 + 180 * P.s, w = winch(W2, d), { C, O, Dp } = w;
      let s = w.s + D.txt(C[0] - 16, C[1] - 12, 'C') + D.txt(Dp[0] + 10, Dp[1] + 22, 'D') + D.txt(O[0] + 14, O[1] - 30, 'O');
      s += D.couple(...O, 40, true, 'M', { c: 'k', lp: [O[0] - 30, O[1] - 46] });
      s += D.g(D.af(...C, 50, 270, { c: 'k', g: 0, l: 'm_{2}g', lp: [C[0] - 34, C[1] + 52] }) + D.af(...Dp, 50, W2.th + 90, { c: 'u', g: 0, l: 'F_N', lp: pol(...Dp, 60, W2.th + 72) }) + D.af(...Dp, 44, W2.th + 180, { c: 'u', g: 0, l: 'F_S', lp: pol(...Dp, 50, W2.th + 200) }), { s: 1, u: 2 });
      s += D.g(D.af(...O, 40, 270, { c: 'k', g: 0, l: 'm_{1}g', lp: [O[0] + 20, O[1] + 58] }) + D.af(...O, 40, 0, { c: 'u', g: 26, l: 'F_{Ox}', lp: [O[0] + 82, O[1] + 18] }) + D.af(...O, 34, 90, { c: 'u', g: 26, l: 'F_{Oy}', lp: [O[0] + 30, O[1] - 52] }), { s: 1, u: 2 });
      s += D.af(...C, 70, W2.th, { c: 'r', g: 0, s: 2, l: 'v_C', lp: pol(...C, 86, W2.th + 10) });
      return s;
    },
    steps: [
      ['读题', '鼓轮（质量在轮缘，$m_1$、$R_1$）受常力偶 M，用绳把均质圆柱（$m_2$、$R_2$）沿倾角 θ 的斜坡上拉，圆柱只滚不滑，系统由静止开始。取鼓轮和圆柱组成的质点系。'],
      ['分析做功', 'O 点不动，$F_{Ox}$、$F_{Oy}$、$m_1g$ 不做功；$F_N$、$F_S$ 作用在瞬心 D，不做功；绳不可伸长，内力做功之和为零。$$W_{12}=Mφ-m_2gsinθ·s，φ=#frac{s}{R_1}$$'],
      ['计算动能', '鼓轮定轴转动，$J_1=m_1R_1^2$，$ω_1=#frac{v_C}{R_1}$；圆柱平面运动，$J_2=#frac{1}{2}m_2R_2^2$，$ω_2=#frac{v_C}{R_2}$：$$T_2=#frac{1}{2}J_1ω_1^2+#frac{1}{2}m_2v_C^2+#frac{1}{2}J_2ω_2^2=#frac{v_C^2}{4}(2m_1+3m_2)$$$T_1=0$。'],
      ['列动能定理', '$$#frac{v_C^2}{4}(2m_1+3m_2)-0=(#frac{M}{R_1}-m_2gsinθ)s$$$$v_C=2#sqrt{#frac{(M-m_2gR_1sinθ)s}{R_1(2m_1+3m_2)}}$$'],
      ['求加速度', '上式两边对 t 求导，$#frac{dv_C}{dt}=a$，$#frac{ds}{dt}=v_C$：$$#frac{v_C}{2}(2m_1+3m_2)a=(#frac{M}{R_1}-m_2gsinθ)v_C$$$$a=#frac{2(M-m_2gR_1sinθ)}{R_1(2m_1+3m_2)}$$']
    ]
  }],
  write: [['解：取鼓轮和圆柱组成的质点系。只有 M 和 $m_2g$ 做功：'], '$W_{12}=M#frac{s}{R_1}-m_2gsinθ·s$', '$T_1=0，T_2=#frac{1}{2}m_1R_1^2(#frac{v_C}{R_1})^2+#frac{1}{2}m_2v_C^2+#frac{1}{2}·#frac{1}{2}m_2R_2^2(#frac{v_C}{R_2})^2=#frac{v_C^2}{4}(2m_1+3m_2)$', '$#frac{v_C^2}{4}(2m_1+3m_2)=(#frac{M}{R_1}-m_2gsinθ)s$', '$v_C=2#sqrt{#frac{(M-m_2gR_1sinθ)s}{R_1(2m_1+3m_2)}}$', ['两边对 t 求导：$a=#frac{2(M-m_2gR_1sinθ)}{R_1(2m_1+3m_2)}$']],
  rd: ['理想约束，约束力不出现在方程中。', '鼓轮转角 φ = s/R₁。', '鼓轮质量在轮缘，J₁ = m₁R₁²；圆柱是平面运动，两部分动能都要算。', '', '', '求导时 ds/dt = v_C，两边消去 v_C。'],
  ans: '$v_C=2#sqrt{#frac{(M-m_2gR_1sinθ)s}{R_1(2m_1+3m_2)}}$，$a=#frac{2(M-m_2gR_1sinθ)}{R_1(2m_1+3m_2)}$。',
  pit: ['圆柱做平面运动，动能 = 平移动能 + 绕质心转动的动能。', '纯滚动时摩擦力不做功，不要把它写进功里。']
});

/* ---------- 例 3-4-3 滑轮提升 ---------- */
reg({
  id: 'e34-3', nav: '例3', short: '滑轮提升重物', no: '例 3-4-3',
  tag: '任务四 · 例 3-4-3 · 图 3-4-15',
  title: '电动机力矩带动滑轮提升重物，求重物的加速度和轴承 O 的约束力',
  orig: '在提升设备中（图 3-4-15），半径为 r、质量为 $m_1$ 的均质滑轮绕水平固定轴转动；一绳绕过滑轮吊一质量为 $m_2$ 的重物，由电动机传过来的转动力矩为 M。不计摩擦，求重物的加速度及轴承 O 的约束力。',
  given: '均质滑轮 $m_1$、r；重物 $m_2$；力矩 M；不计摩擦', ask: '重物的加速度 a；轴承 O 的约束力',
  kp: ['t34-6', 't34-8', 't34-11', 't34-13'],
  sum: ['重物加速度和轴承约束力', '$a=#frac{2(M-m_2gr)}{r(2m_2+m_1)}$；$F_{Ox}=(m_1+m_2)g+#frac{2m_2(M-m_2gr)}{r(2m_2+m_1)}$（铅直），$F_{Oy}=0$'],
  variants: [{
    phn: ['读题', '分析做功', '计算动能', '功率方程', '求约束力'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-6'], 2: ['t34-8'], 3: ['t34-11'], 4: ['t34-13'] },
    qz: { 4: ['求轴承约束力用哪个定理？', ['质心运动定理', '动能定理'], 0, '约束力不做功，动能定理的方程里不出现约束力。'] },
    params: { h: { label: '重物上升', min: 0, max: 1, step: 0.01, val: 0.3, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 'h', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const O = [220, 140], r = 70, yb = 330 - 110 * P.h;
      let s = disk(...O, r) + marks(...O, r, 110 * P.h / r / RAD, 2) + D.fixed(...O) + D.ln(O[0] + r, O[1], O[0] + r, yb - 20, 'rope') + box(O[0] + r, yb, 50, 40);
      s += D.txt(O[0] - 16, O[1] - 12, 'O') + D.couple(...O, r + 16, false, 'M', { c: 'k', a1: 110, a2: 170, lp: pol(...O, r + 36, 150) });
      s += D.arrow(60, 360, 60, 310, { c: 'ax', h: 9, w: 4, l: 'x', lp: [60, 300] }) + D.arrow(60, 360, 110, 360, { c: 'ax', h: 9, w: 4, l: 'y', lp: [122, 365] });
      s += D.g(D.af(O[0] + r, yb + 20, 40, 270, { c: 'k', g: 0, l: 'm_{2}g', lp: [O[0] + r + 34, yb + 56] }) + D.af(...O, 46, 270, { c: 'k', g: 26, l: 'm_{1}g', lp: [O[0] - 34, O[1] + 74] }), { s: 1 });
      s += D.af(...O, 50, 90, { c: 'u', g: 6, s: 1, u: 4, l: 'F_{Ox}', lp: [O[0] + 28, O[1] - 40] }) + D.af(...O, 50, 90, { c: 'r', g: 6, s: 4, l: 'F_{Ox}', lp: [O[0] + 28, O[1] - 40] }) + D.af(...O, 40, 0, { c: 'u', g: 6, s: 1, l: 'F_{Oy}', lp: [O[0] + 40, O[1] + 26] });
      s += D.af(O[0] + r + 40, yb + 10, 40, 90, { c: 'r', g: 0, s: 3, l: 'a', lp: [O[0] + r + 56, yb - 26] });
      return s;
    },
    steps: [
      ['读题', '均质滑轮（$m_1$、r）绕 O 轴转动，力矩 M 通过绳提升重物 $m_2$。既要求运动（a），又要求约束力，需联合应用两个定理。'],
      ['分析做功', '取系统为研究对象。$F_{Ox}$、$F_{Oy}$、$m_1g$ 作用在不动的 O 点，不做功；做功的只有 M 和 $m_2g$。$ω=#frac{v}{r}$，功率之和：$$ΣP=Mω-m_2gv=(#frac{M}{r}-m_2g)v$$'],
      ['计算动能', '重物平移，滑轮定轴转动，$J_O=#frac{1}{2}m_1r^2$：$$T=#frac{1}{2}m_2v^2+#frac{1}{2}J_Oω^2=#frac{1}{4}(2m_2+m_1)v^2$$'],
      ['功率方程', '$#frac{dT}{dt}=ΣP$，$#frac{dv}{dt}=a$：$$#frac{1}{2}(2m_2+m_1)va=(#frac{M}{r}-m_2g)v$$$$a=#frac{2(M-m_2gr)}{r(2m_2+m_1)}$$'],
      ['质心运动定理求约束力', 'x 轴铅直向上。滑轮质心不动，重物加速度 a 向上：$$m_2a=F_{Ox}-m_1g-m_2g$$$$F_{Ox}=(m_1+m_2)g+#frac{2m_2(M-m_2gr)}{r(2m_2+m_1)}$$水平方向无其他外力，$F_{Oy}=0$。']
    ]
  }],
  write: [['解：（1）取系统，只有 M 和 $m_2g$ 做功。$ω=#frac{v}{r}$，$J_O=#frac{1}{2}m_1r^2$。'], '$T=#frac{1}{2}m_2v^2+#frac{1}{2}J_Oω^2=#frac{1}{4}(2m_2+m_1)v^2，ΣP=(#frac{M}{r}-m_2g)v$', '$#frac{dT}{dt}=ΣP：#frac{1}{2}(2m_2+m_1)va=(#frac{M}{r}-m_2g)v$', '$a=#frac{2(M-m_2gr)}{r(2m_2+m_1)}$', ['（2）质心运动定理（x 轴向上）：'], '$m_2a=F_{Ox}-(m_1+m_2)g，F_{Oy}=0$', '$F_{Ox}=(m_1+m_2)g+#frac{2m_2(M-m_2gr)}{r(2m_2+m_1)}$'],
  rd: ['', '', '功率方程两边消去 v。', '', '质点系动量只有重物一项在变化。', '水平方向只有 $F_{Oy}$ 一个外力。', ''],
  ans: '$a=#frac{2(M-m_2gr)}{r(2m_2+m_1)}$；$F_{Ox}=(m_1+m_2)g+#frac{2m_2(M-m_2gr)}{r(2m_2+m_1)}$（铅直向上），$F_{Oy}=0$。',
  pit: ['动能定理求不出约束力，约束力要用质心运动定理求。', '书中 x 轴铅直向上，$F_{Ox}$ 是铅直方向的约束力。']
});

/* ---------- 例 3-4-4 鼓轮传送装置 ---------- */
const E4 = h0 => { const vO = Math.sqrt(2 * G * h0 * 1500 / 14340); return vO; };
reg({
  id: 'e34-4', nav: '例4', short: '鼓轮传送装置', no: '例 3-4-4',
  tag: '任务四 · 例 3-4-4 · 图 3-4-16',
  title: '物体 C 下降 h = 4 m，求鼓轮中心 O 的速度、加速度和所用时间',
  orig: '鼓轮质量 $m_1$ = 1500 kg，回转半径 ρ = 0.8 m，物体 C 的质量 $m_2$ = 1000 kg，它们的连接方式如图 3-4-16 所示。系统从静止开始释放，不计 B 点滑轮和绳子的质量。试求物体垂直下降 h = 4 m 后鼓轮中心 O 的速度、加速度及下降 h 所用的时间。其中，R = 1 m，r = 0.5 m。',
  given: '$m_1$ = 1500 kg，ρ = 0.8 m，R = 1 m，r = 0.5 m；$m_2$ = 1000 kg；h = 4 m；由静止释放', ask: '鼓轮中心 O 的 $v_O$、$a_O$；所用时间 t',
  kp: ['t34-9', 't34-2', 't34-10', 't34-11', 't34-12'],
  sum: ['鼓轮中心速度、加速度、时间', '$v_O$ = 1.65 m/s，$a_O$ = 1.025 m/s²，t = 1.6 s'],
  variants: [{
    phn: ['读题', '分析运动', '分析做功', '计算动能', '列动能定理', '求 a、t'], ph: [0, 1, 2, 3, 4, 5, 4],
    kst: { 1: ['t34-9'], 2: ['t34-2'], 4: ['t34-10'], 5: ['t34-11'], 6: ['t34-12'] },
    qz: { 1: ['鼓轮的速度瞬心在哪里？', ['A 点', 'O 点', 'D 点'], 0, '内圆上的绳 A 端固定在天花板上，A 点速度为零。'] },
    params: { h: { label: '鼓轮中心上升 h₀', min: 0, max: 1.3333, step: 0.01, val: 0.3, fmt: v => n2(v) + ' m' } },
    anim: { k: 'h', speed: 0.4, mode: 'bounce' }, tools: [animTool()],
    set: { 4: { h: 1.3333 }, 5: { h: 1.3333 } },
    readout: P => { const v = E4(P.h); return `C 下降 ${n2(3 * P.h)} m：$v_O$ = <b>${n2(v)} m/s</b>，$v_C=3v_O$ = ${n2(3 * v)} m/s`; },
    svg(P) {
      const k = 45, r = 30, R = 60, O = [200, 250 - k * P.h], A = [O[0] - r, O[1]], Dp = [O[0] + R, O[1]], B = [Dp[0] + 14, 80], C = [B[0] + 14, 170 + 3 * k * P.h];
      let s = sp(40, 460, 200) + ceil(120, 340, 40) + D.ln(A[0], 40, ...A, 'rope') + D.ln(B[0], 40, ...B) + disk(...B, 14) + D.pin(...B, { r: 3 }) + D.ln(Dp[0], B[1], ...Dp, 'rope') + D.ln(C[0], B[1], C[0], C[1] - 18, 'rope');
      s += disk(...O, R) + `<circle cx="${O[0]}" cy="${f(O[1])}" r="${r}" class="body"/>` + marks(...O, R, -P.h / 0.5 / RAD, 2) + D.pin(...O, { r: 4 }) + box(...C, 36, 36);
      s += D.txt(A[0] - 16, A[1] + 6, 'A') + D.txt(O[0] + 16, O[1] - 8, 'O') + D.txt(Dp[0] + 16, Dp[1] + 6, 'D') + D.txt(B[0] + 26, B[1] - 8, 'B') + D.txt(C[0] + 30, C[1] + 6, 'C');
      s += D.af(...O, 26, 90, { c: 'r', g: 6, s: 1, u: 2, l: 'v_O', lp: [O[0] - 22, O[1] - 34] }) + D.af(C[0] - 26, C[1], 66, 270, { c: 'r', g: 0, s: 1, u: 2, l: 'v_C', lp: [C[0] - 48, C[1] + 50] });
      s += D.g(D.af(...O, 50, 270, { c: 'k', g: 6, l: 'G_1', lp: [O[0] - 22, O[1] + 60] }) + D.af(C[0], C[1] + 18, 36, 270, { c: 'k', g: 0, l: 'G_2', lp: [C[0] + 24, C[1] + 54] }), { s: 2 });
      return s;
    },
    steps: [
      ['读题', '鼓轮内圆（半径 r）上的绳 A 端挂在天花板上，外圆（半径 R）上的绳绕过滑轮 B 吊物体 C。系统由静止释放，C 下降，鼓轮上升。取鼓轮和物体 C 组成的系统。'],
      ['分析运动', '鼓轮做平面运动，A 点绳不动，A 为速度瞬心：$$ω=#frac{v_O}{r}，v_C=v_D=(r+R)ω=3v_O$$C 下降 h 时 O 上升 $h_0=#frac{h}{3}=#frac{4}{3} #t{m}$。'],
      ['分析做功', 'A 点绳的拉力作用在瞬心上，B 处约束力作用点不动，都不做功。只有重力做功：$$ΣW=m_2g·3h_0-m_1gh_0=gh_0(3m_2-m_1)$$'],
      ['计算动能', '$J_O=m_1ρ^2$，$T_1=0$：$$T_2=#frac{1}{2}m_1v_O^2+#frac{1}{2}J_Oω^2+#frac{1}{2}m_2v_C^2=#frac{v_O^2}{2}(m_1+#frac{m_1ρ^2}{r^2}+9m_2)$$'],
      ['列动能定理', '$T_2-0=ΣW$：$$v_O=#sqrt{#frac{2gh_0(3m_2-m_1)}{m_1+m_1ρ^2/r^2+9m_2}}=#sqrt{#frac{2*9.8*#frac{4}{3}*1500}{14340}}=1.65 #t{m/s}$$'],
      ['求加速度和时间', '$v_O^2$ 对 t 求导，$#frac{dh_0}{dt}=v_O$：$$a_O=#frac{g(3m_2-m_1)}{m_1+m_1ρ^2/r^2+9m_2}=1.025 #t{m/s^2}$$匀加速上升 $h_0$：$t=#sqrt{#frac{2h_0}{a_O}}=1.6 #t{s}$'],
      ['用机械能守恒检查', '只有重力做功，也可用 $T_1+V_1=T_2+V_2$。取天花板为零势能线，势能减少量 $V_1-V_2=gh_0(3m_2-m_1)$，与动能定理得同一方程。']
    ]
  }],
  write: [['解：鼓轮瞬心为 A，$ω=#frac{v_O}{r}$，$v_C=(r+R)ω=3v_O$，$h_0=#frac{h}{3}$。'], '$T_1=0，T_2=#frac{1}{2}m_1v_O^2+#frac{1}{2}m_1ρ^2ω^2+#frac{1}{2}m_2v_C^2=#frac{v_O^2}{2}(m_1+#frac{m_1ρ^2}{r^2}+9m_2)$', '$ΣW=m_2g·3h_0-m_1gh_0=gh_0(3m_2-m_1)$', '$v_O=#sqrt{#frac{2gh_0(3m_2-m_1)}{m_1+m_1ρ^2/r^2+9m_2}}=1.65 #t{m/s}$', '$a_O=#frac{g(3m_2-m_1)}{m_1+m_1ρ^2/r^2+9m_2}=1.025 #t{m/s^2}$', '$t=#sqrt{#frac{2h_0}{a_O}}=#sqrt{#frac{2*4/3}{1.025}}=1.6 #t{s}$'],
  rd: ['A 点绳固定，是瞬心；D 到 A 的距离为 r + R。', '分母 m₁ + m₁ρ²/r² + 9m₂ = 1500 + 3840 + 9000 = 14340 kg。', '鼓轮重力做负功（上升），C 的重力做正功。', '', '对 t 求导：2v_O·a_O 与 2g(3m₂ − m₁)/14340 · v_O 相等。', 'a_O 是常量，按匀加速运动求时间。'],
  ans: '$v_O$ = 1.65 m/s，$a_O$ = 1.025 m/s²，t = 1.6 s。',
  pit: ['鼓轮是平面运动，动能包括 $#frac{1}{2}m_1v_O^2$ 和 $#frac{1}{2}J_Oω^2$ 两项。', '求时间用的是 O 上升的距离 4/3 m 和 $a_O$。']
});

/* ================= 思考与练习 ================= */
/* ---------- 第 1 题 三个抛出的质点 ---------- */
reg({
  id: 'h34-1', nav: '1', short: '三质点抛出落地', think: 1,
  tag: 'P192 · 第 1 题 · 图 3-4-18', title: '三个质点以大小相同、方向不同的初速度抛出，比较落地速度、重力的功和冲量',
  orig: '三个质量相同的质点，同时由点 A 以大小相同的初速度（$v_0=v_1=v_2$）抛出，但其方向各不相同，如图 3-4-18 所示。如不计空气阻力，这三个质点落到水平面时，三者的速度大小、方向是否相等？三者重力的功是否相等？三者重力的冲量是否相等？',
  given: '质量相同，初速度大小相同、方向不同，A 点高 H', ask: '落地速度、重力的功、重力的冲量是否相等',
  kp: ['t34-2', 't34-10'],
  sum: ['落地速度、重力的功和冲量', '速度大小相等、方向不同；重力的功相等；冲量不相等'],
  variants: [{
    kst: { 0: ['t34-2'], 1: ['t34-10'] },
    qz: { 0: ['三者重力的功是否相等？', ['相等', '不相等'], 0, '重力的功只与始末高度差 H 有关，与轨迹无关。'] },
    svg() {
      const A = [80, 60], gy = 300, v = 14;
      let s = D.hatch(A[0], A[1], A[0], gy, 1) + ground(A[0], 500, gy) + D.txt(A[0] + 2, A[1] - 14, 'A') + D.dim(46, A[1], 46, gy, 'H', { off: 12 });
      [[30, 'v_0', [150, 22]], [-15, 'v_1', [146, 70]], [-40, 'v_2', [122, 106]]].forEach(([a, l, lp]) => {
        const vx = v * Math.cos(a * RAD), vy = -v * Math.sin(a * RAD), T = (-vy + Math.sqrt(vy * vy + 2 * 240)), pts = [];
        for (let i = 0; i <= 40; i++) { const t = T * i / 40; pts.push([A[0] + vx * t, A[1] + vy * t + 0.5 * t * t]); }
        const E = pts[40], dir = Math.atan2(-(vy + T), vx) / RAD;
        s += D.pl(pts, 'ln') + D.af(...A, 50, a, { c: 'k', g: 0, l, lp }) + D.af(...E, 56, dir, { c: 'r', g: 0, s: 1 });
      });
      return s;
    },
    steps: [
      ['速度和功', '不计空气阻力，只有重力做功，$W=mgH$，三者相等。由动能定理 $#frac{1}{2}mv^2=#frac{1}{2}mv_0^2+mgH$，落地速度大小相等，方向各不相同。'],
      ['重力的冲量', '重力的冲量 $I=mgt$。三者在空中运动的时间不同，斜向上抛出的最长，所以重力的冲量不相等。']
    ]
  }],
  write: [['答：落地时三者速度大小相等、方向不同；重力的功都等于 mgH，相等；在空中运动的时间不同，重力的冲量 mgt 不相等。']],
  ans: '速度大小相等、方向不同；重力的功相等；重力的冲量不相等。', pit: ['功是标量，只看高度差；冲量是矢量，与作用时间有关。']
});

/* ---------- 第 2 题 切向力、法向力、瞬心上的力 ---------- */
reg({
  id: 'h34-2', nav: '2', short: '法向力与瞬心上的力', think: 1,
  tag: 'P192 · 第 2 题', title: '为什么切向力做功、法向力不做功？为什么作用在瞬心上的力不做功？',
  orig: '为什么切向力做功，法向力不做功？为什么作用在瞬心上的力不做功？', given: '', ask: '说明理由',
  kp: ['t34-1', 't34-5', 't34-6'],
  sum: ['法向力、瞬心上的力为何不做功', '法向力垂直于元位移；瞬心速度为零'],
  variants: [{
    kst: { 0: ['t34-1'], 1: ['t34-5'] },
    qz: { 0: ['法向力不做功的原因是什么？', ['与元位移 dr 垂直', '大小为零'], 0, '元位移 dr 沿轨迹切线。'] },
    svg() {
      const P0 = [30, 230], P1 = [150, 50], P2 = [290, 190], M = [0.25 * P0[0] + 0.5 * P1[0] + 0.25 * P2[0], 0.25 * P0[1] + 0.5 * P1[1] + 0.25 * P2[1]];
      const ta = angOf([P2[0] - P0[0], P2[1] - P0[1]]), fa = ta - 50, L = 80;
      let s = `<path d="M${P0} Q${P1} ${P2}" class="ln"/>` + D.af(...M, L, fa, { c: 'k', g: 0, l: 'F', lp: pol(...M, L + 14, fa) });
      s += D.af(...M, L * Math.cos(50 * RAD), ta, { c: 'g', g: 0, dash: 1, l: 'F_t' }) + D.af(...M, L * Math.sin(50 * RAD), ta - 90, { c: 'g', g: 0, dash: 1, l: 'F_n', lp: pol(...M, L * Math.sin(50 * RAD) + 12, ta - 105) });
      s += D.af(...M, 50, ta + 180, { c: 'r', g: 0, l: 'dr', lp: pol(...M, 66, ta + 172) }) + `<circle cx="${f(M[0])}" cy="${f(M[1])}" r="4" class="kdot"/>` + D.txt(M[0] - 4, M[1] - 14, 'M');
      const C = [420, 130], R = 60, Pp = [420, 190];
      s += ground(350, 500, 190) + disk(...C, R) + D.pin(...C, { r: 4 }) + D.af(...C, 44, 0, { c: 'g', g: 0, l: 'v_C' }) + D.af(...Pp, 50, 150, { c: 'k', g: 0, s: 1, l: 'F', lp: [Pp[0] - 52, Pp[1] - 38] }) + `<circle cx="${Pp[0]}" cy="${Pp[1]}" r="5" class="kdot"/>` + D.txt(Pp[0] + 14, Pp[1] + 20, 'P');
      return s;
    },
    steps: [
      ['切向力和法向力', '元功 $δW=F·dr$。元位移 dr 沿轨迹切线：切向分力 $F_t$ 与 dr 共线，$δW=F_tds≠0$；法向分力 $F_n$ 与 dr 垂直，元功为零。'],
      ['作用在瞬心上的力', '瞬心 P 此刻速度为零，力的功率 $P=F·v_P=0$，元功 $δW=F·v_Pdt=0$。例如纯滚动轮接触点的摩擦力和法向约束力。']
    ]
  }],
  write: [['答：元功 $δW=F·dr$，dr 沿轨迹切线。切向力与 dr 共线，做功；法向力与 dr 垂直，不做功。瞬心的速度为零，作用在瞬心上的力元功 $F·v_Pdt=0$，不做功。']],
  ans: '法向力垂直于元位移，元功为零；瞬心速度为零，作用于瞬心的力的元功为零。', pit: ['瞬心只是该瞬时速度为零，下一瞬时瞬心换成另一点，所以按元功判断。']
});

/* ---------- 第 3 题 两人爬绳 ---------- */
reg({
  id: 'h34-3', nav: '3', short: '两人沿绳爬升', think: 1,
  tag: 'P192 · 第 3 题', title: '两人重量相同，沿绕过无重滑轮的绳同时向上爬，比较到达先后、动能和做功',
  orig: '甲、乙两人重量相同，沿绕过无重滑轮的细绳，由静止起同时向上爬升，如甲比乙更努力上爬，问：（1）谁先到达上端？（2）谁的动能最大？（3）谁做的功多？（4）如何对甲、乙两人分别应用动能定理？',
  given: '两人重量 G 相同；滑轮、绳无重；由静止同时爬升', ask: '（1）～（4）',
  kp: ['t34-10', 't34-5'],
  sum: ['两人爬绳', '同时到达；动能相同；甲做功多'],
  variants: [{
    kst: { 0: ['t34-10'], 2: ['t34-5'] },
    qz: { 0: ['谁先到达上端？', ['同时到达', '甲先到', '乙先到'], 0, '两人受的外力相同，加速度相同。'] },
    svg() {
      const O = [240, 80], r = 44, yA = 260, yB = 260;
      let s = sp(40, 440, 100) + ceil(200, 280, 20) + D.ln(O[0], 20, ...O) + disk(...O, r) + D.pin(...O) + D.ln(O[0] - r, O[1], O[0] - r, yA - 30, 'rope') + D.ln(O[0] + r, O[1], O[0] + r, yB - 30, 'rope');
      s += box(O[0] - r, yA, 36, 60) + box(O[0] + r, yB, 36, 60) + D.note(O[0] - r, yA + 5, '甲') + D.note(O[0] + r, yB + 5, '乙');
      s += D.af(O[0] - r, yA - 30, 44, 90, { c: 'u', g: 0, l: 'F_T', lp: [O[0] - r - 30, yA - 58] }) + D.af(O[0] + r, yA - 30, 44, 90, { c: 'u', g: 0, l: 'F_T', lp: [O[0] + r + 30, yA - 58] });
      s += D.af(O[0] - r, yA + 30, 40, 270, { c: 'k', g: 0, l: 'G', lp: [O[0] - r - 20, yA + 70] }) + D.af(O[0] + r, yB + 30, 40, 270, { c: 'k', g: 0, l: 'G', lp: [O[0] + r + 20, yB + 70] });
      s += D.af(O[0] - r - 70, 130, 40, 270, { c: 'g', dash: 1, s: 2, l: 'x', lp: [O[0] - r - 86, 160] }) + D.af(O[0] + r + 70, 170, 40, 90, { c: 'g', dash: 1, s: 2, l: 'x', lp: [O[0] + r + 86, 140] });
      return s;
    },
    steps: [
      ['受力', '每人受重力 G 和绳的拉力 $F_T$。滑轮和绳无重，两侧拉力相等。由质心运动定理 $#frac{G}{g}a=F_T-G$，两人加速度相同。'],
      ['（1）（2）', '两人由静止同时出发，加速度始终相同，任一时刻速度相同、上升高度相同：同时到达上端，动能相同。'],
      ['（3）谁做功多', '人做的功是人体内力的功。甲爬得更用力，绳在甲一侧向下移动 x，乙一侧向上移动 x。甲相对绳爬过 h + x，乙只有 h − x，甲做的功多。'],
      ['（4）对每人应用动能定理', '取人为质点系，外力有 G 和 $F_T$，人体内力做功不为零：$$T_2-T_1=W_G+W_{F_T}+W_内$$$F_T$ 的作用点随绳运动，对甲做负功 $-F_Tx$，对乙做正功 $F_Tx$。']
    ]
  }],
  write: [['答：（1）两人受力相同，加速度相同，同时到达；（2）速度始终相同，动能相同；（3）甲相对绳爬过的绳长多，甲做的功多；（4）对每人：$T_2-T_1=W_G+W_{F_T}+W_内$，人体内力的功不为零，$F_T$ 对甲做负功、对乙做正功。']],
  ans: '同时到达；动能相同；甲做的功多；应用动能定理时要计入人体内力的功。', pit: ['人体是变形的质点系，内力（肌肉力）做功不为零。']
});

/* ---------- 第 4 题 两轮的动能 ---------- */
reg({
  id: 'h34-4', nav: '4', short: '偏心轮的动能', think: 1,
  tag: 'P192 · 第 4 题 · 图 3-4-19', title: '质量相同的两轮绕 O 以相同角速度转动，一个质心偏离 O，动能是否相同？',
  orig: '如图 3-4-19 所示两轮的质量相同，轮 A 的质量均匀分布，轮 B 的质心 C 偏离几何中心 O。设两轮以相同的角速度绕中心 O 转动，问它们的动能是否相同？',
  given: '两轮质量相同、角速度相同；A 均质，B 的质心偏离 O 距离 e', ask: '动能是否相同',
  kp: ['t34-8'],
  sum: ['两轮动能是否相同', '一般不相同，取决于对 O 轴的转动惯量'],
  variants: [{
    kst: { 0: ['t34-8'] },
    qz: { 0: ['两轮的动能是否相同？', ['一般不相同', '一定相同'], 0, '定轴转动刚体的动能取决于对转轴的转动惯量。'] },
    svg() {
      let s = '';
      [[110, 'A'], [330, 'B']].forEach(([x, n]) => {
        const O = [x, 150];
        s += disk(...O, 80) + D.fixed(...O) + D.txt(O[0] - 20, O[1] - 10, 'O') + D.txt(O[0] - 70, O[1] + 70, n) + D.couple(...O, 98, false, 'ω', { c: 'k', a1: 60, a2: 120, lp: [O[0], O[1] - 112] });
      });
      const C = pol(330, 150, 40, 40);
      s += D.ln(330, 150, ...C) + `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="4" class="kdot"/>` + D.txt(C[0] + 14, C[1] + 4, 'C') + D.note(334, 124, 'e');
      return s;
    },
    steps: [['判断', '两轮都绕 O 定轴转动，$T=#frac{1}{2}J_Oω^2$。轮 A：$J_O=#frac{1}{2}mR^2$；轮 B：$J_O=J_C+me^2$，与质量分布有关。两轮对 O 的转动惯量一般不相等，动能一般不相同；只有 $J_O$ 相等时才相同。']]
  }],
  write: [['答：$T=#frac{1}{2}J_Oω^2$，动能取决于对转轴 O 的转动惯量。轮 B 的 $J_O=J_C+me^2$，与轮 A 的 $#frac{1}{2}mR^2$ 一般不相等，所以两轮动能一般不相同。']],
  ans: '一般不相同，动能取决于两轮对 O 轴的转动惯量。', pit: ['质量和角速度相同不等于动能相同。']
});

/* ---------- 第 5 题 弹簧每缩短 20 mm ---------- */
reg({
  id: 'h34-5', nav: '5', short: '弹簧分段做功', think: 1,
  tag: 'P193 · 第 5 题 · 图 3-4-20', title: '弹簧拉到 l₁ 后放手，每缩短 20 mm，弹簧力做的功是否相同？',
  orig: '如图 3-4-20 所示将一弹簧拉到 $l_1$ 的长度放手，问弹簧每缩短相同的长度 20 mm，弹簧力做的功是否相同？',
  given: '原长 $l_0$，拉到 $l_1=l_0+60 #t{mm}$；位置 1、2、3 间隔 20 mm', ask: '每段弹簧力的功是否相同',
  kp: ['t34-3'],
  sum: ['每缩短 20 mm 的功', '不相同，三段之比 5∶3∶1'],
  variants: [{
    kst: { 0: ['t34-3'] },
    qz: { 0: ['每缩短 20 mm，弹簧力做的功是否相同？', ['不同，越来越小', '相同'], 0, '弹性力的功与变形量的平方差有关。'] },
    svg() {
      const y = 160, x0 = 40, xn = 300, sc = 1.5;
      let s = D.wall(x0, 110, 180, 1) + ground(x0, 420, y + 20) + spring(x0, y, xn + 90, y, 16, 10);
      [[xn + 30, '3'], [xn + 60, '2'], [xn + 90, '1']].forEach(([x, t]) => { s += disk(x + 8, y + 12, 8) + D.note(x + 8, y - 14, t); });
      s += D.dim(x0, 210, xn, 210, 'l_0', { off: 12 }) + D.dim(x0, 240, xn + 90, 240, 'l_1', { off: 12 }) + D.dim(xn, 210, xn + 30, 210, '', {}) + D.dim(xn + 30, 210, xn + 60, 210, '', {}) + D.dim(xn + 60, 210, xn + 90, 210, '', {});
      const O = [60, 420], X = d => O[0] + d * 5, Y = d => O[1] - d * 2;
      s += D.g(D.arrow(O[0] - 6, O[1], 400, O[1], { c: 'ax', h: 9, w: 4, l: 'δ', lp: [410, O[1] + 5] }) + D.arrow(O[0], O[1] + 6, O[0], 270, { c: 'ax', h: 9, w: 4, l: 'F', lp: [O[0] - 14, 280] }) + D.ln(...O, X(66), Y(66)), { s: 1 });
      [[60, 40, '5', .45], [40, 20, '3', .3], [20, 0, '1', .18]].forEach(([a, b, t, op]) => {
        s += D.g(`<polygon points="${X(b)},${O[1]} ${X(a)},${O[1]} ${X(a)},${Y(a)} ${X(b)},${Y(b)}" style="fill:var(--res);opacity:${op}"/>` + D.note((X(a) + X(b)) / 2, O[1] - 8, t) + D.note(X(a), O[1] + 18, a + ''), { s: 1 });
      });
      return s;
    },
    steps: [
      ['判断', '弹性力的功 $W=#frac{k}{2}(δ_1^2-δ_2^2)=#frac{k}{2}(δ_1+δ_2)(δ_1-δ_2)$。每段 $δ_1-δ_2$ = 20 mm 相同，但 $δ_1+δ_2$ 逐段减小，所以功不相同，越来越小。'],
      ['三段之比', '变形量依次为 60、40、20、0 mm：$$W_{12}∶W_{23}∶W_{30}=(60^2-40^2)∶(40^2-20^2)∶20^2=5∶3∶1$$即 F–δ 图上三个梯形的面积。']
    ]
  }],
  write: [['答：不相同。$W=#frac{k}{2}(δ_1^2-δ_2^2)$，各段变形量差相同，但变形量越来越小，三段的功之比为 5∶3∶1，第一段最多。']],
  ans: '不相同，越来越小（三段之比 5∶3∶1）。', pit: ['弹性力不是常力，不能用“力 × 距离”算每段的功。']
});

/* ---------- 第 6 题 粗糙圆槽 ---------- */
reg({
  id: 'h34-6', nav: '6', short: '圆槽内滑动一周', think: 1,
  tag: 'P193 · 第 6 题 · 图 3-4-21', title: '质点在粗糙水平圆槽内恰好滑动一周，摩擦力的功是否为零？',
  orig: '一质点 M 在粗糙的水平圆槽内滑动，如图 3-4-21 所示，如果该质点获得的初速度 $v_0$ 恰能使它在圆槽内滑动一周，则摩擦力的功等于零。这种说法对吗？为什么？',
  given: '粗糙水平圆槽；初速度 $v_0$ 恰好滑动一周', ask: '判断并说明理由',
  kp: ['t34-5', 't34-10'],
  sum: ['摩擦力的功是否为零', '不对，$W=-#frac{1}{2}mv_0^2$'],
  variants: [{
    kst: { 0: ['t34-5'], 1: ['t34-10'] },
    qz: { 0: ['滑动一周回到原处，摩擦力的功等于零吗？', ['不等于零', '等于零'], 0, '摩擦力始终与滑动方向相反，每一段元功都为负。'] },
    svg() {
      const O = [200, 170];
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="140" class="body"/><circle cx="${O[0]}" cy="${O[1]}" r="116" class="hole"/>` + box(O[0] + 128, O[1], 22, 22) + D.txt(O[0] + 156, O[1] - 14, 'M') + D.af(O[0] + 128, O[1] + 12, 50, 270, { c: 'k', g: 0, l: 'v_0', lp: [O[0] + 152, O[1] + 60] });
      [60, 150, 240].forEach(a => { const p = pol(...O, 128, a); s += D.af(...p, 40, a + 90, { c: 'u', g: 0, s: 1, l: "F′", lp: pol(...p, 52, a + 70) }) + D.af(...p, 30, a - 90, { c: 'g', g: 0, dash: 1, s: 1 }); });
      return s;
    },
    steps: [
      ['判断', '不对。动滑动摩擦力始终与滑动方向相反，元功 $δW=-F′ds$ 恒为负；滑动一周 $W=-∮F′ds≠0$。滑动摩擦力的功与路径有关，回到原位置也不为零。'],
      ['用动能定理求', '水平槽内重力、法向约束力不做功，只有摩擦力做功：$$W=0-#frac{1}{2}mv_0^2=-#frac{1}{2}mv_0^2$$']
    ]
  }],
  write: [['答：不对。摩擦力方向总与滑动方向相反，各段元功都为负，功与路径有关。由动能定理，滑动一周摩擦力的功 $W=0-#frac{1}{2}mv_0^2=-#frac{1}{2}mv_0^2$。']],
  ans: '不对，摩擦力的功 $W=-#frac{1}{2}mv_0^2$。', pit: ['只有有势力的功只与始末位置有关；摩擦力不是有势力。']
});

/* ---------- 第 7 题 刚体的动能 ---------- */
const H7 = {
  a: ['均质杆绕端点 O 转动：$J_O=#frac{1}{3}ml^2$。', '$T=#frac{1}{2}·#frac{1}{3}ml^2ω^2=#frac{1}{6}ml^2ω^2$', 't34-8'],
  b: ['均质圆盘绕中心 O 转动：$J_O=#frac{1}{2}mR^2$。', '$T=#frac{1}{2}·#frac{1}{2}mR^2ω^2=#frac{1}{4}mR^2ω^2$', 't34-8'],
  c: ['圆盘绕边缘上的 O 点转动，平行移轴：$J_O=#frac{1}{2}mR^2+mR^2=#frac{3}{2}mR^2$。', '$T=#frac{1}{2}·#frac{3}{2}mR^2ω^2=#frac{3}{4}mR^2ω^2$', 't34-8'],
  d: ['圆盘纯滚动，平面运动，$v_C=Rω$：$T=#frac{1}{2}mv_C^2+#frac{1}{2}J_Cω^2$。', '$T=#frac{1}{2}mR^2ω^2+#frac{1}{4}mR^2ω^2=#frac{3}{4}mR^2ω^2=#frac{3}{4}mv_C^2$', 't34-9']
};
function h7svg(k, p) {
  let s = '';
  if (k === 'a') { const O = [200, 50], E = pol(...O, 240, 270 + p); s += D.fixed(...O, 180) + D.rod([O, E]) + D.pin(...O) + D.txt(O[0] + 20, O[1] - 8, 'O') + D.note(...pol(...pol(...O, 120, 270 + p), 20, p), 'l') + D.couple(...O, 36, false, 'ω', { c: 'k', a1: 210, a2: 330, lp: [O[0] + 50, O[1] + 34] }); }
  if (k === 'b') { const O = [200, 160]; s += disk(...O, 100) + marks(...O, 100, p, 2) + D.fixed(...O) + D.txt(O[0] + 18, O[1] - 8, 'O') + D.couple(...O, 118, false, 'ω', { c: 'k', a1: 60, a2: 120, lp: [O[0], O[1] - 128] }) + D.note(...pol(...O, 70, 140), 'R'); }
  if (k === 'c') { const O = [200, 50], C = pol(...O, 100, 270 + p); s += disk(...C, 100) + marks(...C, 100, p, 2) + D.pin(...C, { r: 3 }) + D.fixed(...O, 180) + D.pin(...O) + D.txt(O[0] + 20, O[1] - 8, 'O') + D.couple(...O, 30, false, 'ω', { c: 'k', a1: 200, a2: 340, lp: [O[0] + 46, O[1] + 34] }); }
  if (k === 'd') { const R = 70, C = [110 + R * p * RAD, 190]; s += ground(30, 420, C[1] + R) + disk(...C, R) + marks(...C, R, -p, 2) + D.pin(...C, { r: 4 }) + D.txt(C[0] - 14, C[1] + 22, 'C') + D.af(...C, 60, 0, { c: 'g', g: 6, l: 'v_C' }) + D.couple(...C, R + 16, true, 'ω', { c: 'k', a1: 120, a2: 60, lp: [C[0], C[1] - R - 26] }); }
  return s;
}
reg({
  id: 'h34-7', nav: '7', short: '杆和圆盘的动能',
  tag: 'P193 · 第 7 题 · 图 3-4-22', title: '均质杆和均质圆盘绕定轴转动或纯滚动，计算动能',
  orig: '均质杆和均质圆盘分别绕固定轴 O 转动或纯滚动，如图 3-4-22 所示。杆和盘的质量均为 m，角速度为 ω，杆长为 l，盘半径为 R，计算刚体的动能。',
  given: '质量 m，角速度 ω，杆长 l，盘半径 R', ask: '各刚体的动能',
  kp: ['t34-8', 't34-9'],
  sum: ['刚体的动能', 'a）$#frac{1}{6}ml^2ω^2$；b）$#frac{1}{4}mR^2ω^2$；c）$#frac{3}{4}mR^2ω^2$；d）$#frac{3}{4}mR^2ω^2$'],
  variants: Object.keys(H7).map(k => ({
    label: k, kst: { 0: [H7[k][2]] },
    params: { p: { label: '转角 φ', min: 0, max: k === 'd' ? 180 : 360, step: 1, val: 20, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'p', speed: 60, mode: 'loop' }, tools: [animTool()],
    svg: P => h7svg(k, P.p),
    steps: [['求动能', H7[k][0] + `$$${H7[k][1].slice(1, -1)}$$`]]
  })),
  write: Object.keys(H7).map(k => `${k}）${H7[k][1]}`),
  ans: 'a）$#frac{1}{6}ml^2ω^2$；b）$#frac{1}{4}mR^2ω^2$；c）$#frac{3}{4}mR^2ω^2$；d）$#frac{3}{4}mR^2ω^2=#frac{3}{4}mv_C^2$。',
  pit: ['转轴不过质心时，用平行移轴定理求对转轴的转动惯量。', '纯滚动的圆盘也可按瞬心算：$T=#frac{1}{2}J_Pω^2$，$J_P=#frac{3}{2}mR^2$。']
});

/* ---------- 第 8 题 圆盘和两物块 ---------- */
reg({
  id: 'h34-8', nav: '8', short: '变力偶与重力的功',
  tag: 'P193 · 第 8 题 · 图 3-4-23', title: '圆盘上作用力偶 M = 4φ，求转过一周时力偶与两物块重力做功之和',
  orig: '圆盘的半径 r = 0.5 m，可绕水平轴 O 转动，如图 3-4-23 所示。在绕过圆盘的绳上吊有两物块 A、B，质量分别为 $m_A$ = 3 kg，$m_B$ = 2 kg。绳与盘之间无相对滑动。在圆盘上作用一力偶，力偶矩按 M = 4φ 的规律变化（M 以 N·m 计，φ 以 rad 计）。求由 φ = 0 到 φ = 2π 时，力偶 M 与物块 A、B 的重力所做功之总和。',
  given: 'r = 0.5 m，$m_A$ = 3 kg（左），$m_B$ = 2 kg（右），M = 4φ（逆时针）', ask: 'φ 由 0 到 2π 时 M 与 A、B 重力做功之和',
  kp: ['t34-4', 't34-2'],
  sum: ['力偶与重力做功之和', 'W = 109.7 J'],
  variants: [{
    phn: ['读题', '力偶的功', '重力的功', '求和'], ph: [0, 1, 2, 3],
    kst: { 1: ['t34-4'], 2: ['t34-2'] },
    qz: { 2: ['圆盘逆时针转一周，物块 A 上升还是下降？', ['下降', '上升'], 0, '逆时针转动时圆盘左侧向下运动，A 挂在左侧。'] },
    params: { p: { label: '转角 φ', min: 0, max: 360, step: 1, val: 90, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'p', speed: 60, mode: 'loop' }, tools: [animTool()], set: { 3: { p: 360 } },
    readout: P => { const ph = P.p * RAD, WM = 2 * ph * ph, WG = 4.9 * ph; return `φ = ${n2(ph)} rad：$W_M=2φ^2$ = ${n2(WM)} J，$W_G=(m_A-m_B)grφ$ = ${n2(WG)} J，合计 <b>${n1(WM + WG)} J</b>`; },
    svg(P) {
      const O = [200, 130], r = 70, ph = P.p * RAD, d = 25 * ph, yA = 230 + d, yB = 380 - d;
      let s = disk(...O, r) + D.ln(...O, ...pol(...O, r, P.p)) + D.ln(...O, O[0] + r + 20, O[1], 'dsh') + D.fixed(...O) + D.txt(O[0] - 20, O[1] - 10, 'O');
      if (P.p > 6) s += D.arc(...O, 40, 0, Math.min(P.p, 358), 'φ', { lo: 12, am: Math.min(P.p, 358) / 2 });
      s += D.couple(...O, r + 16, false, 'M', { c: 'k', a1: 150, a2: 220, lp: pol(...O, r + 36, 185) });
      s += D.ln(O[0] - r, O[1], O[0] - r, yA, 'rope') + D.ln(O[0] + r, O[1], O[0] + r, yB, 'rope') + box(O[0] - r, yA + 22, 40, 44) + box(O[0] + r, yB + 22, 40, 44) + D.txt(O[0] - r - 34, yA + 28, 'A') + D.txt(O[0] + r + 34, yB + 28, 'B');
      s += D.g(D.af(O[0] - r, yA + 44, 36, 270, { c: 'k', g: 0, l: 'm_{A}g', lp: [O[0] - r - 34, yA + 80] }) + D.af(O[0] + r, yB + 44, 36, 270, { c: 'k', g: 0, l: 'm_{B}g', lp: [O[0] + r + 34, yB + 80] }), { s: 2 });
      return s;
    },
    steps: [
      ['读题', '圆盘绕 O 转动，r = 0.5 m。左侧挂 A（3 kg），右侧挂 B（2 kg），绳与盘无相对滑动。力偶矩 M = 4φ 随转角变化，逆时针。'],
      ['力偶的功', 'M 是变量，用积分：$$W_M=∫_0^{2π}Mdφ=∫_0^{2π}4φdφ=2(2π)^2=8π^2=78.96 #t{J}$$'],
      ['重力的功', '逆时针转一周，A 下降、B 上升，高度都是 $2πr=π #t{m}$：$$W_G=m_Ag·2πr-m_Bg·2πr=1*9.8*π=30.79 #t{J}$$'],
      ['求和', '$$W=W_M+W_G=78.96+30.79=109.7 #t{J}$$']
    ]
  }],
  write: [['解：力偶 M = 4φ 的功：'], '$W_M=∫_0^{2π}4φdφ=8π^2=78.96 #t{J}$', ['A 下降、B 上升，高度均为 2πr：'], '$W_G=(m_A-m_B)g·2πr=(3-2)*9.8*2π*0.5=30.79 #t{J}$', '$W=W_M+W_G=109.7 #t{J}$'],
  rd: ['', '变力偶的功要积分，不能用 M 的终值乘 2π。', '', '绳不打滑，物块移动的距离等于圆盘边缘转过的弧长。', ''],
  ans: 'W = 109.7 J。', pit: ['M 随 φ 变化，$W≠M·2π$。']
});

/* ---------- 第 9 题 坦克 ---------- */
reg({
  id: 'h34-9', nav: '9', short: '坦克履带的动能',
  tag: 'P193 · 第 9 题 · 图 3-4-24', title: '坦克以速度 v 前进，计算履带和两个车轮组成的质点系的动能',
  orig: '坦克的履带质量为 m，两个车轮的质量均为 $m_1$，如图 3-4-24 所示。车轮可视为均质圆盘，半径为 R，两车轮轴间的距离为 πR。设坦克前进速度为 v，计算此质点系的动能。',
  given: '履带质量 m；两轮各 $m_1$，均质圆盘，半径 R；轴距 πR；前进速度 v', ask: '质点系的动能 T',
  kp: ['t34-7', 't34-9'],
  sum: ['坦克质点系的动能', '$T=#frac{1}{2}(3m_1+2m)v^2$'],
  variants: [{
    phn: ['读题', '车轮', '上下段履带', '半圆段履带', '求和'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-9'], 2: ['t34-7'] },
    qz: { 2: ['上段履带的速度是多少？', ['2v', 'v', '0'], 0, '上段履带与轮的最高点速度相同，纯滚动轮最高点速度为 2v。'] },
    params: { x: { label: '前进距离', min: 0, max: 120, step: 1, val: 0, fmt: v => Math.round(v) + '' } },
    anim: { k: 'x', speed: 40, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const R = 60, rt = 68, a = 150 + P.x, b = a + Math.PI * R, y = 160, gy = y + rt, Lt = Math.PI * R, Lc = Math.PI * rt, Ltot = 2 * Lt + 2 * Lc;
      const pt = s => { s = ((s % Ltot) + Ltot) % Ltot; if (s < Lt) return [a + s, y - rt]; s -= Lt; if (s < Lc) return pol(b, y, rt, 90 - s / rt / RAD); s -= Lc; if (s < Lt) return [b - s, y + rt]; s -= Lt; return pol(a, y, rt, 270 - s / rt / RAD); };
      let s = ground(80, 620, gy + 4) + `<path d="M${f(a)},${y - rt} L${f(b)},${y - rt} A${rt},${rt} 0 0 1 ${f(b)},${y + rt} L${f(a)},${y + rt} A${rt},${rt} 0 0 1 ${f(a)},${y - rt} Z" class="ln" style="stroke-width:3"/>`;
      for (let i = 0; i < 24; i++) { const p = pt(i * Ltot / 24 + P.x); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" class="pinc"/>`; }
      [a, b].forEach(x => { s += disk(x, y, R) + marks(x, y, R, -P.x / R / RAD, 2) + D.pin(x, y, { r: 4 }); });
      s += D.note(...pol(a, y, 34, 140), 'R') + D.dim(a, y + 96, b, y + 96, 'πR', { off: 12 });
      s += D.af(b, y, 34, 0, { c: 'g', g: 6, s: 1, l: 'v' }) + D.af((a + b) / 2, y - rt - 10, 68, 0, { c: 'r', g: 0, s: 2, l: '2v', lp: [(a + b) / 2 + 90, y - rt - 6] }) + D.note((a + b) / 2, y + rt - 10, 'v = 0', { s: 2, c: 'r' });
      return s;
    },
    steps: [
      ['读题', '两车轮为均质圆盘（$m_1$、R），纯滚动，轮心速度 v。履带质量 m，总长 $2πR+2πR=4πR$，单位长度质量 $#frac{m}{4πR}$。'],
      ['车轮', '每个车轮平面运动，$ω=#frac{v}{R}$：$$T_轮=2(#frac{1}{2}m_1v^2+#frac{1}{2}·#frac{1}{2}m_1R^2ω^2)=#frac{3}{2}m_1v^2$$'],
      ['上、下段履带', '各长 πR，质量各 $#frac{m}{4}$。下段与地面接触，速度为零；上段速度 2v：$$T_上=#frac{1}{2}·#frac{m}{4}(2v)^2=#frac{1}{2}mv^2，T_下=0$$'],
      ['两段半圆履带', '两段半圆合起来是质量 $#frac{m}{2}$ 的圆环，随轮做纯滚动：$$T_环=#frac{1}{2}·#frac{m}{2}v^2+#frac{1}{2}·#frac{m}{2}R^2ω^2=#frac{1}{2}mv^2$$'],
      ['求和', '$$T=#frac{3}{2}m_1v^2+#frac{1}{2}mv^2+#frac{1}{2}mv^2=#frac{1}{2}(3m_1+2m)v^2$$']
    ]
  }],
  write: [['解：车轮纯滚动，$ω=#frac{v}{R}$。'], '$T_轮=2*(#frac{1}{2}m_1v^2+#frac{1}{4}m_1R^2ω^2)=#frac{3}{2}m_1v^2$', ['履带：下段速度 0，上段速度 2v，两半圆合为纯滚动圆环，各占 m/4、m/4、m/2。'], '$T_带=0+#frac{1}{2}·#frac{m}{4}(2v)^2+(#frac{1}{2}·#frac{m}{2}v^2+#frac{1}{2}·#frac{m}{2}R^2ω^2)=mv^2$', '$T=#frac{1}{2}(3m_1+2m)v^2$'],
  rd: ['', '每轮动能 3m₁v²/4，两轮合计。', '履带总长 4πR，直段各 πR。', '', ''],
  ans: '$T=#frac{1}{2}(3m_1+2m)v^2$。', pit: ['下段履带与地面无相对滑动，速度为零，不是 v。']
});

/* ---------- 第 10 题 弹射器 ---------- */
reg({
  id: 'h34-10', nav: '10', short: '弹射器出口速度',
  tag: 'P193 · 第 10 题 · 图 3-4-25', title: '弹簧压缩到 100 mm 后释放，求小球离开筒口的速度',
  orig: '自动弹射器如图 3-4-25 放置。弹簧在未受力时的长度为 200 mm，恰好等于筒长。欲使弹簧改变 10 mm，需力 2 N。如弹簧被压缩到 100 mm，然后让质量为 30 g 的小球自弹射器中射出，求小球离开弹射器筒口时的速度。',
  given: '弹簧原长 = 筒长 = 200 mm；改变 10 mm 需 2 N；压缩到 100 mm；m = 30 g；筒与水平线成 30°', ask: '小球离开筒口的速度 v',
  kp: ['t34-3', 't34-2', 't34-10'],
  sum: ['小球出口速度', 'v = 8.1 m/s'],
  variants: [{
    phn: ['读题', '求 k', '分析做功', '列动能定理'], ph: [0, 1, 2, 3],
    kst: { 1: ['t34-3'], 2: ['t34-2'], 3: ['t34-10'] },
    qz: { 2: ['小球沿筒上升，重力做正功还是负功？', ['负功', '正功'], 0, '小球高度升高，重力做负功。'] },
    params: { c: { label: '弹簧长度', min: 100, max: 200, step: 1, val: 100, fmt: v => Math.round(v) + ' mm' } },
    anim: { k: 'c', speed: 60, mode: 'loop' }, tools: [animTool()],
    readout: P => { const d = (200 - P.c) / 1000, Wk = 100 * (0.01 - d * d), WG = -0.03 * G * (P.c - 100) / 1000 * 0.5, T = Wk + WG; return `δ = ${n3(d)} m：$W_k$ = ${n3(Wk)} J，$W_G$ = ${n3(WG)} J，v = <b>${n2(Math.sqrt(Math.max(0, 2 * T / 0.03)))} m/s</b>`; },
    svg(P) {
      const B0 = [100, 300], th = 30, L = 300, k = 1.5, w = 15, P0 = pol(...B0, w, th + 90), P1 = pol(...P0, L, th), Q0 = pol(...B0, w, th - 90), Q1 = pol(...Q0, L, th);
      let s = ground(60, 460, Q0[1]) + D.ln(...P0, ...P1, 'frm') + D.ln(...Q0, ...Q1, 'frm') + D.ln(...P0, ...Q0, 'frm');
      const E = pol(...B0, P.c * k, th), Bc = pol(...B0, P.c * k + 12, th);
      s += spring(...B0, ...E, 10, 8) + D.ln(...pol(...E, 9, th + 90), ...pol(...E, 9, th - 90)) + disk(...Bc, 11);
      s += D.dim(...pol(...P0, 26, th + 90), ...pol(...P1, 26, th + 90), '200', { off: -12 }) + D.ln(...Q0, Q0[0] + 90, Q0[1], 'dsh') + D.arc(...Q0, 50, 0, th, '30°', { lo: 16 });
      return s;
    },
    steps: [
      ['读题', '弹簧原长 200 mm，等于筒长；压缩到 100 mm 后释放。小球 m = 30 g，弹簧恢复原长时小球到达筒口，沿筒走过 s = 0.1 m，筒与水平线成 30°。'],
      ['求刚度系数', '$$k=#frac{2}{0.01}=200 #t{N/m}$$初变形 $δ_1=0.1 #t{m}$，到筒口时 $δ_2=0$。'],
      ['分析做功', '$$W_弹=#frac{k}{2}(δ_1^2-δ_2^2)=#frac{200}{2}*0.1^2=1 #t{J}$$$$W_G=-mgssin30°=-0.03*9.8*0.1*0.5=-0.0147 #t{J}$$筒壁光滑，约束力不做功。'],
      ['列动能定理', '$#frac{1}{2}mv^2-0=W_弹+W_G$：$$v=#sqrt{#frac{2*(1-0.0147)}{0.03}}=8.1 #t{m/s}$$']
    ]
  }],
  write: [['解：$k=#frac{2}{0.01}=200 #t{N/m}$，$δ_1=0.1 #t{m}$，$δ_2=0$，s = 0.1 m。'], '$W_弹=#frac{k}{2}(δ_1^2-δ_2^2)=1 #t{J}，W_G=-mgssin30°=-0.0147 #t{J}$', '$#frac{1}{2}mv^2-0=W_弹+W_G$', '$v=#sqrt{#frac{2*0.9853}{0.03}}=8.1 #t{m/s}$'],
  rd: ['刚度系数 = 力 / 变形量，单位换成 N/m。', '小球沿斜筒上升 0.1 m，升高 0.05 m。', '', ''],
  ans: 'v = 8.1 m/s。', pit: ['质量 30 g = 0.03 kg。', '筒是斜放的，重力做负功不能漏。']
});

/* ---------- 第 11 题 冲床飞轮 ---------- */
reg({
  id: 'h34-11', nav: '11', short: '冲床飞轮转速',
  tag: 'P194 · 第 11 题 · 图 3-4-26', title: '冲压所需能量全部由飞轮供给，求冲压结束后飞轮的转速',
  orig: '如图 3-4-26 所示冲床冲压工件时冲头受的平均工作阻力 F = 52 kN，工作行程 s = 10 mm。飞轮的转动惯量 J = 40 kg·m²，转速 n = 415 r/min。假定冲压工件所需的全部能量都由飞轮供给，计算冲压结束后飞轮的转速。',
  given: 'F = 52 kN，s = 10 mm，J = 40 kg·m²，$n_1$ = 415 r/min', ask: '冲压结束后飞轮转速 $n_2$',
  kp: ['t34-1', 't34-8', 't34-10'],
  sum: ['冲压后飞轮转速', '$n_2$ = 412 r/min'],
  variants: [{
    phn: ['读题', '计算动能', '分析做功', '列动能定理'], ph: [0, 1, 2, 3],
    kst: { 1: ['t34-8'], 2: ['t34-1'], 3: ['t34-10'] },
    params: { a: { label: '曲柄转角', min: 0, max: 360, step: 1, val: 60, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'a', speed: 120, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const O = [200, 110], R = 90, pin = pol(...O, 24, -P.a), ys = pin[1] + Math.sqrt(150 ** 2 - (pin[0] - O[0]) ** 2);
      let s = sp(0, 440, 200) + disk(...O, R) + `<circle cx="${O[0]}" cy="${O[1]}" r="76" class="hole"/>`;
      for (let i = 0; i < 3; i++) s += D.ln(...pol(...O, 14, -P.a + i * 120 + 60), ...pol(...O, 76, -P.a + i * 120 + 60));
      s += disk(...O, 30) + D.pin(...O, { r: 5 }) + D.note(O[0] + R + 10, O[1] - 60, '飞轮', { a: 'start' });
      s += D.hatch(170, 240, 170, 350, 1) + D.hatch(230, 240, 230, 350, -1) + D.rod([pin, [O[0], ys]]) + D.pin(...pin, { r: 4 }) + box(O[0], ys + 22, 56, 44) + D.pin(O[0], ys, { r: 4 });
      s += D.ai(O[0], ys + 44, 50, 90, { c: 'k', g: 0, l: 'F', lp: [O[0] + 18, ys + 100] }) + D.couple(...O, R + 14, true, 'n', { c: 'k', a1: 120, a2: 60, lp: [O[0], O[1] - R - 24] });
      return s;
    },
    steps: [
      ['读题', '冲头行程 s = 10 mm 内受平均阻力 F = 52 kN，所需能量全部由飞轮供给。飞轮 J = 40 kg·m²，初转速 415 r/min。取飞轮和冲头组成的系统。'],
      ['计算初动能', '$$ω_1=#frac{2πn_1}{60}=#frac{2π*415}{60}=43.46 #t{rad/s}$$$$T_1=#frac{1}{2}Jω_1^2=#frac{1}{2}*40*43.46^2=37773 #t{J}$$'],
      ['分析做功', '阻力与冲头位移方向相反：$$W=-Fs=-52000*0.01=-520 #t{J}$$'],
      ['列动能定理', '$T_2=T_1+W=37253 #t{J}$：$$ω_2=#sqrt{#frac{2T_2}{J}}=43.16 #t{rad/s}，n_2=#frac{60ω_2}{2π}=412 #t{r/min}$$']
    ]
  }],
  write: [['解：取飞轮为研究对象，冲压中只有阻力做功。'], '$ω_1=#frac{2π*415}{60}=43.46 #t{rad/s}，T_1=#frac{1}{2}Jω_1^2=37773 #t{J}$', '$W=-Fs=-52*10^3*0.01=-520 #t{J}$', '$#frac{1}{2}Jω_2^2-T_1=W，ω_2=#sqrt{#frac{2*(37773-520)}{40}}=43.16 #t{rad/s}$', '$n_2=#frac{60ω_2}{2π}=412 #t{r/min}$'],
  rd: ['', 'r/min 换成 rad/s：乘 2π/60。', '行程 10 mm = 0.01 m。', '', ''],
  ans: '$n_2$ ≈ 412 r/min。', pit: ['转速 n 与角速度 ω 的换算：$ω=#frac{2πn}{60}$。']
});

/* ---------- 第 12 题 滑轮组 ---------- */
reg({
  id: 'h34-12', nav: '12', short: '滑轮组重物速度',
  tag: 'P194 · 第 12 题 · 图 3-4-27', title: '定滑轮和动滑轮组成的滑轮组，求重物 Ⅱ 由静止下降 h 时的速度',
  orig: '在图 3-4-27 所示滑轮组中悬挂两个重物，其中重物 Ⅰ 的质量为 $m_1$，重物 Ⅱ 的质量为 $m_2$。定滑轮 $O_1$ 的半径为 $r_1$，质量为 $m_3$；动滑轮 $O_2$ 的半径为 $r_2$，质量为 $m_4$。两轮都视为均质圆盘。如绳重和摩擦略去不计，并设 $m_2>2m_1-m_4$，求重物 Ⅱ 由静止下降距离 h 时的速度。',
  given: '重物 Ⅰ $m_1$，重物 Ⅱ $m_2$；定滑轮 $O_1$：$r_1$、$m_3$；动滑轮 $O_2$：$r_2$、$m_4$；均质圆盘；$m_2>2m_1-m_4$', ask: '重物 Ⅱ 下降 h 时的速度 $v_2$',
  kp: ['t34-9', 't34-8', 't34-2', 't34-10'],
  sum: ['重物 Ⅱ 下降 h 时的速度', '$v_2=#sqrt{#frac{4gh(m_2-2m_1+m_4)}{8m_1+2m_2+4m_3+3m_4}}$'],
  variants: [{
    phn: ['读题', '运动关系', '计算动能', '分析做功', '列动能定理'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-9'], 2: ['t34-8'], 3: ['t34-2'], 4: ['t34-10'] },
    qz: { 1: ['重物 Ⅰ 的速度是多少？', ['$2v_2$', '$v_2$', '$#frac{v_2}{2}$'], 0, '动滑轮左侧绳固定，切点是瞬心，右侧切点到瞬心的距离为 $2r_2$。'] },
    params: { d: { label: 'Ⅱ 下降', min: 0, max: 50, step: 0.5, val: 10, fmt: v => Math.round(v * 2) + '%' } },
    anim: { k: 'd', speed: 25, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const O1 = [300, 110], r1 = 40, r2 = 40, O2 = [180, 240 + P.d], yI = 240 - 2 * P.d;
      let s = sp(40, 460, 200) + ceil(100, 380, 30) + `<polygon points="276,30 324,30 300,${O1[1]}" class="body"/>` + D.ln(O2[0] - r2, 30, O2[0] - r2, O2[1], 'rope') + D.ln(O2[0] + r2, O2[1], O1[0] - r1, O1[1], 'rope') + D.ln(O1[0] + r1, O1[1], O1[0] + r1, yI, 'rope');
      s += disk(...O1, r1) + marks(...O1, r1, -2 * P.d / r1 / RAD, 1) + D.pin(...O1) + disk(...O2, r2) + marks(...O2, r2, P.d / r2 / RAD, 1) + D.pin(...O2) + D.rod([O2, [O2[0], O2[1] + 60]]) + box(O2[0], O2[1] + 78, 54, 36) + box(O1[0] + r1, yI + 18, 50, 36);
      s += D.txt(O1[0] + 2, O1[1] + 26, 'O_1') + D.txt(O2[0] + 22, O2[1] + 26, 'O_2') + D.note(O1[0] + r1 + 36, yI + 24, 'Ⅰ') + D.note(O2[0] + 40, O2[1] + 84, 'Ⅱ');
      s += D.af(O2[0] - 46, O2[1] + 78, 26, 270, { c: 'r', g: 0, s: 1, l: 'v_2', lp: [O2[0] - 66, O2[1] + 100] }) + D.af(O1[0] + r1 - 40, yI + 18, 52, 90, { c: 'r', g: 0, s: 1, l: 'v_1', lp: [O1[0] + r1 - 60, yI - 22] });
      return s;
    },
    steps: [
      ['读题', '绳一端固定在天花板，绕过动滑轮 $O_2$、定滑轮 $O_1$ 后挂重物 Ⅰ；重物 Ⅱ 挂在 $O_2$ 上。$m_2+m_4>2m_1$，Ⅱ 下降、Ⅰ 上升。取整个系统。'],
      ['运动关系', 'Ⅱ 与 $O_2$ 中心速度 $v_2$。$O_2$ 左侧绳不动，切点为瞬心：$ω_2=#frac{v_2}{r_2}$，右侧绳速度 $2v_2$。所以 Ⅰ 上升速度 $v_1=2v_2$，$ω_1=#frac{2v_2}{r_1}$。'],
      ['计算动能', '$$T=#frac{1}{2}m_1(2v_2)^2+#frac{1}{2}m_2v_2^2+#frac{1}{4}m_3r_1^2ω_1^2+#frac{1}{2}m_4v_2^2+#frac{1}{4}m_4r_2^2ω_2^2$$$$=#frac{v_2^2}{4}(8m_1+2m_2+4m_3+3m_4)$$'],
      ['分析做功', 'Ⅱ 和 $O_2$ 下降 h，Ⅰ 上升 2h：$$ΣW=(m_2+m_4)gh-2m_1gh$$'],
      ['列动能定理', '$T-0=ΣW$：$$v_2=#sqrt{#frac{4gh(m_2-2m_1+m_4)}{8m_1+2m_2+4m_3+3m_4}}$$']
    ]
  }],
  write: [['解：$v_1=2v_2$，$ω_1=#frac{2v_2}{r_1}$，$ω_2=#frac{v_2}{r_2}$。'], '$T=#frac{1}{2}m_1(2v_2)^2+#frac{1}{2}m_2v_2^2+#frac{1}{2}·#frac{1}{2}m_3r_1^2ω_1^2+#frac{1}{2}m_4v_2^2+#frac{1}{2}·#frac{1}{2}m_4r_2^2ω_2^2$', '$T=#frac{v_2^2}{4}(8m_1+2m_2+4m_3+3m_4)$', '$ΣW=(m_2+m_4)gh-2m_1gh$', '$v_2=#sqrt{#frac{4gh(m_2-2m_1+m_4)}{8m_1+2m_2+4m_3+3m_4}}$'],
  rd: ['动滑轮以左侧切点为瞬心。', '动滑轮是平面运动，平移和转动两部分都要算。', '', '动滑轮自重 m₄g 也做正功。', ''],
  ans: '$v_2=#sqrt{#frac{4gh(m_2-2m_1+m_4)}{8m_1+2m_2+4m_3+3m_4}}$。', pit: ['重物 Ⅰ 的速度和位移都是 Ⅱ 的 2 倍。', '动滑轮的重力也做功。']
});

/* ---------- 第 13 题 带式运输机 ---------- */
reg({
  id: 'h34-13', nav: '13', short: '带式运输机',
  tag: 'P194 · 第 13 题 · 图 3-4-28', title: '轮 B 受恒力偶 M 带动运输带，求物体 A 移动 s 时的速度和加速度',
  orig: '如图 3-4-28 所示带式运输机的轮 B 受矩为 M 的恒力偶作用，使带式运输机由静止开始运动。若物体 A 的质量为 $m_1$，轮 B 和轮 C 的半径均为 r，质量均为 m，并视为均质圆柱。运输机传动带与水平线成交角 θ，它的质量忽略不计，传动带与轮之间没有相对滑动。求物体 A 移动距离 s 时的速度和加速度。',
  given: 'M（恒力偶）；A：$m_1$；轮 B、C：r、m，均质圆柱；带与水平线成 θ，质量不计，不打滑', ask: 'A 移动 s 时的 v、a',
  kp: ['t34-4', 't34-5', 't34-8', 't34-10', 't34-11'],
  sum: ['物体 A 的速度和加速度', '$v=#sqrt{#frac{2(M-m_1grsinθ)s}{r(m_1+m)}}$，$a=#frac{M-m_1grsinθ}{r(m_1+m)}$'],
  variants: [{
    phn: PHK, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-4', 't34-5'], 2: ['t34-8'], 3: ['t34-10'], 4: ['t34-11'] },
    params: { s: { label: 'A 移动距离', min: 0, max: 1, step: 0.01, val: 0.2, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 's', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const th = 25, r = 40, B = [100, 300], C = pol(...B, 320, th), sp = 130 * P.s;
      const t1 = pol(...B, r, th + 90), t2 = pol(...C, r, th + 90), b1 = pol(...B, r, th - 90), b2 = pol(...C, r, th - 90);
      let s = `<path d="M${f(t1[0])},${f(t1[1])} L${f(t2[0])},${f(t2[1])} A${r},${r} 0 0 1 ${f(b2[0])},${f(b2[1])} L${f(b1[0])},${f(b1[1])} A${r},${r} 0 0 1 ${f(t1[0])},${f(t1[1])} Z" class="ln" style="stroke-width:2.4"/>`;
      s += disk(...B, r - 3) + marks(...B, r - 3, -sp / r / RAD, 1) + D.fixed(...B) + disk(...C, r - 3) + marks(...C, r - 3, -sp / r / RAD, 1) + D.fixed(...C);
      const A = pol(...pol(...B, 70 + sp, th), r + 16, th + 90);
      s += rbox(...A, 44, 32, th) + D.txt(...pol(...A, 34, th + 90), 'A') + D.txt(B[0] + 22, B[1] + 34, 'B') + D.txt(C[0] + 52, C[1] - 16, 'C');
      s += D.ln(...b1, b1[0] + 110, b1[1], 'dsh') + D.arc(...b1, 70, 0, th, 'θ', { lo: 12 }) + D.couple(...B, r + 14, true, 'M', { c: 'k', a1: 160, a2: 110, lp: pol(...B, r + 34, 165) });
      s += D.af(...A, 40, 270, { c: 'k', g: 0, s: 1, l: 'm_{1}g', lp: [A[0] + 28, A[1] + 44] }) + D.af(...pol(...A, 22, th), 40, th, { c: 'r', g: 0, s: 3, l: 'v', lp: pol(...pol(...A, 22, th), 52, th + 14) });
      return s;
    },
    steps: [
      ['读题', '轮 B、C 为均质圆柱（r、m），传动带与水平线成 θ，质量不计、不打滑。轮 B 受恒力偶 M，物体 $m_1$ 随带上行，系统由静止开始。取整个系统。'],
      ['分析做功', '轴承约束力作用点不动；带与轮不打滑，带的拉力是内力，做功之和为零。A 移动 s，轮 B 转过 $φ=#frac{s}{r}$：$$ΣW=Mφ-m_1gsinθ·s=(#frac{M}{r}-m_1gsinθ)s$$'],
      ['计算动能', 'A 平移，速度 v；两轮定轴转动，$ω=#frac{v}{r}$，$J=#frac{1}{2}mr^2$：$$T=#frac{1}{2}m_1v^2+2*#frac{1}{2}·#frac{1}{2}mr^2ω^2=#frac{1}{2}(m_1+m)v^2$$'],
      ['列动能定理', '$T-0=ΣW$：$$v=#sqrt{#frac{2(M-m_1grsinθ)s}{r(m_1+m)}}$$'],
      ['求加速度', '$v^2$ 对 t 求导，$#frac{ds}{dt}=v$：$$a=#frac{M-m_1grsinθ}{r(m_1+m)}$$']
    ]
  }],
  write: [['解：取整个系统。$φ=#frac{s}{r}$，$ω=#frac{v}{r}$。'], '$ΣW=M#frac{s}{r}-m_1gsinθ·s$', '$T=#frac{1}{2}m_1v^2+2*#frac{1}{2}·#frac{1}{2}mr^2(#frac{v}{r})^2=#frac{1}{2}(m_1+m)v^2$', '$#frac{1}{2}(m_1+m)v^2=(#frac{M}{r}-m_1gsinθ)s$', '$v=#sqrt{#frac{2(M-m_1grsinθ)s}{r(m_1+m)}}，a=#frac{M-m_1grsinθ}{r(m_1+m)}$'],
  rd: ['', '只有 M 和 A 的重力做功。', '两个轮的动能都要算。', '', '对 t 求导：(m₁ + m)va = (M/r − m₁g sinθ)v。'],
  ans: '$v=#sqrt{#frac{2(M-m_1grsinθ)s}{r(m_1+m)}}$，$a=#frac{M-m_1grsinθ}{r(m_1+m)}$。', pit: ['从动轮 C 也在转动，它的动能不能漏。']
});

/* ---------- 第 14 题 弹簧上的两物块 ---------- */
reg({
  id: 'h34-14', nav: '14', short: '弹簧上放物块',
  tag: 'P194 · 第 14 题 · 图 3-4-29', title: '物块 B 放在弹簧上静止的物块 A 上后释放，求弹簧最大作用力和最大速度',
  orig: '质量为 2 kg 的物块 A 在弹簧上静止，如图 3-4-29 所示。弹簧的刚度系数 k 为 400 N/m。现将质量为 4 kg 的物块 B 放置在物块 A 上，刚接触就释放它。求：（1）弹簧对两物块的最大作用力；（2）两物块得到的最大速度。',
  given: '$m_A$ = 2 kg，$m_B$ = 4 kg，k = 400 N/m；B 刚接触 A 时由静止释放', ask: '（1）弹簧最大作用力 $F_{max}$；（2）最大速度 $v_{max}$',
  kp: ['t34-3', 't34-12', 't34-10'],
  sum: ['弹簧最大力和最大速度', '$F_{max}$ = 98 N，$v_{max}$ = 0.8 m/s'],
  variants: [{
    phn: ['读题', '初始压缩', '最大作用力', '最大速度'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t34-3'], 2: ['t34-12'], 4: ['t34-10'] },
    qz: { 3: ['两物块速度最大的位置在哪里？', ['合力为零处', '弹簧压缩最大处', '刚释放时'], 0, '合力为零前一直加速，之后减速。'] },
    params: { x: { label: '下降距离 x', min: 0, max: 0.196, step: 0.001, val: 0, fmt: v => n3(v) + ' m' } },
    anim: { k: 'x', speed: 0.12, mode: 'bounce' }, tools: [animTool()],
    set: { 0: { x: 0 }, 1: { x: 0 }, 2: { x: 0.196 }, 3: { x: 0.098 }, 4: { x: 0.098 } },
    readout: P => { const d = 0.049 + P.x, F = 400 * d, T = 6 * G * P.x - 200 * (d * d - 0.049 ** 2); return `δ = ${n3(d)} m：弹簧力 kδ = <b>${n1(F)} N</b>，v = <b>${n2(Math.sqrt(Math.max(0, T / 3)))} m/s</b>`; },
    svg(P) {
      const S = 600, gy = 440, yA = 250 + S * P.x, cx = 200;
      let s = sp(60, 440, 300) + ground(120, 280, gy) + spring(cx, yA, cx, gy, 9, 16) + box(cx, yA - 18, 90, 36) + box(cx, yA - 56, 90, 40) + D.txt(cx, yA - 12, 'A') + D.txt(cx, yA - 50, 'B') + D.note(cx + 30, gy - 30, 'k', { a: 'start' });
      [[250, '静止位置'], [250 + S * 0.098, '合力为零'], [250 + S * 0.196, '最低位置']].forEach(([y, t]) => { s += D.ln(250, y, 330, y, 'dsh') + D.note(336, y + 5, t, { a: 'start' }); });
      s += D.af(cx - 60, yA, 10 + 400 * (0.049 + P.x) * 0.5, 90, { c: 'u', g: 0, l: 'kδ', lp: [cx - 82, yA - 30] });
      return s;
    },
    steps: [
      ['读题', 'A 原来在弹簧上静止。B 放上刚接触时速度为零，释放后两物块一起下降，弹簧继续压缩。取 A、B 为研究对象，下降距离记为 x。'],
      ['初始压缩量', 'A 静止时弹簧力与重力平衡：$$δ_0=#frac{m_Ag}{k}=#frac{2*9.8}{400}=0.049 #t{m}$$'],
      ['（1）最大作用力', '速度为零时压缩最大。重力和弹性力做功之和为零：$$0=(m_A+m_B)gx-#frac{k}{2}[(δ_0+x)^2-δ_0^2]$$解得 x = 0.196 m，$δ_{max}$ = 0.245 m，$$F_{max}=kδ_{max}=400*0.245=98 #t{N}$$'],
      ['（2）最大速度的位置', '弹簧力小于重力时加速，大于重力时减速，合力为零时速度最大：$$kδ=(m_A+m_B)g ⇒ δ=#frac{6*9.8}{400}=0.147 #t{m}$$即下降 $x_1$ = 0.098 m。'],
      ['（2）最大速度', '由动能定理：$$#frac{1}{2}(m_A+m_B)v_{max}^2=(m_A+m_B)gx_1-#frac{k}{2}(0.147^2-0.049^2)$$$$#frac{1}{2}*6v_{max}^2=5.762-3.842 ⇒ v_{max}=0.8 #t{m/s}$$']
    ]
  }],
  write: [['解：$δ_0=#frac{m_Ag}{k}=0.049 #t{m}$。（1）最低位置速度为零，设又下降 x：'], '$0=(m_A+m_B)gx-#frac{k}{2}[(δ_0+x)^2-δ_0^2]$，x = 0.196 m', '$F_{max}=k(δ_0+x)=400*0.245=98 #t{N}$', ['（2）合力为零时速度最大：$δ_1=#frac{(m_A+m_B)g}{k}=0.147 #t{m}$，$x_1$ = 0.098 m。'], '$#frac{1}{2}(m_A+m_B)v_{max}^2=(m_A+m_B)gx_1-#frac{k}{2}(δ_1^2-δ_0^2)$', '$v_{max}=0.8 #t{m/s}$'],
  rd: ['弹簧初始已有压缩量 δ₀，不是从自然长度开始。', '整理得 58.8x = 200(0.098x + x²)。', '', '', '5.762 − 3.842 = 1.921 J = 3v²。', ''],
  ans: '（1）$F_{max}$ = 98 N；（2）$v_{max}$ = 0.8 m/s。', pit: ['弹性力的功用 $#frac{k}{2}(δ_1^2-δ_2^2)$，初变形是 δ₀ = 0.049 m，不是 0。', '最大速度在合力为零处，不在最低点。']
});

/* ---------- 第 15 题 绞车 ---------- */
reg({
  id: 'h34-15', nav: '15', short: '绞车提升重物',
  tag: 'P194 · 第 15 题 · 图 3-4-30', title: '绞车主动轴上作用恒力偶 M，求重物上升 h 时的速度和加速度',
  orig: '在绞车的主动轴 Ⅰ 上作用一恒力偶 M 以提升重物，如图 3-4-30 所示。已知重物的质量为 m；主动轴 Ⅰ 和从动轴 Ⅱ 连同安装在轴上的齿轮等附件的转动惯量分别为 $J_1$、$J_2$，传动比 $#frac{ω_1}{ω_2}=i_{12}$；鼓轮的半径为 R。轴承的摩擦和吊索的质量均可不计。绞车开始静止，求当重物上升的距离为 h 时的速度和加速度。',
  given: '恒力偶 M（轴 Ⅰ）；$J_1$、$J_2$；$i_{12}=#frac{ω_1}{ω_2}$；鼓轮半径 R；重物 m；由静止开始', ask: '重物上升 h 时的 v、a',
  kp: ['t34-4', 't34-6', 't34-8', 't34-10', 't34-11'],
  sum: ['重物上升 h 时的速度和加速度', '$v=#sqrt{#frac{2(Mi_{12}-mgR)Rh}{J_1i_{12}^2+J_2+mR^2}}$，$a=#frac{(Mi_{12}-mgR)R}{J_1i_{12}^2+J_2+mR^2}$'],
  variants: [{
    phn: ['读题', '运动关系', '分析做功', '计算动能', '列动能定理', '求加速度'], ph: [0, 1, 2, 3, 4, 5],
    kst: { 2: ['t34-4'], 3: ['t34-8'], 4: ['t34-10'], 5: ['t34-11'] },
    qz: { 1: ['$ω_1$ 与 $ω_2$ 的关系是什么？', ['$ω_1=i_{12}ω_2$', '$ω_2=i_{12}ω_1$'], 0, '传动比 $i_{12}=#frac{ω_1}{ω_2}$。'] },
    params: { h: { label: '重物上升', min: 0, max: 1, step: 0.01, val: 0.2, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 'h', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const O1 = [120, 120], O2 = [240, 120], r1 = 40, r2 = 80, R = 50, d = 90 * P.h, a2 = d / R / RAD, yb = 330 - d;
      let s = disk(...O2, r2) + marks(...O2, r2, a2, 2) + disk(...O2, R) + D.pin(...O2, { r: 5 }) + disk(...O1, r1) + marks(...O1, r1, -2 * a2, 2) + D.pin(...O1, { r: 5 });
      s += D.ln(O2[0] + R, O2[1], O2[0] + R, yb - 18, 'rope') + box(O2[0] + R, yb, 40, 36) + D.txt(O2[0] + R + 32, yb + 6, 'm');
      s += D.note(O1[0] - r1 - 10, O1[1] + 5, 'Ⅰ', { a: 'end' }) + D.note(O2[0] + r2 + 10, O2[1] - 40, 'Ⅱ', { a: 'start' }) + D.note(O2[0] + 14, O2[1] - 18, 'R') + D.couple(...O1, r1 + 14, true, 'M', { c: 'k', a1: 150, a2: 30, lp: [O1[0], O1[1] - r1 - 26] });
      s += D.af(O2[0] + R + 34, yb, 36, 90, { c: 'r', g: 0, s: 1, l: 'v', lp: [O2[0] + R + 50, yb - 30] });
      return s;
    },
    steps: [
      ['读题', '主动轴 Ⅰ 受恒力偶 M，经齿轮带动从动轴 Ⅱ，轴 Ⅱ 上半径 R 的鼓轮提升重物 m。两轴连同附件的转动惯量为 $J_1$、$J_2$，系统由静止开始。'],
      ['运动关系', '$$ω_1=i_{12}ω_2，v=Rω_2$$重物上升 h 时，$φ_2=#frac{h}{R}$，$φ_1=#frac{i_{12}h}{R}$。'],
      ['分析做功', '轴承约束力不做功，齿轮啮合力是内力，做功之和为零：$$ΣW=Mφ_1-mgh=#frac{(Mi_{12}-mgR)h}{R}$$'],
      ['计算动能', '$$T=#frac{1}{2}J_1ω_1^2+#frac{1}{2}J_2ω_2^2+#frac{1}{2}mv^2=#frac{v^2}{2R^2}(J_1i_{12}^2+J_2+mR^2)$$'],
      ['列动能定理', '$T-0=ΣW$：$$v=#sqrt{#frac{2(Mi_{12}-mgR)Rh}{J_1i_{12}^2+J_2+mR^2}}$$'],
      ['求加速度', '$v^2$ 对 t 求导，$#frac{dh}{dt}=v$：$$a=#frac{(Mi_{12}-mgR)R}{J_1i_{12}^2+J_2+mR^2}$$']
    ]
  }],
  write: [['解：$ω_1=i_{12}ω_2$，$v=Rω_2$，$φ_1=#frac{i_{12}h}{R}$。'], '$ΣW=M#frac{i_{12}h}{R}-mgh$', '$T=#frac{1}{2}J_1ω_1^2+#frac{1}{2}J_2ω_2^2+#frac{1}{2}mv^2=#frac{v^2}{2R^2}(J_1i_{12}^2+J_2+mR^2)$', '$v=#sqrt{#frac{2(Mi_{12}-mgR)Rh}{J_1i_{12}^2+J_2+mR^2}}$', '$a=#frac{(Mi_{12}-mgR)R}{J_1i_{12}^2+J_2+mR^2}$'],
  rd: ['所有速度都用 v 表示。', '力偶的功 = M × 轴 Ⅰ 的转角。', '', '', '对 t 求导，消去 v。'],
  ans: '$v=#sqrt{#frac{2(Mi_{12}-mgR)Rh}{J_1i_{12}^2+J_2+mR^2}}$，$a=#frac{(Mi_{12}-mgR)R}{J_1i_{12}^2+J_2+mR^2}$。', pit: ['M 作用在轴 Ⅰ 上，功要乘轴 Ⅰ 的转角 $φ_1$，不是 $φ_2$。']
});

/* ---------- 第 16 题 斜面上拉重物 ---------- */
const H16 = (() => {
  const th = 30, O = [430, 150], r = 40, Tp = pol(...O, r, th + 90), Q = pol(...Tp, 20, th - 90), S0 = pol(...Q, 400, th + 180), S1 = pol(...Q, 90, th + 180);
  return { th, O, r, Tp, S0, S1 };
})();
reg({
  id: 'h34-16', nav: '16', short: '绞车拉斜面重物',
  tag: 'P194 · 第 16 题 · 图 3-4-31', title: '鼓轮受常力偶 M，拉重物沿粗糙斜面上升，求鼓轮转过 φ 时的角速度和角加速度',
  orig: '力偶矩 M 为常量，作用在绞车的鼓轮上，使轮转动，如图 3-4-31 所示。轮的半径为 r，质量为 $m_1$。缠绕在鼓轮上的绳子系一质量为 $m_2$ 的重物，使其沿倾角为 θ 的斜面上升。重物与斜面间的滑动摩擦因数为 f，绳子质量不计，鼓轮可视为均质圆柱。在开始时，此系统静止。求鼓轮转过 φ 时的角速度和角加速度。',
  given: '常力偶 M；鼓轮 r、$m_1$（均质圆柱）；重物 $m_2$；倾角 θ；摩擦因数 f；由静止开始', ask: '鼓轮转过 φ 时的 ω、α',
  kp: ['t34-4', 't34-5', 't34-8', 't34-10', 't34-11'],
  sum: ['鼓轮转过 φ 时的角速度和角加速度', '$ω=#frac{2}{r}#sqrt{#frac{M-m_2gr(sinθ+fcosθ)}{m_1+2m_2}φ}$，$α=#frac{2[M-m_2gr(sinθ+fcosθ)]}{r^2(m_1+2m_2)}$'],
  variants: [{
    phn: PHK, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-4', 't34-5'], 2: ['t34-8'], 3: ['t34-10'], 4: ['t34-11'] },
    qz: { 1: ['斜面对重物的摩擦力做不做功？', ['做负功', '不做功'], 0, '重物相对斜面滑动，动滑动摩擦力做负功。'] },
    params: { p: { label: '鼓轮转角 φ', min: 0, max: 360, step: 1, val: 60, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'p', speed: 60, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const { th, O, r, Tp, S0, S1 } = H16, c = pol(...pol(...S0, 170 + 0.5 * r * P.p * RAD, th), 20, th + 90), gy = S0[1];
      let s = D.hatch(...S0, ...S1, 1) + ground(S0[0], 500, gy) + D.arc(...S0, 46, 0, th, 'θ', { lo: 12 });
      s += `<polygon points="${O[0]},${O[1]} ${O[0] - 36},${gy} ${O[0] + 36},${gy}" class="sup"/>` + disk(...O, r) + marks(...O, r, -P.p, 1) + D.pin(...O) + D.couple(...O, 24, true, 'M', { c: 'k', lp: [O[0] + 40, O[1] - 30] });
      s += rbox(...c, 50, 40, th) + D.ln(...pol(...c, 25, th), ...Tp, 'rope') + D.txt(...pol(...c, 38, th + 90), 'm_2') + D.txt(O[0] + 4, O[1] - r - 12, 'm_1');
      const bot = pol(...c, 20, th - 90), bl = pol(...bot, 25, th + 180);
      s += D.g(D.af(...c, 44, 270, { c: 'k', g: 0, l: 'm_{2}g', lp: [c[0] + 16, c[1] + 64] }) + D.af(...bl, 36, th + 180, { c: 'u', g: 0, l: 'F_f', lp: pol(...bl, 44, th + 215) }) + D.ai(...pol(...bot, 18, th), 40, th + 90, { c: 'u', g: 0, l: 'F_N', lp: [c[0] + 62, c[1] + 54] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '鼓轮（均质圆柱，$m_1$、r）受常力偶 M，绳拉重物 $m_2$ 沿倾角 θ 的粗糙斜面上升，摩擦因数 f，系统由静止开始。取鼓轮和重物组成的系统。'],
      ['分析做功', '重物沿斜面上升 $s=rφ$。$F_N=m_2gcosθ$ 不做功，摩擦力 $fm_2gcosθ$ 做负功：$$ΣW=Mφ-m_2grφ(sinθ+fcosθ)$$'],
      ['计算动能', '$v=rω$：$$T=#frac{1}{2}·#frac{1}{2}m_1r^2ω^2+#frac{1}{2}m_2r^2ω^2=#frac{r^2ω^2}{4}(m_1+2m_2)$$'],
      ['列动能定理', '$T-0=ΣW$：$$ω=#frac{2}{r}#sqrt{#frac{M-m_2gr(sinθ+fcosθ)}{m_1+2m_2}φ}$$'],
      ['求角加速度', '$ω^2$ 对 t 求导，$#frac{dω}{dt}=α$，$#frac{dφ}{dt}=ω$：$$α=#frac{2[M-m_2gr(sinθ+fcosθ)]}{r^2(m_1+2m_2)}$$']
    ]
  }],
  write: [['解：取鼓轮和重物。重物上升 s = rφ，摩擦力 $F_f=fm_2gcosθ$。'], '$ΣW=Mφ-m_2gsinθ·rφ-fm_2gcosθ·rφ$', '$T=#frac{1}{2}·#frac{1}{2}m_1r^2ω^2+#frac{1}{2}m_2(rω)^2=#frac{r^2ω^2}{4}(m_1+2m_2)$', '$ω=#frac{2}{r}#sqrt{#frac{M-m_2gr(sinθ+fcosθ)}{m_1+2m_2}φ}$', '$α=#frac{2[M-m_2gr(sinθ+fcosθ)]}{r^2(m_1+2m_2)}$'],
  rd: ['', '摩擦力大小 $fF_N$，$F_N=m_2gcosθ$。', '', '', '对 t 求导：$#frac{r^2}{4}(m_1+2m_2)·2ωα=[M-m_2gr(sinθ+fcosθ)]ω$。'],
  ans: '$ω=#frac{2}{r}#sqrt{#frac{M-m_2gr(sinθ+fcosθ)}{m_1+2m_2}φ}$，$α=#frac{2[M-m_2gr(sinθ+fcosθ)]}{r^2(m_1+2m_2)}$。', pit: ['重物在斜面上滑动，摩擦力做负功，不能当理想约束。']
});

/* ---------- 第 17 题 杆转到铅垂位置 ---------- */
reg({
  id: 'h34-17', nav: '17', short: '杆的最大角速度',
  tag: 'P195 · 第 17 题 · 图 3-4-32', title: 'B 端挂钩脱落，杆绕 A 转到铅垂位置，b 多大时角速度最大？',
  orig: '水平均质细杆质量为 m，长为 l，C 为杆的质心。杆 A 处为光滑铰支座，B 端为一挂钩，如图 3-4-32 所示。如 B 端突然脱落，杆转到铅垂位置时，问 b 多大能使杆有最大角速度？',
  given: '均质杆 m、l；A 为光滑铰支座，AC = b；B 端脱落时杆水平、静止', ask: '使杆转到铅垂位置时角速度最大的 b',
  kp: ['t34-2', 't34-8', 't34-10', 't34-12'],
  sum: ['使角速度最大的 b', '$b=#frac{#sqrt{3}}{6}l$'],
  variants: [{
    phn: ['读题', '分析做功', '列动能定理', '求极值'], ph: [0, 1, 2, 3],
    kst: { 1: ['t34-2'], 2: ['t34-8', 't34-10'] },
    qz: { 2: ['杆对 A 轴的转动惯量是多少？', ['$#frac{1}{12}ml^2+mb^2$', '$#frac{1}{3}ml^2$'], 0, 'A 不在杆端，用平行移轴定理。'] },
    params: { b: { label: 'b / l', min: 0.05, max: 0.5, step: 0.005, val: 0.4, fmt: v => n3(v) }, p: { label: '转角', min: 0, max: 90, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'p', speed: 60, mode: 'bounce' }, tools: [animTool()],
    set: { 3: { b: 0.289 } },
    readout: P => { const w2 = 2 * P.b / (1 / 12 + P.b * P.b); return `b = ${n3(P.b)} l：铅垂时 $ω^2=#frac{2gb}{l^2/12+b^2}$ = <b>${n2(w2)} g/l</b>（最大值 3.46 g/l，在 b = 0.289 l）`; },
    svg(P) {
      const L = 300, A = [200, 150], b = P.b * L, E1 = pol(...A, L / 2 - b, 180 - P.p), B = pol(...A, L / 2 + b, -P.p), C = pol(...A, b, -P.p);
      let s = D.fixed(...A) + D.rod([E1, B]) + D.pin(...A) + `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="4" class="kdot"/>`;
      s += D.txt(A[0] - 14, A[1] - 16, 'A') + D.txt(C[0] + 4, C[1] - 14, 'C') + D.txt(...pol(...B, 18, 90 - P.p), 'B');
      if (P.p < 1) s += D.ln(B[0], 60, ...B, 'rope') + D.fixed(B[0], 60, 180) + D.dim(A[0], 210, C[0], 210, 'b', { off: 12 });
      s += D.ln(A[0], A[1], A[0], A[1] + 230, 'dsh');
      return s;
    },
    steps: [
      ['读题', '均质杆水平静止，A 为光滑铰支座，质心 C 到 A 的距离为 b。B 端脱落后杆绕 A 转动，转到铅垂位置时角速度与 b 有关。'],
      ['分析做功', 'A 为光滑铰支座，约束力不做功。转到铅垂位置时质心 C 下降 b：$$W=mgb$$'],
      ['列动能定理', '平行移轴：$J_A=#frac{1}{12}ml^2+mb^2$。$$#frac{1}{2}J_Aω^2-0=mgb ⇒ ω^2=#frac{2gb}{#frac{l^2}{12}+b^2}$$'],
      ['求极值', '令 $#frac{d(ω^2)}{db}=0$：$$#frac{l^2}{12}+b^2-2b^2=0 ⇒ b=#frac{l}{#sqrt{12}}=#frac{#sqrt{3}}{6}l≈0.289l$$此时 $ω_{max}^2=#frac{g}{b}=2#sqrt{3}#frac{g}{l}$。']
    ]
  }],
  write: [['解：只有重力做功，质心下降 b。$J_A=#frac{1}{12}ml^2+mb^2$。'], '$#frac{1}{2}(#frac{1}{12}ml^2+mb^2)ω^2=mgb$', '$ω^2=#frac{2gb}{l^2/12+b^2}$', '$#frac{d(ω^2)}{db}=0：#frac{l^2}{12}-b^2=0$', '$b=#frac{#sqrt{3}}{6}l$'],
  rd: ['', '', '', '分子求导：$2g(#frac{l^2}{12}+b^2)-2gb·2b=0$。', ''],
  ans: '$b=#frac{#sqrt{3}}{6}l≈0.289l$。', pit: ['b 越大重力做功越多，但转动惯量也越大，所以有极值。']
});

/* ---------- 第 18 题 圆环和小球 ---------- */
reg({
  id: 'h34-18', nav: '18', short: '圆环内小球下滑',
  tag: 'P195 · 第 18 题 · 图 3-4-33', title: '圆环绕铅直轴自由转动，小球沿环滑下，求小球到 B、C 时环的角速度和小球速度',
  orig: '如图 3-4-33 所示圆环以角速度 ω 绕铅直轴 AC 自由转动。此圆环半径为 R，对轴的转动惯量为 J。在圆环中的点 A 放一质量为 m 的小球。设由于微小的干扰小球离开点 A，小球与圆环间的摩擦忽略不计。求当小球到达点 B 和点 C 时，圆环的角速度和小球的速度。',
  given: '圆环 R、J，初角速度 ω；小球 m 从 A 点出发；不计摩擦', ask: '小球到 B、C 时圆环的角速度和小球的速度',
  kp: ['t34-13', 't34-12'],
  sum: ['B、C 点的角速度和速度', '$ω_B=#frac{Jω}{J+mR^2}$，$v_B=#sqrt{#frac{2mgR-Jω^2[J^2/(J+mR^2)^2-1]}{m}}$；$ω_C=ω$，$v_C=#sqrt{4gR}$'],
  variants: [{
    phn: ['读题', '动量矩守恒', '机械能守恒', '到达 C 点'], ph: [0, 1, 2, 3],
    kst: { 1: ['t34-13'], 2: ['t34-12'] },
    qz: { 1: ['求 $ω_B$ 用哪个定理？', ['对 AC 轴的动量矩守恒', '动能定理'], 0, '重力平行于轴，轴承约束力过轴，外力对 AC 轴之矩为零。'] },
    params: { be: { label: '小球位置角', min: 0, max: 180, step: 1, val: 40, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'be', speed: 40, mode: 'bounce' }, tools: [animTool()], set: { 2: { be: 90 }, 3: { be: 180 } },
    readout: P => { const s2 = Math.sin(P.be * RAD) ** 2; return `取 J = mR²：$#frac{ω′}{ω}=#frac{J}{J+mR^2sin^2β}$ = <b>${n3(1 / (1 + s2))}</b>（β = ${Math.round(P.be)}°）`; },
    svg(P) {
      const O = [220, 220], R = 120, ball = [O[0] + R * Math.sin(P.be * RAD), O[1] - R * Math.cos(P.be * RAD)];
      let s = sp(20, 440, 200) + `<circle cx="${O[0]}" cy="${O[1]}" r="${R + 10}" class="body"/><circle cx="${O[0]}" cy="${O[1]}" r="${R - 10}" class="hole"/>` + D.ln(O[0], 40, O[0], 400, 'dd');
      s += `<rect x="${O[0] - 7}" y="40" width="14" height="${O[1] - R - 50}" class="body"/><rect x="${O[0] - 7}" y="${O[1] + R + 10}" width="14" height="40" class="body"/>` + D.hatch(O[0] - 30, 70, O[0] - 30, 110, 1) + D.hatch(O[0] + 30, 70, O[0] + 30, 110, -1) + D.hatch(O[0] - 40, 390, O[0] + 40, 390, 1);
      s += disk(...ball, 9) + D.txt(O[0] + 22, O[1] - R - 16, 'A') + D.txt(O[0] + R + 26, O[1] + 6, 'B') + D.txt(O[0] + 22, O[1] + R + 28, 'C');
      s += D.couple(O[0], 40, 18, false, 'ω', { c: 'k', a1: 200, a2: 340, lp: [O[0] + 36, 36] }) + D.ln(O[0], O[1], ...ball, 'dsh') + D.arc(...O, 40, 90 - P.be, 90, 'β', { lo: 12 });
      return s;
    },
    steps: [
      ['读题', '圆环绕铅直轴 AC 自由转动，初角速度 ω。小球从环顶 A 滑下，经 B（与轴距离 R）到 C（在轴上）。不计摩擦。取圆环和小球组成的系统。'],
      ['动量矩守恒', '重力平行于轴，轴承约束力过轴，对 AC 轴的动量矩守恒。小球在 A 时位于轴上，在 B 时离轴 R：$$Jω=(J+mR^2)ω_B ⇒ ω_B=#frac{Jω}{J+mR^2}$$'],
      ['机械能守恒（到 B）', '不计摩擦，只有重力做功，小球下降 R：$$#frac{1}{2}Jω_B^2+#frac{1}{2}mv_B^2=#frac{1}{2}Jω^2+mgR$$$$v_B=#sqrt{#frac{2mgR-Jω^2[#frac{J^2}{(J+mR^2)^2}-1]}{m}}$$'],
      ['到达 C 点', '小球又回到轴上，转动惯量恢复为 J：$ω_C=ω$。小球共下降 2R，环的动能不变：$$#frac{1}{2}mv_C^2=mg·2R ⇒ v_C=#sqrt{4gR}$$']
    ]
  }],
  write: [['解：取圆环和小球。对 AC 轴的外力矩为零，动量矩守恒；不计摩擦，机械能守恒。'], '$Jω=(J+mR^2)ω_B，ω_B=#frac{Jω}{J+mR^2}$', '$#frac{1}{2}Jω_B^2+#frac{1}{2}mv_B^2=#frac{1}{2}Jω^2+mgR$', '$v_B=#sqrt{#frac{2mgR-Jω^2[J^2/(J+mR^2)^2-1]}{m}}$', '$ω_C=ω，#frac{1}{2}mv_C^2=2mgR，v_C=#sqrt{4gR}$'],
  rd: ['', '小球在 A 点在轴上，对轴的转动惯量为零。', '$v_B$ 是小球的绝对速度，含随环转动的牵连速度 $Rω_B$。', '', 'C 点在轴上，环的角速度恢复为 ω。'],
  ans: '$ω_B=#frac{Jω}{J+mR^2}$，$v_B=#sqrt{#frac{2mgR-Jω^2[J^2/(J+mR^2)^2-1]}{m}}$；$ω_C=ω$，$v_C=#sqrt{4gR}$。', pit: ['只用动能定理解不出 $ω_B$，要先用动量矩守恒。', '小球速度 v 包括相对环的速度和随环转动的速度。']
});

/* ---------- 第 19 题 滚子提升物体 ---------- */
const H19 = (() => { const th = 25, O = [430, 190], r = 34, S0 = pol(...O, 430, th + 180); return { th, O, r, S0, Tp: pol(...O, r, th + 90) }; })();
reg({
  id: 'h34-19', nav: '19', short: '滚子与滑轮',
  tag: 'P195 · 第 19 题 · 图 3-4-34', title: '滚子沿斜面滚下，借绳提升物体 C，求滚子重心的加速度和绳的张力',
  orig: '滚子 A 质量为 $m_1$，沿倾角为 θ 的斜面向下只滚不滑，如图 3-4-34 所示。滚子借一跨过滑轮 B 的绳提升质量为 $m_2$ 的物体 C，同时滑轮 B 绕 O 轴转动。滚子 A 与滑轮 B 的质量、半径均相等，且都为均质圆盘。求滚子重心的加速度和系在滚子上绳的张力。',
  given: '滚子 A、滑轮 B：质量 $m_1$、半径 R，均质圆盘；物体 C：$m_2$；倾角 θ；只滚不滑', ask: '滚子重心加速度 a；系在滚子上绳的张力 F',
  kp: ['t34-5', 't34-9', 't34-11', 't34-13'],
  sum: ['滚子重心加速度和绳的张力', '$a=#frac{m_1sinθ-m_2}{2m_1+m_2}g$，$F=#frac{3m_1m_2+(2m_1m_2+m_1^2)sinθ}{2(2m_1+m_2)}g$'],
  variants: [{
    phn: ['读题', '计算动能', '分析功率', '功率方程', '求张力'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t34-9'], 2: ['t34-5'], 3: ['t34-11'], 4: ['t34-13'] },
    qz: { 4: ['求绳的张力，取哪个研究对象？', ['滑轮 B 和物体 C', '整个系统'], 0, '绳的张力对整个系统是内力，做功之和为零，方程里不出现。'] },
    params: { s: { label: '滚子滚下', min: 0, max: 1, step: 0.01, val: 0.2, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 's', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const { th, O, r, S0, Tp } = H19, sp = 110 * P.s, A = pol(...pol(...S0, 260 - sp, th), r, th + 90), Cy = 300 - sp;
      let s = D.hatch(...S0, ...O, 1) + ground(S0[0], 500, S0[1]) + D.ln(O[0], O[1], O[0], S0[1]) + D.arc(...S0, 50, 0, th, 'θ', { lo: 12 });
      s += disk(...A, r) + marks(...A, r, sp / r / RAD, 2) + D.pin(...A, { r: 4 }) + disk(...O, r) + marks(...O, r, sp / r / RAD, 1) + D.pin(...O, { r: 4 });
      s += D.ln(...A, ...Tp, 'rope') + D.ln(O[0] + r, O[1], O[0] + r, Cy - 16, 'rope') + box(O[0] + r, Cy, 32, 32);
      s += D.txt(...pol(...A, r + 14, 120), 'A') + D.txt(O[0] - 16, O[1] - 12, 'O') + D.txt(O[0] + 24, O[1] - 30, 'B') + D.txt(O[0] + r + 28, Cy + 6, 'C');
      s += D.af(...A, 56, th + 180, { c: 'r', g: 6, s: 3, l: 'a', lp: pol(...A, 74, th + 168) });
      s += D.g(D.af(...pol(...Tp, 6, th + 180), 40, th + 180, { c: 'u', g: 0, l: 'F', lp: pol(...Tp, 50, th + 160) }) + D.af(O[0] + r, Cy - 40, 30, 90, { c: 'u', g: 0, l: 'F_2', lp: [O[0] + r + 22, Cy - 64] }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '滚子 A 和滑轮 B 都是均质圆盘（$m_1$、R）。绳系在滚子中心，平行于斜面，绕过滑轮 B 吊起物体 C。滚子只滚不滑，向下滚动。'],
      ['计算动能', '绳不可伸长，$v_A=v_C=v$；滚子、滑轮角速度都是 $#frac{v}{R}$：$$T=#frac{1}{2}m_1v^2+#frac{1}{4}m_1v^2+#frac{1}{4}m_1v^2+#frac{1}{2}m_2v^2=#frac{1}{2}(2m_1+m_2)v^2$$'],
      ['分析功率', '滚子纯滚动，$F_N$、$F_S$ 不做功；轴承 O 约束力不做功。做功的只有 $m_1g$ 和 $m_2g$：$$ΣP=(m_1gsinθ-m_2g)v$$'],
      ['功率方程', '$#frac{dT}{dt}=ΣP$：$$(2m_1+m_2)va=(m_1sinθ-m_2)gv ⇒ a=#frac{m_1sinθ-m_2}{2m_1+m_2}g$$'],
      ['求绳的张力', '取物体 C：$F_2-m_2g=m_2a$。取滑轮 B：$(F-F_2)R=#frac{1}{2}m_1R^2·#frac{a}{R}$。$$F=m_2(g+a)+#frac{1}{2}m_1a=#frac{3m_1m_2+(2m_1m_2+m_1^2)sinθ}{2(2m_1+m_2)}g$$']
    ]
  }],
  write: [['解：（1）取整个系统，$v_A=v_C=v$，$ω_A=ω_B=#frac{v}{R}$。'], '$T=#frac{1}{2}(2m_1+m_2)v^2，ΣP=(m_1gsinθ-m_2g)v$', '$#frac{dT}{dt}=ΣP：a=#frac{m_1sinθ-m_2}{2m_1+m_2}g$', ['（2）取物体 C 和滑轮 B：'], '$F_2-m_2g=m_2a，(F-F_2)R=#frac{1}{2}m_1R^2#frac{a}{R}$', '$F=#frac{3m_1m_2+(2m_1m_2+m_1^2)sinθ}{2(2m_1+m_2)}g$'],
  rd: ['', '滚子动能 $#frac{3}{4}m_1v^2$，滑轮 $#frac{1}{4}m_1v^2$。', '', '', '滑轮两侧绳拉力不相等，差值使滑轮产生角加速度。', ''],
  ans: '$a=#frac{m_1sinθ-m_2}{2m_1+m_2}g$，$F=#frac{3m_1m_2+(2m_1m_2+m_1^2)sinθ}{2(2m_1+m_2)}g$。', pit: ['滑轮有质量，两侧绳的拉力不相等。']
});

/* ---------- 第 20 题 圆柱体与鼓轮 ---------- */
const W20 = { th: 30, R1: 40, R2: 40, B0: [40, 400], Lc: 400, Ls: 300 };
reg({
  id: 'h34-20', nav: '20', short: '鼓轮拉圆柱上坡',
  tag: 'P195 · 第 20 题 · 图 3-4-35', title: '鼓轮受常力偶 M，拉圆柱沿斜面纯滚动，求鼓轮的角加速度和轴承 O 的水平约束力',
  orig: '在图 3-4-35 所示机构中，沿斜面纯滚动的圆柱体 O′ 和鼓轮 O 为均质物体，质量均为 m，半径均为 R。绳子不能伸缩，其质量略去不计。粗糙斜面的倾角为 θ，不计滚阻力偶。如在鼓轮上作用一常力偶 M。求：（1）鼓轮的角加速度；（2）轴承 O 的水平约束力。',
  given: '圆柱 O′ 和鼓轮 O：均质，质量 m，半径 R；倾角 θ；常力偶 M；圆柱纯滚动', ask: '（1）鼓轮角加速度 α；（2）轴承 O 的水平约束力 $F_x$',
  kp: ['t34-9', 't34-11', 't34-13'],
  sum: ['鼓轮角加速度和轴承水平力', '$α=#frac{M-mgRsinθ}{2mR^2}$，$F_x=#frac{1}{8R}(6Mcosθ+mgRsin2θ)$'],
  variants: [{
    phn: ['读题', '计算动能', '功率方程', '求绳拉力', '求水平约束力'], ph: [0, 1, 2, 2, 3, 4],
    kst: { 1: ['t34-9'], 3: ['t34-11'], 4: ['t34-13'] },
    qz: { 4: ['求鼓轮所受的绳拉力，用什么方程？', ['鼓轮的定轴转动微分方程', '整个系统的动能定理'], 0, '绳拉力对整个系统是内力，要单独取鼓轮。'] },
    params: { s: { label: '圆柱上行', min: 0, max: 1, step: 0.01, val: 0.2, fmt: v => Math.round(v * 100) + '%' } },
    anim: { k: 's', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    svg(P) {
      const d = 60 + 130 * P.s, w = winch(W20, d), { C, O, Tp } = w;
      let s = w.s + D.txt(C[0] - 18, C[1] + 22, 'O′') + D.txt(O[0] + 20, O[1] - 28, 'O') + D.couple(...O, 54, true, 'M', { c: 'k', a1: 120, a2: 40, lp: [O[0] + 40, O[1] - 62] });
      s += D.g(D.af(...pol(...Tp, 4, W20.th + 180), 46, W20.th + 180, { c: 'u', g: 0, l: 'F_T', lp: pol(...Tp, 56, W20.th + 160) }) + D.af(...O, 44, 0, { c: 'r', g: 6, l: 'F_x', lp: [O[0] + 68, O[1] + 20] }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '鼓轮 O 和圆柱 O′ 均为均质圆盘（m、R）。鼓轮受常力偶 M，绳平行于斜面拉圆柱中心，圆柱沿斜面纯滚动上行。取整个系统。'],
      ['计算动能', '鼓轮角速度 ω，绳速 Rω，圆柱中心速度 $v=Rω$，角速度也是 ω：$$T=#frac{1}{2}·#frac{1}{2}mR^2ω^2+#frac{1}{2}m(Rω)^2+#frac{1}{2}·#frac{1}{2}mR^2ω^2=mR^2ω^2$$'],
      ['功率', '纯滚动，斜面约束力不做功；轴承约束力不做功：$$ΣP=Mω-mgsinθ·Rω$$'],
      ['（1）功率方程', '$#frac{dT}{dt}=ΣP$：$$2mR^2ωα=(M-mgRsinθ)ω ⇒ α=#frac{M-mgRsinθ}{2mR^2}$$'],
      ['求绳的拉力', '取鼓轮，定轴转动微分方程：$$#frac{1}{2}mR^2α=M-F_TR ⇒ F_T=#frac{3M+mgRsinθ}{4R}$$'],
      ['（2）水平约束力', '鼓轮质心不动，绳拉力沿斜面指向左下，水平方向：$$F_x-F_Tcosθ=0$$$$F_x=#frac{(3M+mgRsinθ)cosθ}{4R}=#frac{1}{8R}(6Mcosθ+mgRsin2θ)$$']
    ]
  }],
  write: [['解：（1）取整个系统，$v=Rω$。'], '$T=#frac{1}{4}mR^2ω^2+#frac{1}{2}mR^2ω^2+#frac{1}{4}mR^2ω^2=mR^2ω^2，ΣP=(M-mgRsinθ)ω$', '$2mR^2ωα=(M-mgRsinθ)ω，α=#frac{M-mgRsinθ}{2mR^2}$', ['（2）取鼓轮：'], '$#frac{1}{2}mR^2α=M-F_TR，F_T=#frac{3M+mgRsinθ}{4R}$', '$F_x=F_Tcosθ=#frac{1}{8R}(6Mcosθ+mgRsin2θ)$'],
  rd: ['', '圆柱平面运动，平移和转动动能都要算。', '', '', '', '质心不动，水平方向合力为零。'],
  ans: '（1）$α=#frac{M-mgRsinθ}{2mR^2}$；（2）$F_x=#frac{1}{8R}(6Mcosθ+mgRsin2θ)$。', pit: ['求约束力要另取鼓轮列方程，动能定理求不出。']
});
})();
