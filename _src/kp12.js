/* ================= 任务一、任务二的知识点（带交互图） ================= */
// 交互图共用：屏幕坐标 → SVG 坐标；拖动 data-h 的把手
function svgPt(svg, e) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; }
function dragH(svg, onMove, onEnd) {
  svg.addEventListener('pointerdown', e => {
    const h = e.target.closest('[data-h]'); if (!h) return;
    e.preventDefault();
    const i = +h.dataset.h;
    svg.classList.add('dragging');
    const mv = ev => onMove(i, svgPt(svg, ev));
    const up = () => { svg.classList.remove('dragging'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); onEnd && onEnd(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
}
const hdl = (x, y, i) => `<g data-h="${i}" class="hdl"><circle cx="${f(x)}" cy="${f(y)}" r="16" class="hdlz"/><circle cx="${f(x)}" cy="${f(y)}" r="5" class="hdld"/></g>`;
const len = v => Math.hypot(v[0], v[1]);
const angOf = v => { let a = Math.atan2(-v[1], v[0]) / RAD; return a < 0 ? a + 360 : a; };
const wbox = (svg, bar, ro) => `<div class="wg">${svg}${bar ? `<div class="wbar">${bar}</div>` : ''}${ro ? '<div class="readout wro"></div>' : ''}</div>`;
const SUBS = ['₁', '₂', '₃', '₄'];

/* ---------- 任务二 平面汇交力系 ---------- */
kp({
  id: 't12-a', task: 't12', title: '平面汇交力系',
  sum: '各力作用线在同一平面内且汇交于一点。',
  how: '判断：延长各力作用线，看是否交于一点。',
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 0 400 230"></svg>', '<button class="btn pri">沿作用线滑到交点</button>');
    const svg = el.querySelector('svg'), btn = el.querySelector('button');
    const A = [210, 125], F = [[20, -90], [150, 40], [262, -100]];
    let s = '<path d="M92,58 L238,16 L305,105 L252,206 L104,192 Z" class="body"/>';
    F.forEach(([d]) => { const [x1, y1] = pol(...A, 160, d), [x2, y2] = pol(...A, 160, d + 180); s += D.ln(x1, y1, x2, y2, 'dsh'); });
    F.forEach(([d, t], i) => {
      const [px, py] = pol(...A, t, d);
      s += `<g class="slide" style="--tx:${f(A[0] - px)}px;--ty:${f(A[1] - py)}px">${D.af(px, py, 62, d, { g: 0, l: 'F_' + (i + 1) })}</g>`;
    });
    s += `<circle cx="${A[0]}" cy="${A[1]}" r="4.5" class="kdot"/>` + D.txt(A[0] + 2, A[1] + 26, 'A');
    svg.innerHTML = s;
    btn.onclick = () => { const on = svg.classList.toggle('slid'); btn.textContent = on ? '放回原处' : '沿作用线滑到交点'; };
  }
});

// 拖动三个力的通用图：mode 'chain' 首尾相接 / 'proj' 投影求和 / 'close' 封闭
function forceToy(el, mode) {
  const bars = {
    chain: '<button class="btn pri" data-a="chain">首尾相接</button><button class="btn" data-a="order">换个顺序</button>',
    proj: '',
    close: '<button class="btn pri" data-a="fill">补上缺口</button>'
  };
  el.innerHTML = wbox(`<svg class="dg drag" viewBox="0 0 460 ${mode === 'proj' ? 360 : 300}"></svg>`, bars[mode], 1);
  const svg = el.querySelector('svg'), ro = el.querySelector('.wro');
  const O = mode === 'proj' ? [230, 170] : mode === 'close' ? [110, 220] : [120, 110], H = mode === 'proj' ? 360 : 300;
  const V = mode === 'close' ? [[120, -90], [110, 60], [-120, 40]] : [[110, -70], [70, 40], [-30, 75]];
  let chain = mode === 'close', order = [0, 1, 2];
  const sum = () => V.reduce((a, v) => [a[0] + v[0], a[1] + v[1]], [0, 0]);
  const draw = () => {
    let s = '';
    const R = sum(), r = len(R);
    if (mode === 'proj') {
      s += D.arrow(30, O[1], 440, O[1], { c: 'ax', h: 10, w: 4, l: 'x', lp: [450, O[1] + 5] }) + D.arrow(O[0], 340, O[0], 12, { c: 'ax', h: 10, w: 4, l: 'y', lp: [O[0] + 12, 20] });
      // x 方向投影一段接一段排在下面，y 方向排在左边
      let x = O[0], y = O[1];
      V.forEach((v, i) => {
        s += D.ln(O[0] + v[0], O[1] + v[1], O[0] + v[0], 318 - i * 12, 'dsh');
        if (Math.abs(v[0]) > 4) s += D.arrow(x, 318 - i * 12, x + v[0], 318 - i * 12, { c: 'g', h: 8, w: 3.5 });
        x += v[0];
        if (Math.abs(v[1]) > 4) s += D.arrow(28 + i * 12, y, 28 + i * 12, y + v[1], { c: 'g', h: 8, w: 3.5 });
        y += v[1];
      });
      if (Math.abs(R[0]) > 4) s += D.arrow(O[0], 346, O[0] + R[0], 346, { c: 'r', h: 9, w: 4, l: 'F_{Rx}', lp: [O[0] + R[0] + (R[0] > 0 ? 26 : -26), 351] });
      if (Math.abs(R[1]) > 4) s += D.arrow(64, O[1], 64, O[1] + R[1], { c: 'r', h: 9, w: 4, l: 'F_{Ry}', lp: [86, O[1] + R[1] + (R[1] > 0 ? 10 : -6)] });
      s += D.arrow(...O, O[0] + R[0], O[1] + R[1], { c: 'r', dash: 1, l: 'F_R' });
      V.forEach((v, i) => { s += D.arrow(...O, O[0] + v[0], O[1] + v[1], { l: 'F_' + (i + 1) }); });
      V.forEach((v, i) => { s += hdl(O[0] + v[0], O[1] + v[1], i); });
      svg.innerHTML = s;
      const n = v => (v / 10).toFixed(1);
      ro.innerHTML = T(`投影（1 格 = 10 N，向右、向上为正）：<br>$F_{1x}+F_{2x}+F_{3x}$ = ${V.map(v => n(v[0])).join(' + ').replace(/\+ -/g, '− ')} = <b>${n(R[0])}</b> = $F_{Rx}$<br>$F_{1y}+F_{2y}+F_{3y}$ = ${V.map(v => n(-v[1])).join(' + ').replace(/\+ -/g, '− ')} = <b>${n(-R[1])}</b> = $F_{Ry}$`);
      return;
    }
    // 先画合力（首尾相接时出现），再画各力
    let off = [0, 0];
    const offs = [];
    order.forEach(i => { offs[i] = chain ? off.slice() : [0, 0]; off = [off[0] + V[i][0], off[1] + V[i][1]]; });
    const closed = mode === 'close' && r < 7;
    if (chain && r > 4) s += D.arrow(...O, O[0] + R[0], O[1] + R[1], { c: 'r', l: mode === 'close' ? '缺口' : 'F_R', lp: [O[0] + R[0] / 2 + (R[1] > 0 ? 18 : -18), O[1] + R[1] / 2 + 18] });
    V.forEach((v, i) => {
      const [ox, oy] = offs[i];
      s += `<g class="mv" style="transform:translate(${f(ox)}px,${f(oy)}px)">${D.arrow(...O, O[0] + v[0], O[1] + v[1], { c: closed ? 'r' : 'k', l: 'F_' + (i + 1), lp: [O[0] + v[0] * 0.55 + (v[1] > 0 ? 16 : -16) * (v[0] >= 0 ? 1 : -1), O[1] + v[1] * 0.55 - 10] })}</g>`;
    });
    V.forEach((v, i) => { s += hdl(O[0] + offs[i][0] + v[0], O[1] + offs[i][1] + v[1], i); });
    s += `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>`;
    svg.innerHTML = s;
    const val = (r / 10).toFixed(1);
    if (mode === 'chain') ro.innerHTML = chain ? T(`顺序：${order.map(i => '$F_' + (i + 1) + '$').join(' → ')}，合力 $F_R$ = <b>${val}</b>（1 格 = 10 N）`) : '';
    else ro.innerHTML = closed ? T('力多边形自行封闭，合力为零，三力平衡。') : T(`力多边形不封闭，封闭边即合力：$F_R$ = <b>${val}</b>`);
  };
  dragH(svg, (i, p) => {
    const o = mode === 'proj' || !chain ? [0, 0] : (() => { let a = [0, 0]; for (const j of order) { if (j === i) break; a = [a[0] + V[j][0], a[1] + V[j][1]]; } return a; })();
    p = [Math.max(12, Math.min(448, p[0])), Math.max(12, Math.min(H - 12, p[1]))];
    V[i] = [p[0] - O[0] - o[0], p[1] - O[1] - o[1]];
    if (mode === 'close') { const R = sum(); if (len(R) < 9) { V[i][0] -= R[0]; V[i][1] -= R[1]; } }
    svg.classList.add('instant'); draw();
  }, () => svg.classList.remove('instant'));
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'chain') { chain = !chain; b.textContent = chain ? '回到同一点' : '首尾相接'; }
    if (a === 'order') { if (!chain) { chain = true; el.querySelector('[data-a=chain]').textContent = '回到同一点'; } order = order.slice(1).concat(order[0]); }
    if (a === 'fill') { const R = sum(); V[2] = [V[2][0] - R[0], V[2][1] - R[1]]; }
    svg.classList.remove('instant'); draw();
  });
  draw();
}

kp({
  id: 't12-b', task: 't12', title: '力多边形法则（几何法求合力）',
  sum: '各力首尾相接，由起点指向终点的封闭边即合力。',
  how: '作图顺序可任意，合力不变。',
  body: '<p>$$F_R=F_1+F_2+…+F_n=ΣF$$（矢量和）。由起点指向终点的边称为力多边形的封闭边。</p>',
  w: el => forceToy(el, 'chain')
});
kp({
  id: 't12-c', task: 't12', title: '力的投影',
  sum: '投影 = 力的大小 × 力与轴正向夹角的余弦，是代数量。',
  how: '计算：大小 = F × 与该轴所夹锐角的余弦；指向与轴正向一致取正。',
  body: '<p>$$F_x=Fcosα，F_y=Fsinα$$α 为力与 x 轴正向的夹角。</p>',
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 0 400 290"></svg>', '<label><span>力与 x 轴正向的夹角 α</span><span class="v"></span></label><input type="range" min="0" max="359" step="1" value="35">', 1);
    const svg = el.querySelector('svg'), inp = el.querySelector('input'), ro = el.querySelector('.wro');
    const draw = () => {
      const a = +inp.value, O = [200, 145], L = 115, c = Math.cos(a * RAD), sn = Math.sin(a * RAD), [tx, ty] = pol(...O, L, a);
      el.querySelector('.v').textContent = a + '°';
      let s = D.arrow(20, O[1], 385, O[1], { c: 'ax', h: 10, w: 4, l: 'x', lp: [392, O[1] + 18] }) + D.arrow(O[0], 280, O[0], 10, { c: 'ax', h: 10, w: 4, l: 'y', lp: [O[0] + 14, 18] });
      s += D.ln(tx, ty, tx, O[1], 'dsh') + D.ln(tx, ty, O[0], ty, 'dsh');
      if (Math.abs(L * c) > 14) s += D.arrow(...O, tx, O[1], { c: 'r', l: 'F_x', lp: [(O[0] + tx) / 2, O[1] + (sn > 0 ? 26 : -12)] });
      if (Math.abs(L * sn) > 14) s += D.arrow(...O, O[0], ty, { c: 'r', l: 'F_y', lp: [O[0] + (c > 0 ? -24 : 24), (O[1] + ty) / 2 + 5] });
      s += D.arrow(...O, tx, ty, { l: 'F', lp: [tx + 14 * c, ty - 14 * sn + 5] });
      if (a > 4) s += D.arc(...O, 34, 0, a, 'α', { lo: 12 });
      svg.innerHTML = s;
      const sg = v => (v >= 0 ? '' : '−') + Math.abs(100 * v).toFixed(1);
      ro.innerHTML = T(`设 F = 100 N：$F_x=Fcosα$ = <b>${sg(c)} N</b>，$F_y=Fsinα$ = <b>${sg(sn)} N</b>`);
    };
    inp.oninput = draw; draw();
  }
});
kp({
  id: 't12-d', task: 't12', title: '合力投影定理（解析法求合力）',
  sum: '合力在某轴上的投影，等于各分力在该轴上投影的代数和。',
  how: '$F_R=#sqrt{(ΣF_x)^2+(ΣF_y)^2}$，指向由 $ΣF_x$、$ΣF_y$ 的正负确定。',
  body: '<p>图中灰色箭头为各分力的投影，依次相接后总长等于合力的投影（绿色）。</p>',
  w: el => forceToy(el, 'proj')
});
kp({
  id: 't12-e', task: 't12', title: '平衡的几何条件：力多边形自行封闭',
  sum: '汇交力系平衡的充要条件：力多边形自行封闭。',
  how: '三力平衡时为封闭三角形，可用三角关系求解。',
  w: el => forceToy(el, 'close')
});
kp({
  id: 't12-f', task: 't12', title: '平衡方程 ΣFx = 0，ΣFy = 0',
  sum: '$ΣF_x=0$，$ΣF_y=0$，可解两个未知量。',
  how: '选轴：坐标轴垂直于某未知力，该力不出现在此方程中。',
  body: '<p>圆环挂重物 W = 100 N，两绳拉力 $T_1$、$T_2$ 未知。坐标轴转到与某个未知力垂直时，该项从方程中消失；解得的 $T_1$、$T_2$ 与坐标轴的选取无关。</p>',
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 0 440 270"></svg>', '<label><span>x 轴转过的角度</span><span class="v"></span></label><input type="range" min="0" max="179" step="1" value="0"><div class="wbtns"><button class="btn" data-p="0">水平、竖直</button><button class="btn" data-p="135">x 轴垂直于 T₂</button><button class="btn" data-p="150">y 轴垂直于 T₁</button></div>', 1);
    const svg = el.querySelector('svg'), inp = el.querySelector('input'), ro = el.querySelector('.wro');
    const O = [220, 150], d1 = 150, d2 = 45, T1 = 73.2, T2 = 89.7;
    const draw = () => {
      const p = +inp.value;
      el.querySelector('.v').textContent = p + '°';
      let s = D.hatch(60, 20, 380, 20, -1);
      const [a1, b1] = pol(...O, 150, d1), [a2, b2] = pol(...O, 150, d2);
      s += D.ln(...O, a1, Math.max(20, b1), 'rope') + D.ln(...O, a2, Math.max(20, b2), 'rope');
      s += D.ln(O[0], O[1], O[0], 205, 'rope') + '<rect x="200" y="205" width="40" height="30" class="body"/>';
      const ax = (d, l) => { const [x1, y1] = pol(...O, 120, d), [x0, y0] = pol(...O, 120, d + 180); return D.arrow(x0, y0, x1, y1, { c: 'ax', h: 10, w: 4, l, lp: pol(...O, 134, d).map((v, k) => v + (k ? 5 : 0)) }); };
      s += ax(p, 'x′') + ax(p + 90, 'y′');
      s += D.af(...O, 72, d1, { c: 'u', g: 6, l: 'T_1' }) + D.af(...O, 72, d2, { c: 'u', g: 6, l: 'T_2' }) + D.af(...O, 60, 270, { g: 6, l: 'W', lp: [O[0] + 22, O[1] + 58] });
      s += `<circle cx="${O[0]}" cy="${O[1]}" r="6" class="pinc"/>`;
      svg.innerHTML = s;
      const term = (c, name) => Math.abs(c) < 0.015 ? `<span class="gone">+ 0·${name}</span>` : `${c < 0 ? '− ' : '+ '}${Math.abs(c).toFixed(3)}${name}`;
      const eq = ph => { const a = Math.cos((d1 - ph) * RAD), b = Math.cos((d2 - ph) * RAD), w = Math.cos((270 - ph) * RAD) * 100; return `${term(a, '$T_1$')} ${term(b, '$T_2$')} ${w < -0.05 ? '− ' + Math.abs(w).toFixed(1) : w > 0.05 ? '+ ' + w.toFixed(1) : ''} = 0`.replace(/^\+ /, ''); };
      const one = [p, p + 90].some(ph => Math.abs(Math.cos((d1 - ph) * RAD)) < 0.015 || Math.abs(Math.cos((d2 - ph) * RAD)) < 0.015);
      ro.innerHTML = T(`$ΣF_{x′}=0$：${eq(p)}<br>$ΣF_{y′}=0$：${eq(p + 90)}<br>${one ? '<b>有一个方程只含一个未知量。</b>' : '两个方程均含 $T_1$、$T_2$，需联立求解。'} 解得 $T_1$ = 73.2 N，$T_2$ = 89.7 N。`);
    };
    inp.oninput = draw;
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { inp.value = b.dataset.p; draw(); });
    draw();
  }
});
kp({
  id: 't12-g', task: 't12', title: '解析法解题步骤',
  sum: '选研究对象 → 画受力图 → 列方程求解 → 由正负定指向。',
  how: '研究对象上的未知量不超过两个。',
  body: '<ol class="four"><li><b>选研究对象</b>：取同时受已知力和待求力作用的物体或结点，未知量不超过两个。</li><li><b>画受力图</b>：解除约束，按约束类型画出约束力；先判断二力构件。</li><li><b>列方程求解</b>：坐标轴尽量垂直于未知力，先列只含一个未知量的方程。</li><li><b>判断指向</b>：解得负值表示实际指向与假设相反，大小取绝对值。</li></ol>'
});
