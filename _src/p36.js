/* ================= P36 平面力偶系 ================= */

/* ---------- 第 7 题 ---------- */
reg({
  id: 'p36-7', nav: '36·7', short: '折杆结构受力偶',
  tag: 'P36 · 第 7 题 · 平面力偶系 · 图 1-3-18',
  title: '构件 AB 上作用力偶 M，求支座 A、C 的约束力',
  orig: '在图 1-3-18 所示结构中，各构件的自重略去不计。在构件 AB 上作用一力偶矩为 M 的力偶，求支座 A 和 C 的约束力。',
  given: '力偶矩 M（顺时针）作用在 AB 上；尺寸见图：A 上 2a、右 2a 到 B；B 下 a、右 a 到 C',
  ask: '支座 A、C 的约束力',
  sum: ['支座 A、C 的约束力', '$F_A=F_C=#frac{#sqrt{2}M}{4a}≈0.354M/a$'],
  variants: [{
    svg() {
      const A = [130, 400], K1 = [130, 200], B = [330, 200], K2 = [330, 300], C = [430, 300];
      let s = '';
      s += D.ln(130, 300, 330, 300, 'dsh');
      s += D.dim(130, 444, 330, 444, '2a') + D.dim(330, 444, 430, 444, 'a');
      s += D.dim(60, 400, 60, 300, 'a') + D.dim(60, 300, 60, 200, 'a');
      s += D.rod([A, K1, B], { hk: '3' }) + D.rod([B, K2, C], { hk: '2' });
      s += D.fixed(A[0], A[1]) + D.fixed(C[0], C[1]) + D.pin(B[0], B[1]);
      s += D.couple(230, 200, 24, true, 'M', { hk: '1' });
      s += D.txt(112, 398, 'A') + D.txt(348, 190, 'B') + D.txt(452, 296, 'C');
      // 第 2 步：BC 二力构件
      const [e1, e2] = pol(B[0], B[1], 90, 135), [e3, e4] = pol(C[0], C[1], 80, -45);
      s += D.ln(e1, e2, e3, e4, 'dsh h', { s: 2 });
      s += D.af(B[0], B[1], 44, -45, { c: 'u', s: 2, u: 3, g: 6, l: 'F_B′', lp: [352, 252] });
      s += D.af(C[0], C[1], 44, 135, { c: 'u', s: 2, u: 5, g: 6, l: 'F_C', lp: [414, 246] });
      // 第 3 步：AB 上的力偶平衡
      const [a1, a2] = pol(A[0], A[1], 100, 135), [a3, a4] = pol(A[0], A[1], 40, -45);
      s += D.ln(a1, a2, a3, a4, 'dsh h', { s: 3 });
      s += D.af(B[0], B[1], 60, 135, { c: 'u', s: 3, u: 5, g: 6, l: 'F_B', lp: [270, 146] });
      s += D.ai(A[0], A[1], 60, -45, { c: 'u', s: 3, u: 5, l: 'F_A', lp: [96, 340] });
      // 第 4 步：力偶臂
      s += D.ln(A[0], A[1], B[0], B[1], 'dsh r', { s: 4 });
      s += D.rt(B[0], B[1], 225, -45, 11, { s: 4 });
      s += D.txt(240, 262, 'd = 2√2a', 'pt', { s: 4, a: 'end' });
      // 第 5 步：结果
      s += D.ai(A[0], A[1], 60, -45, { c: 'r', s: 5, l: 'F_A', lp: [96, 340], v: '√2M/(4a)', vp: [104, 312] });
      s += D.af(B[0], B[1], 60, 135, { c: 'r', s: 5, g: 6, l: 'F_B', lp: [270, 146] });
      s += D.af(C[0], C[1], 60, 135, { c: 'r', s: 5, g: 6, l: 'F_C', lp: [414, 236], v: '√2M/(4a)', vp: [466, 248], va: 'start' });
      return s;
    },
    steps: [
      ['读图', '构件 AB：从 A 向上 2a、再向右 2a 到 B；构件 BC：从 B 向下 a、再向右 a 到 C。A、C 为固定铰支座，B 为中间铰。力偶 M（顺时针）作用在 AB 上。'],
      ['分析思路', 'BC 上无载荷，先由 BC 确定 B 处力的方位，再由力偶平衡条件求 AB 的约束力。'],
      ['BC 为二力构件', 'BC 只在 B、C 两铰受力，$F′_B$、$F_C$ 沿 B、C 连线，等值反向。B 比 C 高 a、偏左 a，连线与水平线成 45°。'],
      ['AB：力偶只能由力偶平衡', 'AB 受力偶 M、B 处的力 $F_B$（与 $F′_B$ 等值反向，沿 45° 线）和 A 处的力 $F_A$。$F_A$ 与 $F_B$ 必平行、等值、反向，组成逆时针力偶。'],
      ['求力偶臂 d', 'd 为 A 点到 BC 连线的垂直距离。AB 连线与 BC 连线垂直，故 d 等于 A、B 间的距离：$$d=#sqrt{(2a)^2+(2a)^2}=2#sqrt{2}a$$'],
      ['列平衡方程', '$$ΣM=0：F_A·2#sqrt{2}a-M=0$$$$F_A=F_B=#frac{#sqrt{2}M}{4a}$$$F_C=F′_B=F_B$。$F_A$ 指向右下，$F_C$ 指向左上，BC 受压。']
    ]
  }],
  write: [
    ['解：BC 为二力构件，$F_B′$、$F_C$ 沿 BC 连线，与水平线成 45°。'],
    ['取 AB 为研究对象，受力偶 M 作用。力偶只能由力偶平衡，故 $F_A$ 与 $F_B$ 等值、反向、平行，组成一力偶。'],
    ['力偶臂 d 为 A 点到 BC 连线的距离。AB 连线与 BC 连线垂直，故'],
    '$d=#sqrt{(2a)^2+(2a)^2}=2#sqrt{2}a$',
    '$ΣM=0：F_A·d-M=0 ⇒ F_A=#frac{M}{2#sqrt{2}a}=#frac{#sqrt{2}M}{4a}$',
    ['答：$F_A=F_C=#frac{#sqrt{2}M}{4a}$，方向沿 45° 线，$F_A$ 指向右下，$F_C$ 指向左上。']
  ],
  ans: '$F_A=F_C=#frac{#sqrt{2}M}{4a}≈0.354M/a$，方向平行于 BC 连线（45°），$F_A$ 指向右下、$F_C$ 指向左上。',
  pit: ['M 作用在 AB 上，二力构件是 BC。', '力偶臂是两条平行作用线间的垂直距离，不是杆长。']
});

/* ---------- 第 8 题 ---------- */
function q8svg(p, mode) {
  const A = [110, 250], B = [510, 250], l = 400;
  const th = mode === 'c' ? p.th : 0, pos = mode === 'c' ? 0.5 : p.pos, mx = A[0] + l * pos;
  let s = '';
  s += D.rod([A, B]);
  s += D.fixed(A[0], A[1]);
  if (mode === 'c') {
    s += D.roller(B[0], B[1], -th);
    const st = Math.sin(th * RAD), ct = Math.cos(th * RAD), Qx = B[0] + 25 * st, Qy = B[1] + 25 * ct;
    s += D.ln(Qx, Qy, Qx + 78 * ct, Qy - 78 * st, 'ln') + D.ln(Qx, Qy, Qx + 92, Qy, 'dsh');
    s += D.arc(Qx, Qy, 56, 0, th, 'θ', { lo: 14 });
  } else s += D.roller(B[0], B[1]);
  s += D.couple(mx, A[1], 22, true, 'M');
  const lbl = Math.abs(pos - 0.5) < 0.006 ? 'l/2' : Math.abs(pos - 1 / 3) < 0.006 ? 'l/3' : pos.toFixed(2) + 'l';
  s += D.dim(A[0], 160, mx, 160, lbl) + D.ln(mx, 166, mx, 222, 'dm');
  s += D.dim(A[0], 330, B[0], 330, 'l', { off: 18 });
  s += D.txt(92, 244, 'A') + D.txt(560, 252, 'B');
  if (mode !== 'c') {
    s += D.af(B[0], B[1], 66, 90, { c: 'u', s: 1, u: 3, g: 6, l: 'F_B', lp: [532, 196], la: 'start' });
    s += D.note(A[0], 214, 'A 处方向？', { s: 1, u: 2 });
    s += D.ln(A[0], 120, A[0], 300, 'dsh', { s: 2 }) + D.ln(B[0], 120, B[0], 300, 'dsh', { s: 2 });
    s += D.ai(A[0], A[1], 62, 270, { c: 'u', s: 2, u: 3, l: 'F_A', lp: [94, 196], la: 'end' });
    s += D.ai(A[0], A[1], 62, 270, { c: 'r', s: 3, l: 'F_A', lp: [94, 196], la: 'end', v: 'M/l', vp: [94, 224], va: 'end' });
    s += D.af(B[0], B[1], 66, 90, { c: 'r', s: 3, g: 6, l: 'F_B', lp: [532, 196], la: 'start', v: 'M/l', vp: [532, 220], va: 'start' });
    s += D.note(310, 420, '拖动下面的滑块移动 M，答案不变', { s: 4, c: 'r' });
  } else {
    const st = Math.sin(th * RAD), ct = Math.cos(th * RAD);
    const lpB = (len) => { const q = pol(B[0], B[1], len + 18, 90 + th); return [q[0] + 18, q[1]]; };
    s += D.af(B[0], B[1], 66, 90 + th, { c: 'u', s: 1, u: 4, g: 6, l: 'F_B', lp: lpB(66) });
    const [b1, b2] = pol(B[0], B[1], 60, 270 + th), [b3, b4] = pol(B[0], B[1], l * st + 50, 90 + th);
    const [a1, a2] = pol(A[0], A[1], 120, 90 + th), [a3, a4] = pol(A[0], A[1], 50, 270 + th);
    s += D.ln(b1, b2, b3, b4, 'dsh', { s: 2 }) + D.ln(a1, a2, a3, a4, 'dsh', { s: 2 });
    const lpA = (() => { const q = pol(A[0], A[1], 82, 90 + th); return [q[0] - 14, q[1]]; })();
    s += D.ai(A[0], A[1], 62, 270 + th, { c: 'u', s: 2, u: 4, l: 'F_A', lp: lpA });
    const Fx = A[0] + l * ct * ct, Fy = A[1] - l * st * ct;
    s += D.ln(A[0], A[1], Fx, Fy, 'dsh r', { s: 3 });
    s += D.rt(Fx, Fy, 180 + th, 270 + th, 10, { s: 3 });
    const [mlx, mly] = pol((A[0] + Fx) / 2, (A[1] + Fy) / 2, 24, 270 + th);
    s += D.txt(mlx, mly, 'd = l cosθ', 'pt', { s: 3 });
    s += D.ai(A[0], A[1], 62, 270 + th, { c: 'r', s: 4, l: 'F_A', lp: lpA });
    s += D.af(B[0], B[1], 66, 90 + th, { c: 'r', s: 4, g: 6, l: 'F_B', lp: lpB(66) });
    s += D.txt(310, 420, 'F_A = F_B = M / (l cosθ)', 'big', { s: 4 });
  }
  return s;
}
const q8ab = (which) => [
  ['读图', `简支梁 AB 长 l，A 为固定铰支座，B 为滚动支座。梁上作用顺时针力偶 M，距 A 点 ${which}。`],
  ['B 处约束力铅直', '滚动支座的约束力垂直于支承面，支承面水平，$F_B$ 铅直。'],
  ['力偶只能由力偶平衡', '梁上只有主动力偶 M，$F_A$ 与 $F_B$ 平行（铅直）、等值、反向，组成逆时针力偶：$F_B$ 向上，$F_A$ 向下。'],
  ['列平衡方程', '力偶臂 d = l：$$ΣM=0：F_B·l-M=0 ⇒ F_A=F_B=#frac{M}{l}$$'],
  ['力偶的位置不影响结果', '力偶在其作用面内移动，对刚体的作用效果不变，所以图 a、图 b 的约束力相同。']
];
reg({
  id: 'p36-8', nav: '36·8', short: '梁上力偶三种支座',
  tag: 'P36 · 第 8 题 · 平面力偶系 · 图 1-3-19',
  title: '梁上作用力偶 M，求 a、b、c 三种情况下 A、B 的约束力',
  orig: '已知梁 AB 上作用一力偶，力偶矩为 M，梁长为 l，梁重不计。求在图 1-3-19 所示情况下，支座 A 和 B 的约束力。',
  given: '力偶矩 M（顺时针），梁长 l；图 a 力偶在 l/2，图 b 在 l/3，图 c 的 B 支座放在倾角 θ 的斜面上',
  ask: '三种情况下 A、B 的约束力',
  sum: ['三种情况 A、B 的约束力', '图 a、b：$F_A=F_B=M/l$；图 c：$F_A=F_B=#frac{M}{lcosθ}$'],
  variants: [
    {
      label: '图 a', params: { pos: { min: 0.15, max: 0.85, step: 0.01, val: 0.5, label: '力偶离 A 点的距离', fmt: v => v.toFixed(2) + ' l' } },
      readout: p => `力偶离 A 点 ${p.pos.toFixed(2)} l 时：$F_A=F_B=M/l$，<b>不变</b>。`,
      svg: p => q8svg(p, 'ab'), steps: q8ab('l/2'),
      ans: '$F_A=F_B=#frac{M}{l}$，$F_B$ 竖直向上，$F_A$ 竖直向下。'
    },
    {
      label: '图 b', params: { pos: { min: 0.15, max: 0.85, step: 0.01, val: 0.33, label: '力偶离 A 点的距离', fmt: v => v.toFixed(2) + ' l' } },
      readout: p => `力偶离 A 点 ${p.pos.toFixed(2)} l 时：$F_A=F_B=M/l$，<b>不变</b>。`,
      svg: p => q8svg(p, 'ab'), steps: q8ab('l/3'),
      ans: '$F_A=F_B=#frac{M}{l}$，和图 a 相同。'
    },
    {
      label: '图 c　斜面', params: { th: { min: 10, max: 60, step: 1, val: 30, label: '斜面倾角 θ', fmt: v => v + '°' } },
      readout: p => { const c = Math.cos(p.th * RAD); return `θ = ${p.th}°，cosθ = ${c.toFixed(3)}，$F_A=F_B=#frac{M}{lcosθ}$ = <b>${(1 / c).toFixed(3)} M/l</b>`; },
      svg: p => q8svg(p, 'c'),
      steps: [
      ['读图', '与图 a 相同，B 处滚动支座的支承面倾角为 θ。'],
      ['B 处约束力垂直于斜面', '$F_B$ 垂直于支承面，与铅直线成 θ 角。'],
      ['$F_A$ 与 $F_B$ 组成力偶', '力偶只能由力偶平衡，$F_A$ 与 $F_B$ 平行、等值、反向，也与铅直线成 θ 角。'],
      ['力偶臂', '两条斜作用线之间的垂直距离：$$d=lcosθ$$'],
      ['列平衡方程', '$$ΣM=0：F_B·lcosθ-M=0 ⇒ F_A=F_B=#frac{M}{lcosθ}$$θ 增大，cosθ 减小，约束力增大。']
    ],
      ans: '$F_A=F_B=#frac{M}{lcosθ}$，$F_B$ 垂直于斜面指向左上，$F_A$ 与它平行、反向。'
    }
  ],
  write: [
    ['解：B 为活动铰支座，$F_B$ 垂直于支承面。梁上只有力偶 M，力偶只能由力偶平衡，故 $F_A$ 与 $F_B$ 组成一力偶。'],
    ['(a)(b) $F_A$、$F_B$ 均沿铅直方向，力偶臂 d = l：'],
    '$ΣM=0：F_B·l-M=0 ⇒ F_A=F_B=#frac{M}{l}$',
    ['(c) $F_B$ 垂直于斜面，与铅直线成 θ 角，$F_A∥F_B$，力偶臂 d = lcosθ：'],
    '$ΣM=0：F_B·lcosθ-M=0 ⇒ F_A=F_B=#frac{M}{lcosθ}$',
    ['答：(a)(b) $F_A=F_B=M/l$，$F_B$ 向上、$F_A$ 向下；(c) $F_A=F_B=#frac{M}{lcosθ}$，方向与铅直线成 θ 角。']
  ],
  pit: ['力偶在梁上的位置不影响约束力。', '图 c 的力偶臂是 lcosθ，不是 l。']
});

/* ---------- 第 9 题 ---------- */
function gearPath(cx, cy, R, z, ph) {
  const ad = 7, dd = 7, p = 360 / z; let d = '';
  for (let k = 0; k < z; k++) {
    const c = ph + k * p;
    [[R - dd, c - 0.5 * p], [R - dd, c - 0.27 * p], [R + ad, c - 0.15 * p], [R + ad, c + 0.15 * p], [R - dd, c + 0.27 * p]].forEach(([r, a], i) => {
      const [x, y] = pol(cx, cy, r, a); d += (k === 0 && i === 0 ? 'M' : 'L') + f(x) + ',' + f(y) + ' ';
    });
  }
  return d + 'Z';
}
function gearBody(cx, cy, R, z, ph) {
  let s = `<path d="${gearPath(cx, cy, R, z, ph)}" class="body"/>`;
  for (let k = 0; k < 5; k++) { const [x, y] = pol(cx, cy, R * 0.56, k * 72 + 18); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.15)}" class="hole"/>`; }
  return s + `<circle cx="${cx}" cy="${cy}" r="17" class="body"/>`;
}
reg({
  id: 'p36-9', nav: '36·9', short: '两齿轮啮合',
  tag: 'P36 · 第 9 题 · 平面力偶系 · 图 1-3-20',
  title: '一对齿轮匀速转动，求阻力偶 M₂ 和轴承力',
  orig: '两齿轮的半径分别为 $r_1$、$r_2$，作用于轮 I 上的主动力偶的力偶矩为 $M_1$，齿轮的压力角为 θ，不计两齿轮的重量。求使二轮维持匀速转动时齿轮 II 的阻力偶矩 $M_2$ 及轴承 $O_1$、$O_2$ 的约束力的大小和方向。',
  given: '$r_1$、$r_2$、$M_1$、压力角 θ',
  ask: '阻力偶矩 $M_2$；轴承 $O_1$、$O_2$ 的约束力',
  sum: ['$M_2$ 和轴承力', '$M_2=#frac{r_2}{r_1}M_1$，$F_{O1}=F_{O2}=#frac{M_1}{r_1cosθ}$'],
  variants: [{
    tools: [{ label: '暂停转动', on: (w, b) => { w.classList.toggle('paused'); b.textContent = w.classList.contains('paused') ? '继续转动' : '暂停转动'; } }],
    svg() {
      const O2 = [200, 235], r2 = 125, O1 = [408.3, 235], r1 = 83.3, P = [325, 235];
      let s = '';
      s += `<g${at({ dk: 2, du: 3 })}><g class="spin" style="transform-origin:${O2[0]}px ${O2[1]}px;animation-duration:15s">${gearBody(O2[0], O2[1], r2, 24, 0)}</g></g>`;
      s += `<g${at({ dk: 3, du: 4 })}><g class="spin ccw" style="transform-origin:${O1[0]}px ${O1[1]}px;animation-duration:10s">${gearBody(O1[0], O1[1], r1, 16, 11.25)}</g></g>`;
      s += `<circle cx="${O2[0]}" cy="${O2[1]}" r="${r2}" class="dsh"/><circle cx="${O1[0]}" cy="${O1[1]}" r="${r1}" class="dsh"/>`;
      s += D.fixed(O2[0], O2[1]) + D.fixed(O1[0], O1[1]);
      const [q2x, q2y] = pol(O2[0], O2[1], r2, 145), [q1x, q1y] = pol(O1[0], O1[1], r1, 35);
      s += D.ln(O2[0], O2[1], q2x, q2y, 'ln') + D.ln(O1[0], O1[1], q1x, q1y, 'ln');
      s += D.txt(132, 196, 'r_2') + D.txt(452, 200, 'r_1');
      s += `<text x="200" y="168" class="pt rm" text-anchor="middle">II</text><text x="408" y="182" class="pt rm" text-anchor="middle">I</text>`;
      s += D.txt(178, 268, 'O_2') + D.txt(386, 268, 'O_1');
      s += D.couple(O1[0], O1[1], r1 + 24, false, 'M_1', { a1: 8, a2: 112, lp: [496, 118] });
      s += D.couple(O2[0], O2[1], r2 + 20, false, 'M_2', { a1: 62, a2: 168, c: 'u', u: 4, lp: [118, 92] });
      // 第 1 步：啮合线
      const [l1, l2] = pol(P[0], P[1], 180, 250), [l3, l4] = pol(P[0], P[1], 180, 70);
      s += D.ln(l1, l2, l3, l4, 'dsh h', { s: 1 }) + D.ln(325, 70, 325, 400, 'dsh', { s: 1 });
      s += D.arc(P[0], P[1], 72, 70, 90, 'θ', { s: 1, lo: 14 });
      s += D.note(388, 60, '啮合线', { s: 1, a: 'start' }) + D.note(316, 78, '公切线', { s: 1, a: 'end' });
      s += `<circle cx="${P[0]}" cy="${P[1]}" r="3.5" class="kdot"${at({ s: 1 })}/>`;
      // 第 2 步：轮 I
      const T1 = [334.75, 208.2], T2 = [310.4, 275.2];
      s += D.af(P[0], P[1], 80, 70, { c: 'u', s: 2, u: 4, l: 'F_n', lp: [372, 166] });
      s += D.af(O1[0], O1[1], 80, 250, { c: 'u', s: 2, u: 4, g: 6, l: 'F_{O1}', lp: [362, 334] });
      s += D.ln(O1[0], O1[1], T1[0], T1[1], 'dsh r', { s: 2, u: 3 }) + D.rt(T1[0], T1[1], 340, 70, 9, { s: 2, u: 3 });
      s += D.txt(372, 214, 'r_1cosθ', 'pt', { s: 2, u: 3, a: 'start' });
      // 第 3 步：轮 II
      s += D.af(P[0], P[1], 80, 250, { c: 'u', s: 3, u: 4, l: 'F_n′', lp: [276, 322] });
      s += D.af(O2[0], O2[1], 80, 70, { c: 'u', s: 3, u: 4, g: 6, l: 'F_{O2}', lp: [252, 148] });
      s += D.ln(O2[0], O2[1], T2[0], T2[1], 'dsh r', { s: 3, u: 4 }) + D.rt(T2[0], T2[1], 70, 160, 9, { s: 3, u: 4 });
      s += D.txt(226, 300, 'r_2cosθ', 'pt', { s: 3, u: 4, a: 'end' });
      // 第 4 步：结果
      s += D.af(P[0], P[1], 80, 70, { c: 'r', s: 4, l: 'F_n', lp: [372, 166] });
      s += D.af(P[0], P[1], 80, 250, { c: 'r', s: 4, l: 'F_n′', lp: [276, 322] });
      s += D.af(O1[0], O1[1], 80, 250, { c: 'r', s: 4, g: 6, l: 'F_{O1}', lp: [362, 334] });
      s += D.af(O2[0], O2[1], 80, 70, { c: 'r', s: 4, g: 6, l: 'F_{O2}', lp: [252, 148] });
      s += D.couple(O2[0], O2[1], r2 + 20, false, 'M_2', { a1: 62, a2: 168, c: 'r', s: 4, lp: [118, 92] });
      return s;
    },
    steps: [
      ['读图', '轮 I 半径 $r_1$，受主动力偶 $M_1$（逆时针）；轮 II 半径 $r_2$，受阻力偶 $M_2$。两轮匀速转动，处于平衡。'],
      ['齿面压力沿啮合线', '两齿间的压力沿啮合线，啮合线与两轮公切线的夹角为压力角 θ。'],
      ['取轮 I', '轮 I 受 $M_1$、齿面压力 $F_n$ 和轴承力 $F_{O1}$。$F_{O1}$ 与 $F_n$ 组成力偶，力偶臂为 $O_1$ 到啮合线的距离 $r_1cosθ$：$$ΣM=0：M_1-F_n·r_1cosθ=0$$$$F_n=F_{O1}=#frac{M_1}{r_1cosθ}$$'],
      ['取轮 II', '$F′_n$ 与 $F_n$ 等值反向，$F_{O2}$ 与 $F′_n$ 组成力偶，力偶臂 $r_2cosθ$：$$ΣM=0：F′_n·r_2cosθ-M_2=0$$$$M_2=#frac{r_2}{r_1}M_1，F_{O2}=#frac{M_1}{r_1cosθ}$$'],
      ['结果', '$$M_2=#frac{r_2}{r_1}M_1，F_{O1}=F_{O2}=#frac{M_1}{r_1cosθ}$$两轴承力均沿啮合线，$F_{O1}$ 指向左下，$F_{O2}$ 指向右上。']
    ]
  }],
  write: [
    ['解：(1) 取轮 I 为研究对象。齿面压力 $F_n$ 沿啮合线，与公切线成 θ 角。力偶只能由力偶平衡，$F_{O1}$ 与 $F_n$ 组成力偶。'],
    '$ΣM=0：M_1-F_n·r_1cosθ=0 ⇒ F_n=F_{O1}=#frac{M_1}{r_1cosθ}$',
    ['(2) 取轮 II 为研究对象。$F_n′=F_n$，$F_{O2}$ 与 $F_n′$ 组成力偶。'],
    '$ΣM=0：F_n′·r_2cosθ-M_2=0 ⇒ M_2=#frac{r_2}{r_1}M_1$',
    '$F_{O2}=F_n′=#frac{M_1}{r_1cosθ}$',
    ['答：$M_2=#frac{r_2}{r_1}M_1$；$F_{O1}=F_{O2}=#frac{M_1}{r_1cosθ}$，方向沿啮合线，分别与各轮所受齿面压力反向。']
  ],
  ans: '$M_2=#frac{r_2}{r_1}M_1$；$F_{O1}=F_{O2}=#frac{M_1}{r_1cosθ}$，沿啮合线方向（与公切线成 θ 角）。',
  pit: ['力偶臂是轴心到啮合线的垂直距离 rcosθ，不是半径 r。', '轴承力与齿面压力组成力偶，方向沿啮合线。']
});

/* ---------- 第 10 题 ---------- */
reg({
  id: 'p36-10', nav: '36·10', short: '曲柄滑块机构',
  tag: 'P36 · 第 10 题 · 平面力偶系 · 图 1-3-21',
  title: '曲柄滑块机构平衡，求曲柄上的力偶矩 M',
  orig: '曲柄滑块机构在图 1-3-21 所示位置处于平衡状态。已知 F = 100 kN，曲柄 AB = r = 1 m。试求作用于曲柄 AB 上的力偶矩 M 的大小。',
  given: 'F = 100 kN（水平向左推滑块）；AB = r = 1 m；AB 与水平成 45°，BC 与水平成 30°',
  ask: '曲柄 AB 上的力偶矩 M',
  sum: ['曲柄上的力偶矩 M', 'M ≈ 111.5 kN·m（顺时针）'],
  variants: [{
    svg() {
      const A = [110, 380], B = [251.4, 238.6], C = [496.3, 380], Fp = [206.6, 212.7];
      let s = '';
      s += D.ln(A[0], A[1], C[0], C[1], 'dsh');
      s += D.hatch(430, 352, 578, 352, -1) + D.hatch(430, 408, 578, 408, 1);
      s += `<rect x="468" y="358" width="56" height="44" class="body"/>`;
      s += D.rod([A, B], { hk: '3' }) + D.rod([B, C], { hk: '1' });
      s += D.fixed(A[0], A[1]) + D.pin(B[0], B[1]) + D.pin(C[0], C[1]);
      s += D.arrow(608, 380, 530, 380, { l: 'F', lp: [586, 368], v: '100 kN', vp: [574, 398] });
      s += D.arc(A[0], A[1], 50, 0, 45, '45°', { lo: 16 });
      s += D.arc(C[0], C[1], 66, 150, 180, '30°', { lo: 16 });
      s += D.couple(180.7, 309.3, 22, true, 'M', { lp: [218, 300], u: 5 });
      s += D.txt(90, 400, 'A') + D.txt(252, 222, 'B') + D.txt(508, 396, 'C');
      s += D.note(220, 342, 'AB = r = 1 m', { a: 'start' });
      // 第 2 步：滑块
      s += D.af(C[0], C[1], 52, 90, { c: 'u', s: 2, u: 5, g: 6, l: 'F_N', lp: [516, 330], la: 'start' });
      s += D.ai(C[0], C[1], 70, -30, { c: 'u', s: 2, u: 5, l: 'F_{BC}', lp: [420, 330] });
      // 第 3 步：曲柄
      s += D.af(B[0], B[1], 70, 150, { c: 'u', s: 3, u: 5, g: 6, l: 'F_B', lp: [172, 190] });
      s += D.ai(A[0], A[1], 64, 330, { c: 'u', s: 3, u: 5, l: 'F_A', lp: [36, 332] });
      // 第 4 步：力偶臂
      const [ex, ey] = pol(B[0], B[1], 88, 150);
      s += D.ln(B[0], B[1], ex, ey, 'dsh', { s: 4 });
      s += D.ln(A[0], A[1], Fp[0], Fp[1], 'dsh r', { s: 4 });
      s += D.rt(Fp[0], Fp[1], 240, 330, 10, { s: 4 });
      s += D.txt(136, 286, 'd', 'pt', { s: 4 });
      s += D.arc(B[0], B[1], 30, 150, 225, '75°', { s: 4, lo: 14 });
      // 第 5 步：结果
      s += D.couple(180.7, 309.3, 22, true, 'M', { c: 'r', s: 5, lp: [218, 300] });
      s += D.txt(330, 446, 'M = F_{BC} · d ≈ 115.5 × 0.966 ≈ 111.5 kN·m', 'big', { s: 5 });
      return s;
    },
    steps: [
      ['读图', '曲柄 AB 绕固定铰 A 转动，连杆 BC 连接滑块 C，滑块在水平导轨内滑动。F = 100 kN 水平向左作用于滑块。AB 与水平线成 45°，BC 与水平线成 30°，AB = r = 1 m。'],
      ['判断二力杆', '连杆 BC 两端铰接、中间无载荷，为二力杆。先由滑块求连杆力，再由曲柄的力偶平衡求 M。'],
      ['取滑块 C', '滑块受 F、导轨约束力 $F_N$（铅直）和连杆力 $F_{BC}$（沿 BC）：$$ΣF_x=0：F_{BC}cos30°-F=0$$$$F_{BC}=#frac{100}{0.866}=115.5 #t{kN}$$BC 受压。'],
      ['取曲柄 AB', '曲柄受力偶 M、连杆在 B 处的力 $F_B$（115.5 kN，沿 CB）和 A 处的力 $F_A$。$F_A$ 与 $F_B$ 平行、等值、反向，组成力偶。'],
      ['求力偶臂 d', 'd 为 A 点到 CB 延长线的垂直距离。三角形 ABC 中 B 处内角为 105°，BA 与 CB 延长线夹角为 75°：$$d=r·sin75°=0.966 #t{m}$$'],
      ['列平衡方程', '$$ΣM=0：M-F_B·d=0$$$$M=115.5*0.966≈111.5 #t{kN·m}$$（顺时针）']
    ]
  }],
  write: [
    ['解：连杆 BC 为二力杆。'],
    ['(1) 取滑块 C 为研究对象：'],
    '$ΣF_x=0：F_{BC}cos30°-F=0 ⇒ F_{BC}=#frac{F}{cos30°}=#frac{100}{0.866}=115.5 #t{kN}$',
    ['(2) 取曲柄 AB 为研究对象。力偶只能由力偶平衡，$F_A$ 与 $F_B$ 组成力偶，$F_B=F_{BC}$ = 115.5 kN。力偶臂：'],
    '$d=AB·sin(45°+30°)=1*sin75°=0.966 #t{m}$',
    '$ΣM=0：M-F_B·d=0 ⇒ M=115.5*0.966≈111.5 #t{kN·m}$',
    ['答：作用于曲柄 AB 上的力偶矩 M ≈ 111.5 kN·m，顺时针。']
  ],
  ans: '$M=#frac{F·r·sin75°}{cos30°}≈111.5 #t{kN·m}$，顺时针。',
  pit: ['先取滑块：水平方向只有 F 和连杆力，一个方程可求连杆力。', '力偶臂是 A 到 CB 延长线的距离，不是 AB 的长度。']
});
