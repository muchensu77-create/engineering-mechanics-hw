/* ================= 模块三 任务二 动量定理：知识点、例题、作业 ================= */
(() => {
taskDesc('t32', '质点系动量的变化与外力冲量的关系。内力不改变质点系的动量和质心运动；外力主矢为零（或某轴投影为零）时，动量守恒、质心运动守恒。');

const dot = (x, y, r = 5, o) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="kdot"${at(o)}/>`;
const rect = (x, y, w, h, o) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" class="body"${at(o)}/>`;
const circ = (x, y, r, cls = 'body', o) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" class="${cls}"${at(o)}/>`;
const poly = (pts, cls = 'body', o) => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" class="${cls}"${at(o)}/>`;
const path = (pts, cls = 'trace', o) => pts.length > 1 ? `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ',' + f(p[1])).join(' ')}" class="${cls}"${at(o)}/>` : '';
const arr = (x, y, len, deg, o = {}) => Math.abs(len) > 3 ? D.af(x, y, Math.abs(len), len < 0 ? deg + 180 : deg, o) : '';
const ground = (x1, x2, y, o) => D.hatch(x1, y, x2, y, 1, o);
const sgn = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
const PLAY = '<button class="btn wplay">播放</button>';
const man = (x, y, o) => D.g(circ(x, y - 50, 8) + path([[x, y - 42], [x, y - 18]], 'rope') + path([[x - 9, y], [x, y - 18], [x + 9, y]], 'rope') + path([[x - 10, y - 26], [x, y - 36], [x + 10, y - 26]], 'rope'), o);
const waves = (x1, x2, y) => [0, 1, 2].map(i => D.ln(x1 + i * 14, y + i * 14, x2 - i * 20, y + i * 14, 'dsh')).join('');
function caseW(el, vb, labels, draw, dt, tmax) {
  el.innerHTML = wbox(`<svg class="dg" viewBox="${vb}"></svg>`, labels.map((t, i) => `<button class="btn" data-k="${i}">${t}</button>`).join('') + PLAY, 1);
  const svg = el.querySelector('svg'), ro = el.querySelector('.wro'), pb = el.querySelector('.wplay');
  let k = 0, t = 0, raf = 0;
  const show = () => { const r = draw(k, t); svg.innerHTML = r[0]; ro.innerHTML = T(r[1] || ''); markSy(ro); el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', +b.dataset.k === k)); };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; t = 0; show(); });
  const tick = () => { if (!el.isConnected) return; t += dt; if (t > tmax) t = 0; show(); raf = requestAnimationFrame(tick); };
  pb.onclick = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; pb.textContent = '播放'; } else { pb.textContent = '暂停'; raf = requestAnimationFrame(tick); } };
  show();
}
// 人船：人相对船走 u（0～1），船长 l 像素，m1:m2 质量比
function boatSvg(u, o) {
  const { m1, m2, l, x0, y } = Object.assign({ m1: 3, m2: 1, l: 220, x0: 300, y: 200 }, o || {}), s = m2 * l * u / (m1 + m2), bx = x0 + s, xp = bx + l / 2 - l * u;
  const xc = (m1 * bx + m2 * xp) / (m1 + m2);
  return { s, bx, xp, xc, svg: waves(bx - 150, bx + 150, y + 16) + poly([[bx - l / 2 - 14, y], [bx + l / 2 + 14, y], [bx + l / 2 - 6, y + 24], [bx - l / 2 + 6, y + 24]]) + man(xp, y) };
}
// 炮弹爆炸：t 秒，O 原点，k 像素/米
const BM = { te: 1, v: [12, 14], m: [1, 1, 2], u: [[6, 4], [-6, 4], [0, -4]], tmax: 2.38 };
function boomSvg(t, O, k) {
  const C = tt => [BM.v[0] * tt, BM.v[1] * tt - 4.9 * tt * tt], X = q => [O[0] + k * q[0], O[1] - k * q[1]], pts = [];
  for (let i = 0; i <= 40; i++) pts.push(X(C(2 * BM.v[1] / 9.8 * i / 40)));
  let s = ground(O[0] - 20, O[0] + 400, O[1]) + path(pts, 'trace');
  const c = C(t);
  if (t < BM.te) s += circ(...X(c), 7);
  else BM.u.forEach((u, i) => { const q = [c[0] + u[0] * (t - BM.te), c[1] + u[1] * (t - BM.te)]; s += circ(...X(q), 3 + 2 * BM.m[i]); });
  const P = X(c);
  return s + `<circle cx="${f(P[0])}" cy="${f(P[1])}" r="9" class="focus"/>` + D.txt(P[0] + 14, P[1] - 12, 'C') + D.af(...P, 34, 270, { g: 10, l: 'mg', lp: [P[0] + 24, P[1] + 44] });
}

/* ---------- 知识点 ---------- */
kp({
  id: 't32-1', task: 't32', title: '动量',
  sum: '质点的动量 mv，矢量，方向与速度相同，单位 kg·m/s。质点系的动量 $p=Σm_iv_i=mv_C$，等于质点系总质量与质心速度的乘积。',
  how: '刚体的动量直接用质心速度算；刚体系统的动量为各刚体动量的矢量和。质心不动的刚体动量为零。',
  w(el) {
    caseW(el, '0 0 440 380', ['绕端点转动的均质杆', '纯滚动的均质圆轮', '绕中心转动的均质圆轮'], (k, t) => {
      let s = '';
      if (k === 0) {
        const O = [220, 190], L = 170, a = 270 + 360 * t, E = pol(...O, L, a), C = pol(...O, L / 2, a);
        s += D.rod([O, E]) + D.pin(...O) + D.txt(O[0] - 14, O[1] - 10, 'O');
        for (let i = 1; i <= 5; i++) { const q = pol(...O, L * i / 5, a); s += D.af(...q, 12 * i, a + 90, { c: 'g', h: 8, w: 3.5 }); }
        s += D.af(...C, 56, a + 90, { c: 'r', g: 0, l: 'p' }) + dot(...C, 5) + D.txt(...pol(...C, 18, a + 200), 'C');
        return [s, '各点速度沿杆线性分布，质心 C 在中点：$v_C=#frac{lω}{2}$，$p=mv_C=#frac{mlω}{2}$，方向垂直于杆。'];
      }
      if (k === 1) {
        const R = 50, y = 300, x = 70 + 300 * t, ang = -x / R / RAD;
        s += ground(20, 430, y) + circ(x, y - R, R);
        for (let i = 0; i < 3; i++) s += D.ln(x, y - R, ...pol(x, y - R, R, ang + 120 * i), 'ln');
        s += D.af(x, y - R, 60, 0, { c: 'r', g: 0, l: 'p' }) + dot(x, y - R, 5) + D.txt(x - 4, y - R + 22, 'C');
        return [s, '质心 C 的速度为轮心速度 $v_C$：$p=mv_C$，方向与 $v_C$ 相同。'];
      }
      const O = [220, 190], R = 110, a0 = 360 * t;
      s += circ(...O, R);
      for (let i = 0; i < 3; i++) s += D.ln(...O, ...pol(...O, R, a0 + 120 * i), 'ln');
      for (let i = 0; i < 8; i++) { const q = pol(...O, R - 10, a0 + 45 * i); s += D.af(...q, 26, a0 + 45 * i + 90, { c: 'g', h: 8, w: 3.5 }); }
      s += D.pin(...O) + D.txt(O[0] + 4, O[1] + 24, 'C');
      return [s, '质心 C 不动，$v_C=0$：<b>p = 0</b>。对称位置上质点的动量等值反向，互相抵消。'];
    }, 0.004, 1);
  }
});
kp({
  id: 't32-2', task: 't32', title: '冲量',
  sum: '力在一段时间内的累积效应。常力的冲量 $I=Ft$，变力的冲量 $I=∫_0^tFdt$；矢量，单位 N·s。',
  how: '冲量等于 F–t 曲线下的面积；合力的冲量等于各分力冲量的矢量和。',
  w(el) {
    caseW(el, '0 0 440 260', ['常力', '变力'], (k, t) => {
      const O = [60, 220], sx = 80, sy = 14, Tt = 4 * t, F = u => k ? 10 * Math.sin(Math.PI * u / 4) : 10, pts = [], area = [O];
      for (let i = 0; i <= 40; i++) { const u = 4 * i / 40; pts.push([O[0] + sx * u, O[1] - sy * F(u)]); }
      for (let i = 0; i <= 40; i++) { const u = Tt * i / 40; area.push([O[0] + sx * u, O[1] - sy * F(u)]); }
      area.push([O[0] + sx * Tt, O[1]]);
      let s = poly(area, 'wedge') + D.arrow(O[0], O[1], 410, O[1], { c: 'ax', h: 9, w: 4, l: 't', lp: [418, O[1] + 5] }) + D.arrow(O[0], O[1], O[0], 40, { c: 'ax', h: 9, w: 4, l: 'F', lp: [O[0] - 14, 46] }) + path(pts, 'ln');
      for (let i = 1; i <= 4; i++) s += D.note(O[0] + sx * i, O[1] + 18, i + ' s');
      s += D.note(O[0] - 8, O[1] - sy * 10 + 4, '10 N', { a: 'end' }) + D.ln(O[0], O[1] - sy * 10, O[0] + 6, O[1] - sy * 10, 'ln');
      const I = k ? 40 / Math.PI * (1 - Math.cos(Math.PI * Tt / 4)) : 10 * Tt;
      return [s, k ? `$F=10sin#frac{πt}{4}$ N，t = ${n1(Tt)} s：I = 曲线下面积 = $#frac{40}{π}(1-cos#frac{πt}{4})$ = <b>${n1(I)} N·s</b>` : `F = 10 N，t = ${n1(Tt)} s：$I=Ft$ = <b>${n1(I)} N·s</b>（矩形面积）`];
    }, 0.004, 1);
  }
});
kp({
  id: 't32-3', task: 't32', title: '质点的动量定理',
  sum: '微分形式 $d(mv)=ΣFdt$；积分形式 $mv_2-mv_1=ΣI$：在某段时间内，质点动量的变化量等于作用于质点的力在这段时间内的冲量。',
  how: '动量是瞬时量，冲量对应一段时间。合力为零时质点动量不变，即第一定律。',
  w(el) {
    const w = sliderW(el, '0 0 440 300', [
      { k: 'dt', label: '接触时间 Δt', min: 0.01, max: 0.2, step: 0.01, val: 0.05, fmt: v => v.toFixed(2) + ' s' },
      { k: 'u', label: '时间', min: 0, max: 1, step: 0.005, val: 0.3, fmt: v => v.toFixed(2) }
    ], P => {
      const y = 110, xw = 400, r = 16, x = P.u < 0.5 ? 100 + (xw - r - 100) * P.u / 0.5 : xw - r - (xw - r - 100) * (P.u - 0.5) / 0.5, F = 10 / P.dt;
      let s = D.wall(xw, 50, 170, -1) + ground(20, xw, 170) + circ(x, y, r) + D.af(x, y, 44, P.u < 0.5 ? 0 : 180, { c: 'g', dash: 1, g: r, l: 'v' });
      if (Math.abs(P.u - 0.5) < 0.04) s += D.af(xw, y + 24, Math.min(90, 6 + F / 6), 180, { c: 'r', g: 0, l: 'F', lp: [xw - Math.min(90, 6 + F / 6) - 12, y + 30] });
      s += D.af(140, 220, 80, 0, { c: 'k', g: 0, l: 'mv_1', lp: [250, 226] }) + D.af(220, 250, 80, 180, { c: 'u', g: 0, l: 'mv_2', lp: [110, 256] }) + D.af(300, 280, 160, 180, { c: 'r', g: 0, l: 'I', lp: [124, 286] });
      return [s, `m = 0.5 kg，以 10 m/s 撞墙，以 10 m/s 弹回。取向左为正：<br>$I=mv_2-mv_1$ = 0.5×10 − 0.5×(−10) = <b>10 N·s</b><br>平均作用力 $F=#frac{I}{Δt}$ = 10 / ${P.dt.toFixed(2)} = <b>${Math.round(F)} N</b>`];
    }, PLAY);
    playW(w, 'u', 0.005, 1, 0);
  }
});
kp({
  id: 't32-4', task: 't32', title: '质点系的动量定理',
  sum: '$#frac{dp}{dt}=ΣF_i^{(e)}$，积分形式 $p_2-p_1=ΣI_i^{(e)}$：质点系动量的变化只取决于外力，内力不能改变质点系的动量。',
  how: '应用时取投影式 $#frac{dp_x}{dt}=ΣF_x^{(e)}$ 等。已知运动求约束力时，与所求力共线的方向上不能有两个以上未知外力。',
  w(el) {
    const w = sliderW(el, '0 0 420 290', [{ k: 'ph', label: '转角 ωt', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' }], P => {
      const O1 = [200, 140], R = 90, e = 52, O2 = pol(...O1, e, P.ph - 90), sn = Math.sin(P.ph * RAD), cs = Math.cos(P.ph * RAD);
      let s = rect(130, 215, 140, 20) + rect(90, 235, 220, 16) + ground(60, 340, 251) + circ(...O1, R) + circ(...O2, 28) + D.pin(...O1, { r: 4 }) + D.ln(...O1, ...O2, 'ln') + dot(...O2, 4);
      s += D.txt(...pol(...O1, 24, P.ph + 90).map((v, i) => v + (i ? 5 : 0)), 'O_1') + D.txt(...pol(...O2, 44, P.ph + 200), 'O_2');
      s += D.af(...O2, 50, P.ph, { c: 'r', g: 0, l: 'p' }) + D.af(...O2, 26, P.ph + 90, { c: 'u', g: 0, dash: 1, l: 'ΣF', lp: pol(...pol(...O2, 14, P.ph + 90), 22, P.ph).map((v, i) => v + (i ? 5 : 0)) });
      return [s, `$p_x=m_2eωcosωt$，$p_y=m_2eωsinωt$，ΣF 是外力主矢，等于 $#frac{dp}{dt}$<br>$F_x=#frac{dp_x}{dt}$ = <b>${sgn(-sn)} $m_2eω^2$</b>；$F_y=(m_1+m_2)g$ + (<b>${sgn(cs)}</b>) $m_2eω^2$`];
    }, PLAY);
    playW(w, 'ph', 1.5, 360, 0);
  }
});
kp({
  id: 't32-5', task: 't32', title: '质点系动量守恒定律',
  sum: '外力主矢恒为零时，质点系动量保持不变；外力在某轴上的投影恒为零时，动量在该轴上的投影保持不变。',
  how: '内力能改变系统内各质点的动量，但不改变总动量。计算用的速度是绝对速度。',
  w(el) {
    const w = sliderW(el, '0 0 460 200', [
      { k: 'm', label: '右车质量 m₂', min: 1, max: 6, step: 0.5, val: 4, fmt: v => n1(v) + ' kg' },
      { k: 'u', label: '时间', min: 0, max: 1, step: 0.005, val: 0, fmt: v => v.toFixed(2) }
    ], P => {
      const y = 160, m1 = 2, v1 = 3 * P.m / (m1 + P.m), v2 = 3 * m1 / (m1 + P.m), tau = Math.max(0, P.u - 0.15) * 2.2, w2 = 30 + 10 * P.m;
      const x1 = 230 - 30 * v1 * tau, x2 = 260 + 30 * v2 * tau;
      let s = ground(10, 450, y) + rect(x1 - 60, y - 40, 60, 40) + D.txt(x1 - 30, y - 14, 'm_1') + rect(x2, y - 40, w2, 40) + D.txt(x2 + w2 / 2, y - 14, 'm_2');
      if (tau === 0) { const p = [[230, y - 20]]; for (let i = 1; i < 6; i++) p.push([230 + 5 * i, y - 20 + (i % 2 ? -8 : 8)]); p.push([260, y - 20]); s += path(p, 'rope'); }
      else s += D.af(x1 - 30, y - 50, v1 * 24, 180, { c: 'r', g: 0, l: 'v_1' }) + D.af(x2 + w2 / 2, y - 50, v2 * 24, 0, { c: 'r', g: 0, l: 'v_2' });
      return [s, tau === 0 ? '弹簧压缩，两车静止，p = 0。弹簧力是内力，重力与支承力铅直：$ΣF_x^{(e)}=0$。' : `$v_1$ = ${n1(v1)} m/s（向左），$v_2$ = ${n1(v2)} m/s（向右）<br>$p_x=m_1v_1+m_2v_2$ = 2×(−${n1(v1)}) + ${n1(P.m)}×${n1(v2)} = <b>0</b>，与释放前相同`];
    }, PLAY);
    playW(w, 'u', 0.004, 1, 0);
  }
});
kp({
  id: 't32-6', task: 't32', title: '质心',
  sum: '质点系的质量中心，$r_C=#frac{Σm_ir_i}{m}$；坐标式 $x_C=#frac{Σm_ix_i}{m}$，$y_C=#frac{Σm_iy_i}{m}$，$z_C=#frac{Σm_iz_i}{m}$。',
  how: '质心位置反映质量分布。均质物体的质心、重心、形心重合；刚体系统先求各刚体质心，再按上式合成。',
  w(el) {
    sliderW(el, '0 0 440 200', [
      { k: 'a', label: '左球质量 m₁', min: 1, max: 5, step: 0.5, val: 2, fmt: v => n1(v) + ' kg' },
      { k: 'b', label: '右球质量 m₂', min: 1, max: 5, step: 0.5, val: 3, fmt: v => n1(v) + ' kg' },
      { k: 'd', label: '两球间距 d', min: 2, max: 8, step: 0.5, val: 6, fmt: v => n1(v) + ' m' }
    ], P => {
      const x0 = 50, k = 42, y = 100, xc = P.b * P.d / (P.a + P.b), X = x0 + k * xc;
      let s = D.rod([[x0, y], [x0 + k * P.d, y]]) + circ(x0, y, 8 + 3 * P.a) + circ(x0 + k * P.d, y, 8 + 3 * P.b) + D.txt(x0, y - 22 - 3 * P.a, 'm_1') + D.txt(x0 + k * P.d, y - 22 - 3 * P.b, 'm_2');
      s += poly([[X, y + 6], [X - 12, y + 30], [X + 12, y + 30]], 'sup') + dot(X, y, 5) + D.txt(X + 14, y - 12, 'C') + D.dim(x0, 160, X, 160, 'x_C', { off: 12 });
      return [s, `$x_C=#frac{m_1x_1+m_2x_2}{m_1+m_2}$ = (${n1(P.a)}×0 + ${n1(P.b)}×${n1(P.d)}) / ${n1(P.a + P.b)} = <b>${xc.toFixed(2)} m</b>`];
    });
  }
});
kp({
  id: 't32-7', task: 't32', title: '质心运动定理',
  sum: '$ma_C=ΣF_i^{(e)}$：质点系的质量与质心加速度的乘积等于外力的矢量和。质心的运动如同一个质点，集中了全部质量和外力。',
  how: '只有外力能改变质心运动，内力不能。投影式 $ma_{Cx}=ΣF_x^{(e)}$ 等；常用于已知各部分运动求约束力。',
  w(el) {
    const w = sliderW(el, '0 0 460 300', [{ k: 't', label: '时间 t', min: 0, max: BM.tmax, step: 0.01, val: 0.5, fmt: v => v.toFixed(2) + ' s' }], P => {
      return [boomSvg(P.t, [40, 245], 10), P.t < BM.te ? '炮弹做抛体运动：$ma_C=mg$。' : '爆炸力是内力，外力仍只有重力：$ma_C=mg$，质心 C 沿原抛物线运动。'];
    }, PLAY);
    playW(w, 't', 0.01, BM.tmax, 0);
  }
});
kp({
  id: 't32-8', task: 't32', title: '质心运动守恒定律',
  sum: '外力主矢恒为零时，质心做匀速直线运动，开始静止则质心位置不变；外力在某轴上的投影恒为零、且开始时该方向速度为零，则质心沿该轴的坐标不变。',
  how: '列出两个瞬时的质心坐标令其相等，即 $Σm_iΔx_i=0$；各质点的位移用绝对位移。',
  w(el) {
    const w = sliderW(el, '0 0 520 260', [
      { k: 'a', label: '人的质量 m₂', min: 40, max: 100, step: 5, val: 60, fmt: v => v + ' kg' },
      { k: 'b', label: '船的质量 m₁', min: 100, max: 400, step: 20, val: 180, fmt: v => v + ' kg' },
      { k: 'u', label: '人走过的位置', min: 0, max: 1, step: 0.005, val: 0, fmt: v => n1(4 * v) + ' m' }
    ], P => {
      const B = boatSvg(P.u, { m1: P.b, m2: P.a, l: 200, x0: 250, y: 190 });
      let s = B.svg + D.ln(B.xc, 80, B.xc, 230, 'dsh h') + dot(B.xc, 180, 5) + D.txt(B.xc + 14, 96, 'C');
      return [s, `人相对船走了 ${n1(4 * P.u)} m，船反向移动 s = $#frac{m_2}{m_1+m_2}$ × ${n1(4 * P.u)} = <b>${(P.a * 4 * P.u / (P.a + P.b)).toFixed(2)} m</b>，质心 C 不动`];
    }, PLAY);
    playW(w, 'u', 0.004, 1, 0);
  }
});

/* ---------- 任务实施：人船 ---------- */
reg({
  id: 'e32-0', nav: '实施', short: '人走船移的距离', no: '任务实施',
  tag: '任务二 · 任务描述与实施 · 图 3-2-1', title: '人从船头走到船尾，求船的位移',
  orig: '如图 3-2-1 所示，在静止的小船上，一个人自船头走向船尾，设船的质量为 $m_1$，长为 l，人的质量为 $m_2$，若不计水对船的阻力，试求船的位移是多少？',
  given: '船质量 $m_1$、长 l，人质量 $m_2$；开始静止，不计水的阻力', ask: '船的位移 s',
  kp: ['t32-8', 't32-6'], sum: ['船的位移', '$s=#frac{m_2l}{m_1+m_2}$，与人走动方向相反'],
  variants: [{
    phn: ['读题', '选对象、受力', '判断守恒', '列方程', '求解'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t32-6'], 2: ['t32-8'] },
    qz: { 2: ['人和船组成的系统，质心的 x 坐标为什么不变？', ['水平外力为零，且开始静止', '人走得慢', '船的质量大'], 0, '质心运动守恒的两个条件。'] },
    params: { u: { label: '人走过的距离', min: 0, max: 1, step: 0.005, val: 0.4, fmt: v => (v).toFixed(2) + ' l' } },
    anim: { k: 'u', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    set: { 0: { u: 0.4 }, 3: { u: 0 }, 4: { u: 1 } },
    readout: P => `人相对船走了 ${P.u.toFixed(2)} l，船向右移动 <b>${(P.u / 4).toFixed(3)} l</b>（图中 $m_1=3m_2$）`,
    svg(P) {
      const B = boatSvg(P.u), y = 200, O = [120, 262];
      let s = D.arrow(O[0], O[1], 540, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [548, O[1] + 5] }) + D.arrow(O[0], O[1], O[0], 60, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 46] }) + D.txt(O[0] - 14, O[1] + 18, 'O') + B.svg;
      s += D.g(D.af(B.xp + 16, y - 30, 40, 270, { g: 0, l: 'm_2g', lp: [B.xp + 44, y - 30] }) + D.af(B.bx, y + 12, 44, 270, { g: 0, l: 'm_1g', lp: [B.bx + 28, y + 50] }) + D.ai(B.bx + 70, y + 24, 40, 90, { c: 'u', g: 0, l: 'F_N', lp: [B.bx + 96, y + 60] }), { s: 1 });
      s += D.g(D.ln(B.xc, 60, B.xc, 250, 'dsh h') + D.txt(B.xc + 14, 76, 'C'), { s: 2 });
      s += D.g(D.dim(O[0], 120, B.xp, 120, 'a', { off: -10 }) + D.dim(O[0], 92, B.bx, 92, 'b', { off: -10 }), { s: 3, u: 4 });
      s += D.g(D.dim(300, 292, B.bx, 292, 's', { off: 12 }) + D.dim(B.bx - 110, 98, B.bx + 110, 98, 'l', { off: -10 }), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '船质量 $m_1$、长 l，静止；人质量 $m_2$，从船头走到船尾。不计水的阻力，求船的位移。'],
      ['选对象、受力', '取人和船组成的质点系。外力：重力 $m_1g$、$m_2g$ 和水的浮力 $F_N$，都铅直，在 x 轴上的投影为零。'],
      ['判断守恒', '$ΣF_x^{(e)}=0$，且开始时静止，系统质心的 x 坐标保持不变。人脚与船之间的摩擦力是内力，不改变质心运动。'],
      ['写质心坐标', '人走动前（人到 y 轴距离 a，船质心 b）、人走到船尾后（船移动 s）：$$x_{C0}=#frac{m_2a+m_1b}{m_2+m_1}$$$$x_C=#frac{m_2(a-l+s)+m_1(b+s)}{m_2+m_1}$$'],
      ['求解', '$x_C=x_{C0}$：$$m_2(-l+s)+m_1s=0 ⇒ s=#frac{m_2l}{m_1+m_2}$$s > 0，人向后走，船向前移动。']
    ]
  }],
  write: [['解：取人和船组成的质点系，外力都铅直，$ΣF_x^{(e)}=0$，开始静止，质心 x 坐标不变。'], '$x_{C0}=#frac{m_2a+m_1b}{m_2+m_1}$', '$x_C=#frac{m_2(a-l+s)+m_1(b+s)}{m_2+m_1}$', '$x_C=x_{C0}$：$m_2(s-l)+m_1s=0$', '$s=#frac{m_2l}{m_1+m_2}$', ['答：船向人走动的反方向移动 $#frac{m_2l}{m_1+m_2}$。']],
  rd: ['先判断水平方向是否质心守恒。', '', '人的绝对位移为 s − l，船的位移为 s。', '', '人的质量占比越小，船移动越少。', ''],
  ans: '$s=#frac{m_2l}{m_1+m_2}$，方向与人走动方向相反。', pit: ['人的位移要用绝对位移 s − l，不是相对船的 l。']
});

/* ---------- 例 3-2-1 电动机 ---------- */
reg({
  id: 'e32-1', nav: '例1', short: '偏心转子的基础约束力', no: '例 3-2-1',
  tag: '任务二 · 例 3-2-1 · 图 3-2-3', title: '转子偏心的电动机，求基础的水平及铅直约束力',
  orig: '电动机的外壳固定在水平基础上，定子和机壳的质量为 $m_1$，转子的质量为 $m_2$，如图 3-2-3 所示。设定子的质心位于转轴的中心 $O_1$ 上，但由于制造误差，转子的质心 $O_2$ 到 $O_1$ 的距离为 e。已知转子匀速转动，角速度为 ω，求基础的水平及铅直约束力。',
  given: '定子与机壳质量 $m_1$（质心在 $O_1$），转子质量 $m_2$，偏心距 $O_1O_2=e$，ω 为常量；t = 0 时 $O_1O_2$ 铅垂向下', ask: '基础的水平及铅直约束力',
  kp: ['t32-4', 't32-1'], sum: ['基础的约束力', '$F_x=-m_2eω^2sinωt$，$F_y=(m_1+m_2)g+m_2eω^2cosωt$'],
  variants: [{
    phn: ['读题', '选对象', '求动量', '列方程', '求解'], ph: [0, 1, 2, 3, 4, 4],
    kst: { 2: ['t32-1'], 3: ['t32-4'] },
    qz: { 2: ['质点系的动量等于什么？', ['转子的动量 $m_2eω$', '零', '$(m_1+m_2)eω$'], 0, '定子和机壳不动，动量为零。'] },
    params: { ph: { label: '转角 φ = ωt', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 80, mode: 'loop' }, tools: [animTool()],
    readout: P => { const sn = Math.sin(P.ph * RAD), cs = Math.cos(P.ph * RAD); return `φ = ${Math.round(P.ph)}°：$F_x$ = <b>${sgn(-sn)} $m_2eω^2$</b>，$F_y=(m_1+m_2)g$ + (<b>${sgn(cs)}</b>) $m_2eω^2$`; },
    svg(P) {
      const O1 = [220, 150], R = 100, e = 40, O2 = pol(...O1, e, P.ph - 90);
      let s = rect(150, 235, 140, 22) + rect(100, 257, 240, 18) + ground(60, 380, 275) + circ(...O1, R) + circ(...O2, 30) + D.pin(...O1, { r: 4 }) + D.ln(...O1, ...O2, 'ln') + dot(...O2, 4);
      s += D.arrow(...O1, 380, O1[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [388, O1[1] + 5] }) + D.arrow(...O1, O1[0], 20, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O1[0] - 12, 26] });
      s += D.txt(O1[0] - 18, O1[1] - 10, 'O_1') + D.txt(...pol(...O2, 46, P.ph + 200), 'O_2') + D.note(...pol(...pol(...O1, e / 2, P.ph - 90), 12, P.ph), 'e', { c: 'r' });
      if (P.ph > 10 && P.ph < 350) s += D.arc(...O1, 22, 270, 270 + P.ph, 'φ', { lo: 10 });
      s += D.couple(...O1, 70, false, 'ω', { c: 'k', a1: 20, a2: 70, lp: [O1[0] + 70, O1[1] - 64] });
      s += D.g(D.af(...O2, 50, P.ph, { c: 'r', g: 0, l: 'p' }), { s: 2 });
      s += D.g(D.af(O1[0] - 50, O1[1], 40, 270, { g: 0, l: 'm_1g', lp: [O1[0] - 76, O1[1] + 44] }) + D.af(...O2, 40, 270, { g: 6, l: 'm_2g', lp: [O2[0] + 28, O2[1] + 50] }) + D.ai(O1[0], 275, 40, 90, { c: 'u', g: 0, l: 'F_y', lp: [O1[0] + 22, 316] }) + D.ai(100, 266, 44, 0, { c: 'u', g: 0, l: 'F_x', lp: [70, 256] }) + D.couple(O1[0] + 70, 275, 22, false, 'M_O', { c: 'u', lp: [O1[0] + 110, 300] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '机壳固定在基础上，定子与机壳质量 $m_1$，质心在 $O_1$；转子质量 $m_2$，质心 $O_2$ 偏离 $O_1$ 距离 e，以 ω 匀速转动。求基础约束力。'],
      ['选对象', '已知运动求约束力，用动量定理。取外壳与转子组成的质点系，外力：重力 $m_1g$、$m_2g$，基础约束力 $F_x$、$F_y$ 和约束力偶 $M_O$。'],
      ['求动量', '机壳不动，系统动量就是转子的动量：$$p=m_2v_{O_2}=m_2eω$$方向垂直于 $O_1O_2$。t = 0 时 $O_1O_2$ 铅垂，φ = ωt：$$p_x=m_2eωcosωt，p_y=m_2eωsinωt$$'],
      ['列方程', '动量定理的投影式：$$#frac{dp_x}{dt}=F_x，#frac{dp_y}{dt}=F_y-m_1g-m_2g$$'],
      ['求解', '$$F_x=-m_2eω^2sinωt$$$$F_y=(m_1+m_2)g+m_2eω^2cosωt$$'],
      ['讨论', '不转时只有静约束力 $(m_1+m_2)g$。转动引起的附加动约束力 $-m_2eω^2sinωt$、$m_2eω^2cosωt$ 是谐变力，会引起电机和基础振动。约束力偶 $M_O$ 要用动量矩定理求。']
    ]
  }],
  write: [['解：取外壳和转子组成的质点系，外力有 $m_1g$、$m_2g$、$F_x$、$F_y$ 和 $M_O$。'], '$p_x=m_2eωcosωt，p_y=m_2eωsinωt$', '$#frac{dp_x}{dt}=F_x，#frac{dp_y}{dt}=F_y-m_1g-m_2g$', '$F_x=-m_2eω^2sinωt$', '$F_y=(m_1+m_2)g+m_2eω^2cosωt$'],
  rd: ['机壳和定子不动，动量为零。', '$O_2$ 绕 $O_1$ 做匀速圆周运动，速度 eω 垂直于 $O_1O_2$。', '内力（定子与转子间的力）不出现。', '', '附加动约束力随时间按正弦规律变化。'],
  ans: '$F_x=-m_2eω^2sinωt$，$F_y=(m_1+m_2)g+m_2eω^2cosωt$。', pit: ['动量只算转子的，不能用总质量乘 eω。']
});

/* ---------- 例 3-2-2 曲柄滑槽机构 ---------- */
const SL = { O: [100, 220], r: 80, b: 170 };
reg({
  id: 'e32-2', nav: '例2', short: '曲柄轴最大水平力', no: '例 3-2-2',
  tag: '任务二 · 例 3-2-2 · 图 3-2-6', title: '曲柄带动滑槽连杆和活塞，求曲柄轴上的最大水平约束力',
  orig: '如图 3-2-6 所示，均质曲柄 OA = r，质量为 $m_1$，在外力偶的作用下以角速度 ω 匀速转动，同时带动滑槽连杆以及与其固连的活塞 B 运动，滑槽连杆和活塞的质量为 $m_2$，在活塞上作用一不变的力 $F_B$，不计摩擦及滑块的质量，求作用在曲柄轴上的最大水平约束力 $F_x$。',
  given: '曲柄 OA = r，质量 $m_1$，ω 为常量；滑槽连杆和活塞质量 $m_2$；活塞上作用常力 $F_B$；不计摩擦和滑块质量', ask: '曲柄轴上的最大水平约束力 $F_{xmax}$',
  kp: ['t32-7', 't32-6'], sum: ['曲柄轴最大水平约束力', '$F_{xmax}=F_B+rω^2(#frac{m_1}{2}+m_2)$'],
  variants: [{
    phn: ['读题', '选对象', '求质心加速度', '列方程', '求解'], ph: [0, 1, 2, 2, 3, 4],
    kst: { 2: ['t32-6'], 4: ['t32-7'] },
    qz: { 1: ['求水平约束力，取什么为研究对象？', ['整个系统', '只取曲柄'], 0, '取整个系统，滑槽与滑块间的力成为内力。'] },
    params: { ph: { label: '转角 φ = ωt', min: 0, max: 360, step: 1, val: 50, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 70, mode: 'loop' }, tools: [animTool()],
    set: { 5: { ph: 180 } },
    readout: P => `φ = ${Math.round(P.ph)}°，cosωt = ${sgn(Math.cos(P.ph * RAD))}：$F_x=F_B-(#frac{m_1}{2}+m_2)rω^2cosωt$`,
    svg(P) {
      const { O, r, b } = SL, A = pol(...O, r, P.ph), xa = A[0], y = O[1], xp = xa + b;
      let s = D.hatch(200, y - 32, 470, y - 32, -1) + D.hatch(200, y + 32, 470, y + 32, 1);
      s += rect(xa - 14, 90, 28, 260) + `<rect x="${f(xa - 6)}" y="100" width="12" height="240" class="hole"/>` + rect(xa + 14, y - 6, b - 14, 12) + rect(xp, y - 30, 30, 60) + D.txt(xp + 15, y + 6, 'B');
      s += D.fixed(...O) + D.rod([O, A]) + `<rect x="${f(xa - 6)}" y="${f(A[1] - 9)}" width="12" height="18" class="body"/>` + D.pin(...O) + D.pin(...A, { r: 4 });
      s += D.txt(O[0] - 16, O[1] - 8, 'O') + D.txt(xa + 26, A[1] - 8, 'A') + D.ln(O[0] - 30, y, O[0] + 380, y, 'dsh') + D.txt(O[0] + 392, y + 5, 'x');
      if (P.ph > 10 && P.ph < 350) s += D.arc(...O, 24, 0, P.ph, 'φ', { lo: 10 });
      s += D.couple(...O, 46, false, 'ω', { c: 'k', a1: 100, a2: 160, lp: [O[0] - 46, O[1] - 46] });
      s += D.ai(xp + 30, y, 44, 180, { c: 'k', g: 0, l: 'F_B', lp: [xp + 58, y - 14] });
      s += D.g(D.ai(O[0] - 6, y + 2, 40, 0, { c: 'u', g: 0, l: 'F_x', lp: [O[0] - 40, y + 26] }) + D.af(...pol(...O, r / 2, P.ph), 34, 270, { g: 0, l: 'm_1g' }) + D.af(xa + 70, y + 6, 40, 270, { g: 0, l: 'm_2g', lp: [xa + 98, y + 50] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '均质曲柄 OA = r、质量 $m_1$，匀速转动；滑槽连杆与活塞 B 固连，质量 $m_2$，活塞受常力 $F_B$。不计摩擦和滑块质量，求曲柄轴上的最大水平约束力。'],
      ['选对象', '取整个系统。水平方向的外力只有轴 O 的 $F_x$ 和活塞上的 $F_B$。'],
      ['质心坐标', 'φ = ωt。曲柄质心在 OA 中点，$x_1=#frac{r}{2}cosφ$；滑槽连杆和活塞的质心 $x_2=b+rcosφ$（b 为常量）：$$x_C=#frac{m_1#frac{r}{2}cosφ+m_2(b+rcosφ)}{m_1+m_2}$$'],
      ['质心加速度', '对时间求二阶导数：$$a_{Cx}=#frac{d^2x_C}{dt^2}=-#frac{#frac{m_1}{2}+m_2}{m_1+m_2}rω^2cosωt$$'],
      ['列方程', '质心运动定理在 x 轴上的投影：$$(m_1+m_2)a_{Cx}=F_x-F_B$$$$F_x=F_B-(#frac{m_1}{2}+m_2)rω^2cosωt$$'],
      ['最大值', 'cosωt = −1（曲柄水平向左）时：$$F_{xmax}=F_B+rω^2(#frac{m_1}{2}+m_2)$$']
    ]
  }],
  write: [['解：取整个系统，水平外力为 $F_x$ 和 $F_B$。'], '$x_C=#frac{m_1#frac{r}{2}cosωt+m_2(b+rcosωt)}{m_1+m_2}$', '$a_{Cx}=-#frac{#frac{m_1}{2}+m_2}{m_1+m_2}rω^2cosωt$', '$(m_1+m_2)a_{Cx}=F_x-F_B$', '$F_x=F_B-(#frac{m_1}{2}+m_2)rω^2cosωt$', '$F_{xmax}=F_B+rω^2(#frac{m_1}{2}+m_2)$'],
  rd: ['滑槽对滑块的力是内力。', 'b 是常量，求导后消失。', '', '', '', 'cosωt = −1 时取最大。'],
  ans: '$F_{xmax}=F_B+rω^2(#frac{m_1}{2}+m_2)$。', pit: ['曲柄质心在 OA 中点，系数是 $#frac{m_1}{2}$。']
});

/* ---------- 第 1 题 ---------- */
reg({
  id: 'h32-1', nav: '1', short: '动量等于冲量吗', think: 1, no: '第 1 题',
  tag: 'P160 · 第 1 题', title: '“动量等于冲量”对吗？为什么？', orig: '“动量等于冲量”对吗？为什么？', given: '', ask: '判断并说明理由',
  kp: ['t32-3', 't32-2'], sum: ['动量等于冲量吗', '不对，动量的变化量等于冲量'],
  variants: [{
    qz: { 0: ['与冲量相等的是什么？', ['动量的变化量', '动量'], 0, ''] }, kst: { 0: ['t32-3'] },
    steps: [['解答', '不对。动量是瞬时量，描述某一瞬时的运动强弱；冲量是力在一段时间内的累积效应。两者的关系是：动量的变化量等于冲量，$mv_2-mv_1=I$。']]
  }],
  write: [['答：不对。动量是瞬时量，冲量是过程量。质点动量的变化量等于作用力的冲量：$mv_2-mv_1=I$。']],
  ans: '不对。动量的变化量等于冲量。', pit: []
});

/* ---------- 第 2 题 动量计算 ---------- */
const P2 = {
  a: ['质心 C 在杆的中点，$v_C=#frac{l}{2}ω$。', '$p=#frac{1}{2}mlω$', '方向垂直于杆。'],
  b: ['圆盘绕质心 O 转动，$v_C=0$。', '$p=0$', ''],
  c: ['圆盘绕边缘上的 O 转动，质心 C 到 O 的距离为 R，$v_C=Rω$。', '$p=mRω$', '方向垂直于 OC。'],
  d: ['纯滚动，质心速度即 $v_C$。', '$p=mv_C$', '方向与 $v_C$ 相同。'],
  e: ['质心 C 在中点，到转轴 O 的距离 $#frac{l}{2}-#frac{l}{3}=#frac{l}{6}$，$v_C=#frac{l}{6}ω$。', '$p=#frac{1}{6}mlω$', '方向垂直于杆。'],
  f: ['B 端速度 v 向右，A 端沿墙下滑。$x_C=#frac{x_B}{2}$，$y_C=#frac{y_A}{2}$，$v_{Cx}=#frac{v}{2}$，$v_{Cy}=-#frac{v}{2}cot60°$，$v_C=#frac{#sqrt{3}}{3}v$。', '$p=#frac{#sqrt{3}}{3}mv$', '方向斜向右下，与水平线成 30°。'],
  g: ['设两杆质量各为 m。横杆质心在转轴 O 上，动量为零；竖杆长 2a，质心到 O 的距离为 a，$v_C=aω$。', '$p=maω$', '方向垂直于竖杆。'],
  h: ['圆盘在圆槽内滚动，质心速度为 v。', '$p=mv$', '方向与 v 相同。']
};
function p2svg(k) {
  let s = '';
  if (k === 'a') { const O = [150, 40], C = [150, 150]; s += D.fixed(...O, 180) + D.rod([O, [150, 260]]) + D.pin(...O) + D.txt(O[0] + 18, O[1] + 4, 'O') + D.couple(150, 100, 26, false, 'ω', { c: 'k', a1: 200, a2: 340, lp: [190, 120] }) + D.dim(100, 40, 100, 260, 'l', { off: 12 }) + dot(...C) + D.txt(134, C[1] + 6, 'C') + D.af(...C, 60, 0, { c: 'r', g: 6, l: 'p' }); }
  if (k === 'b') { const O = [150, 150]; s += circ(...O, 90) + D.fixed(...O) + D.txt(O[0] + 18, O[1] + 4, 'O') + D.couple(...O, 40, true, 'ω', { c: 'k', a1: 150, a2: 30, lp: [O[0], O[1] - 50] }) + D.ln(...O, ...pol(...O, 90, 220), 'ln') + D.note(...pol(...O, 50, 235), 'R'); }
  if (k === 'c') { const O = [150, 60], C = [150, 150]; s += circ(...C, 90) + D.fixed(...O, 180) + D.pin(...O) + D.txt(O[0] + 18, O[1] - 4, 'O') + D.couple(...C, 40, false, 'ω', { c: 'k', a1: 210, a2: 330, lp: [C[0], C[1] + 58] }) + D.ln(...C, ...pol(...C, 90, 220), 'ln') + D.note(...pol(...C, 50, 235), 'R') + dot(...C) + D.txt(C[0] - 14, C[1] - 8, 'C') + D.af(...C, 60, 0, { c: 'r', g: 6, l: 'p' }); }
  if (k === 'd') { const C = [150, 150]; s += circ(...C, 90) + ground(40, 260, 240) + D.ln(...C, ...pol(...C, 90, 120), 'ln') + D.note(...pol(...C, 50, 135), 'R') + dot(...C) + D.txt(C[0] - 4, C[1] + 22, 'C') + D.af(...C, 70, 0, { c: 'k', g: 6, l: 'v_C', lp: [C[0] + 96, C[1] - 10] }) + D.af(C[0], C[1] + 40, 70, 0, { c: 'r', g: 6, l: 'p' }); }
  if (k === 'e') { const O = [150, 197], C = [150, 150]; s += D.rod([[150, 40], [150, 260]]) + D.fixed(O[0] + 6, O[1], -90) + D.pin(...O) + D.txt(O[0] + 20, O[1] + 24, 'O') + D.couple(150, 100, 26, false, 'ω', { c: 'k', a1: 20, a2: 160, lp: [110, 82] }) + D.dim(220, 40, 220, 260, 'l', { off: -12 }) + D.dim(120, 197, 120, 260, 'l/3', { off: 14 }) + dot(...C) + D.txt(134, C[1] + 6, 'C') + D.af(...C, 50, 180, { c: 'r', g: 6, l: 'p' }); }
  if (k === 'f') { const A = [60, 240 - 200 * Math.sin(60 * RAD)], B = [60 + 200 * Math.cos(60 * RAD), 240], C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; s += D.hatch(50, 30, 50, 240, 1) + ground(50, 280, 240) + D.rod([A, B]) + D.txt(A[0] + 18, A[1] - 4, 'A') + D.txt(B[0] + 4, B[1] - 14, 'B') + D.arc(...B, 30, 120, 180, '60°', { lo: 16 }) + D.af(...B, 60, 0, { c: 'k', g: 6, l: 'v', lp: [B[0] + 76, B[1] - 8] }) + dot(...C) + D.txt(C[0] - 16, C[1] - 4, 'C') + D.af(...C, 60, -30, { c: 'r', g: 6, l: 'p', lp: [C[0] + 74, C[1] + 22] }) + D.note(...pol(...pol(...A, 50, -60), 16, 30), 'l'); }
  if (k === 'g') { const O = [150, 170], E = pol(...O, 160, 45), C = pol(...O, 80, 45); s += D.rod([pol(...O, 80, 135), pol(...O, 80, -45)]) + D.rod([O, E]) + D.fixed(O[0], O[1] + 6) + D.pin(...O) + D.txt(O[0] - 20, O[1] + 4, 'O') + D.arrow(O[0], O[1], O[0], 30, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, 36] }) + D.arc(...O, 50, 45, 90, '45°', { lo: 16 }) + D.couple(...O, 40, false, 'ω', { c: 'k', a1: 100, a2: 125, lp: pol(...O, 58, 112) }) + D.dim(...pol(...pol(...O, 20, -45), 0, 0), ...pol(...E, 20, -45), '2a', { off: 12 }) + dot(...C) + D.txt(...pol(...C, 16, 225), 'C') + D.af(...C, 56, 135, { c: 'r', g: 6, l: 'p' }); }
  if (k === 'h') { const C = [150, 150]; s += `<path d="M30,180 Q150,300 270,180" class="ln"/>` + circ(...C, 90) + D.ln(...C, ...pol(...C, 90, 210), 'ln') + D.note(...pol(...C, 50, 225), 'R') + dot(...C) + D.af(...C, 60, 0, { c: 'k', g: 6, l: 'v', lp: [C[0] + 80, C[1] - 8] }) + D.af(C[0], C[1] + 36, 60, 0, { c: 'r', g: 6, l: 'p' }); }
  return s;
}
reg({
  id: 'h32-2', nav: '2', short: '刚体的动量', no: '第 2 题',
  tag: 'P161 · 第 2 题 · 图 3-2-7', title: '均质杆和均质圆盘绕固定轴转动或纯滚动，计算其动量',
  orig: '如图 3-2-7 所示，均质杆和均质圆盘分别绕固定轴 O 转动或纯滚动。杆和盘的质量均为 m，角速度为 ω，杆长为 l，盘半径为 r，计算其动量。',
  given: '杆、盘质量均为 m，角速度 ω，杆长 l，盘半径 R（图中标 R）', ask: '各图中物体的动量',
  kp: ['t32-1'], sum: ['各图的动量', 'a）$#frac{1}{2}mlω$；b）0；c）mRω；d）$mv_C$；e）$#frac{1}{6}mlω$；f）$#frac{#sqrt{3}}{3}mv$；g）maω；h）mv'],
  variants: Object.keys(P2).map(k => ({
    label: k, svg: () => p2svg(k), vb: '0 0 320 290', kst: { 0: ['t32-1'] },
    steps: [['求动量', `${P2[k][0]}$$${P2[k][1].slice(1, -1)}$$${P2[k][2]}`]]
  })),
  write: Object.keys(P2).map(k => `${k}）${P2[k][1]}`),
  ans: 'a）$#frac{1}{2}mlω$；b）0；c）mRω；d）$mv_C$；e）$#frac{1}{6}mlω$；f）$#frac{#sqrt{3}}{3}mv$；g）maω（两杆质量各为 m）；h）mv。',
  pit: ['刚体的动量用质心速度计算，质心不动则动量为零。', '图 e 的质心到转轴距离是 l/6，不是 l/3。']
});

/* ---------- 第 3、8 题 ---------- */
[['h32-3', '3', 'P161 · 第 3 题'], ['h32-8', '8', 'P161 · 第 8 题']].forEach(([id, n, tag]) => reg({
  id, nav: n, short: '质心加速度与作用点', think: 1, no: `第 ${n} 题`,
  tag, title: '刚体受一群力作用，不论各力作用点如何，质心的加速度都一样吗？', orig: `刚体受${n === '3' ? '有' : '到'}一群力作用，不论各力作用点如何，此刚体质心的加速度都一样吗？`, given: '', ask: '判断并说明理由',
  kp: ['t32-7'], sum: ['质心加速度是否与作用点有关', '一样，只取决于外力的主矢'],
  variants: [{
    qz: { 0: ['质心加速度取决于什么？', ['外力的矢量和（主矢）', '外力的作用点'], 0, ''] }, kst: { 0: ['t32-7'] },
    steps: [['解答', '一样。由质心运动定理 $ma_C=ΣF_i^{(e)}$，质心加速度只取决于外力的矢量和（主矢），与各力的作用点无关。作用点不同，影响的是刚体绕质心的转动。']]
  }],
  write: [['答：一样。由 $ma_C=ΣF^{(e)}$，质心加速度只由外力主矢决定，与作用点无关；作用点只影响刚体绕质心的转动。']],
  ans: '一样。质心加速度只取决于外力的主矢。', pit: []
}));

/* ---------- 第 4 题 ---------- */
reg({
  id: 'h32-4', nav: '4', short: '匀速运动的动量', think: 1, no: '第 4 题',
  tag: 'P161 · 第 4 题', title: '质点做匀速直线运动和匀速圆周运动时，动量有无变化？', orig: '质点做匀速直线运动和匀速圆周运动时，其动量有无变化？为什么？', given: '', ask: '判断并说明理由',
  kp: ['t32-1', 't32-3'], sum: ['匀速直线、匀速圆周运动的动量', '直线：不变；圆周：方向变化，动量变化'],
  variants: [{
    qz: { 0: ['匀速圆周运动的质点，动量变不变？', ['变，方向在变', '不变，速率不变'], 0, '动量是矢量。'] }, kst: { 0: ['t32-1'] },
    params: { ph: { label: '时间', min: 0, max: 360, step: 1, val: 60, fmt: v => Math.round(v) + '°' } }, anim: { k: 'ph', speed: 60, mode: 'loop' }, tools: [animTool()],
    svg(P) {
      const x = 40 + 200 * P.ph / 360, O = [400, 140], M = pol(...O, 80, P.ph);
      let s = D.ln(30, 140, 290, 140, 'dsh') + dot(x, 140, 6) + D.af(x, 140, 50, 0, { c: 'r', g: 6, l: 'mv' }) + D.note(150, 250, '匀速直线运动');
      s += `<circle cx="${O[0]}" cy="${O[1]}" r="80" class="dsh"/>` + D.pin(...O, { r: 3 }) + dot(...M, 6) + D.af(...M, 50, P.ph + 90, { c: 'r', g: 6, l: 'mv' }) + D.note(O[0], 250, '匀速圆周运动');
      return s;
    },
    steps: [['解答', '动量 mv 是矢量。匀速直线运动：速度的大小、方向都不变，动量不变。匀速圆周运动：速度大小不变，方向不断改变，动量随之改变，这是指向圆心的合力（向心力）的冲量造成的。']]
  }],
  write: [['答：匀速直线运动时动量不变。匀速圆周运动时速度方向不断改变，动量是矢量，所以动量在变化。']],
  ans: '匀速直线运动动量不变；匀速圆周运动动量方向改变，动量在变化。', pit: ['动量是矢量，方向变了动量就变了。']
});

/* ---------- 第 5 题 ---------- */
reg({
  id: 'h32-5', nav: '5', short: '力偶能否改变动量', think: 1, no: '第 5 题',
  tag: 'P161 · 第 5 题', title: '若质点系受一力偶作用，质点系的动量是否发生改变？', orig: '若质点系受一力偶作用，质点系的动量是否发生改变？', given: '', ask: '判断并说明理由',
  kp: ['t32-4'], sum: ['力偶能否改变动量', '不改变，力偶主矢为零'],
  variants: [{
    qz: { 0: ['力偶的两个力的矢量和是多少？', ['零', '2F'], 0, ''] }, kst: { 0: ['t32-4'] },
    steps: [['解答', '不改变。力偶的两个力等值、反向，矢量和（主矢）为零。由 $#frac{dp}{dt}=ΣF^{(e)}=0$，质点系的动量保持不变。力偶只改变质点系的转动。']]
  }],
  write: [['答：不改变。力偶的主矢为零，由 $#frac{dp}{dt}=ΣF^{(e)}=0$，动量不变。']],
  ans: '不改变。力偶的主矢为零。', pit: []
});

/* ---------- 第 6 题 ---------- */
reg({
  id: 'h32-6', nav: '6', short: '动量守恒用绝对速度', think: 1, no: '第 6 题',
  tag: 'P161 · 第 6 题 · 图 3-2-8', title: '$m_Av_rcosθ=m_Bv$ 对吗？',
  orig: '两物块 A 和 B，质量分别为 $m_A$ 和 $m_B$，初始静止。如 A 沿斜面下滑的相对速度为 $v_r$，如图 3-2-8 所示。设 B 向左的速度为 v。根据动量守恒定律，有 $m_Av_rcosθ=m_Bv$ 对吗？', given: '$m_A$、$m_B$，初始静止；A 相对 B 的速度 $v_r$ 沿斜面向下，B 向左速度 v', ask: '判断等式是否正确',
  kp: ['t32-5'], sum: ['$m_Av_rcosθ=m_Bv$ 对吗', '不对，应为 $m_A(v_rcosθ-v)=m_Bv$'],
  variants: [{
    qz: { 0: ['动量守恒式中 A 的速度应该用哪个？', ['绝对速度', '相对速度 $v_r$'], 0, '动量定理建立在惯性参考系上。'] }, kst: { 0: ['t32-5'] },
    svg() {
      const th = 30, C = [370, 240], A0 = [150, 240 - 220 * Math.tan(th * RAD)];
      let s = ground(40, 420, 240) + poly([[110, 240], [110, A0[1] - 30], [150, A0[1] - 30], [150, A0[1]], C]) + D.txt(124, 228, 'B') + D.arc(...C, 50, 180 - th, 180, 'θ', { lo: 14 });
      const P = pol(150, A0[1], 90, -th);
      s += `<rect x="-24" y="-24" width="48" height="24" class="body" transform="translate(${f(P[0])} ${f(P[1])}) rotate(${th})"/>` + D.txt(...pol(...P, 40, 90 - th), 'A');
      s += D.af(...pol(...P, 30, 90 - th), 60, -th, { c: 'k', g: 0, l: 'v_r' }) + D.af(110, 200, 50, 180, { c: 'k', g: 0, l: 'v', lp: [52, 194] });
      s += D.g(D.af(...pol(...P, 30, 90 - th), 50, 180, { c: 'g', g: 0, dash: 1, l: 'v', lp: [P[0] - 46, P[1] - 46] }), { s: 1 });
      return s;
    },
    steps: [
      ['判断', '不对。动量守恒式中要用绝对速度。$v_r$ 是 A 相对 B 的速度，A 的绝对速度等于牵连速度 v（随 B 向左）与相对速度 $v_r$ 的矢量和。'],
      ['正确的式子', '水平方向外力为零，系统初始静止，$p_x=0$。取向右为正，A 的绝对速度水平分量为 $v_rcosθ-v$：$$m_A(v_rcosθ-v)-m_Bv=0$$即 $m_A(v_rcosθ-v)=m_Bv$。']
    ]
  }],
  write: [['答：不对。动量守恒应使用绝对速度。A 的绝对速度水平分量为 $v_rcosθ-v$，正确的式子为'], '$m_A(v_rcosθ-v)=m_Bv$'],
  ans: '不对。应为 $m_A(v_rcosθ-v)=m_Bv$。', pit: ['相对速度不能直接代入动量守恒式。']
});

/* ---------- 第 7 题 两杆倒地 ---------- */
function p7svg(P, m1, m2) {
  const L = 200, y = 280, xg = 260, th = (70 - P.u) * RAD, k = (m2 - m1) / (m1 + m2) * L / 2, xc = t => xg - k * Math.cos(t);
  const C = [xc(th), y - L * Math.sin(th)], A = [C[0] - L * Math.cos(th), y], B = [C[0] + L * Math.cos(th), y], pts = [];
  for (let i = 0; i <= 30; i++) { const t = 70 * RAD - (70 * RAD - th) * i / 30; pts.push([xc(t), y - L * Math.sin(t)]); }
  return ground(20, 520, y) + D.ln(xg, 40, xg, y, 'dsh') + path(pts) + D.rod([A, C]) + D.rod([C, B]) + D.pin(...C) + D.txt(A[0] - 6, y - 12, 'A') + D.txt(B[0] + 8, y - 12, 'B') + D.txt(C[0], C[1] - 16, 'C') + D.note((A[0] + C[0]) / 2 - 24, (A[1] + C[1]) / 2, m1 === m2 ? 'm' : 'm₁') + D.note((B[0] + C[0]) / 2 + 26, (B[1] + C[1]) / 2, m1 === m2 ? 'm' : 'm₂');
}
reg({
  id: 'h32-7', nav: '7', short: '两杆倒地时 C 的轨迹', think: 1, no: '第 7 题',
  tag: 'P161 · 第 7 题 · 图 3-2-9', title: '两均质杆在光滑地面上分开倒下，C 点的轨迹是否与质量有关？',
  orig: '两均质直杆 AC 和 CB，长度相同，质量分别为 $m_1$ 和 $m_2$，两杆在点 C 由铰链连接，初始时维持在铅垂面内不动，如图 3-2-9 所示。设地面绝对光滑，两杆被释放后将分开倒向地面。问 $m_1$ 与 $m_2$ 相等或不相等时，C 点的运动轨迹是否相同？', given: 'AC = CB = l，质量 $m_1$、$m_2$；地面光滑；初始静止', ask: 'C 点轨迹是否与 $m_1$、$m_2$ 是否相等有关',
  kp: ['t32-8', 't32-6'], sum: ['C 点轨迹是否相同', '不同：相等时铅直线，不等时椭圆弧'],
  variants: [
    { label: 'm₁ = m₂', qz: { 0: ['地面光滑，系统水平方向有什么守恒？', ['质心的 x 坐标不变', '动量不守恒'], 0, '水平外力为零，初始静止。'] }, kst: { 0: ['t32-8'], 1: ['t32-6'] },
      params: { u: { label: '下落过程', min: 0, max: 68, step: 0.5, val: 20, fmt: v => `θ = ${Math.round(70 - v)}°` } }, anim: { k: 'u', speed: 25, mode: 'loop' }, tools: [animTool()],
      svg: P => p7svg(P, 1, 1),
      steps: [['质心守恒', '地面光滑，外力（重力、地面法向约束力）都铅直，$ΣF_x^{(e)}=0$；初始静止，系统质心的 x 坐标不变。两杆等长、两端都在地面上，两杆与地面夹角始终相等，设为 θ。'],
        ['C 的轨迹', '$m_1=m_2$ 时，质心在 C 的铅垂线上：$x_C$ = 常量，$y_C=lsinθ$。C 沿铅直线下落。']] },
    { label: 'm₁ ≠ m₂', kst: { 0: ['t32-6'] },
      params: { u: { label: '下落过程', min: 0, max: 68, step: 0.5, val: 20, fmt: v => `θ = ${Math.round(70 - v)}°` } }, anim: { k: 'u', speed: 25, mode: 'loop' }, tools: [animTool()],
      svg: P => p7svg(P, 1, 3),
      steps: [['C 的轨迹', '系统质心：$$x_G=x_C+#frac{l}{2}cosθ#frac{m_2-m_1}{m_1+m_2}$$= 常量。$x_C$ 随 θ 变化，$y_C=lsinθ$，C 的轨迹是一段椭圆弧（图中 $m_2=3m_1$），与 $m_1=m_2$ 时不同。']] }
  ],
  write: [['答：不同。地面光滑，水平外力为零且初始静止，系统质心 x 坐标不变。$m_1=m_2$ 时 C 沿铅直线下落；$m_1≠m_2$ 时 $x_C=x_G-#frac{l}{2}cosθ#frac{m_2-m_1}{m_1+m_2}$ 随 θ 变化，C 的轨迹为椭圆弧。']],
  ans: '不同。$m_1=m_2$ 时 C 沿铅直线下落；$m_1≠m_2$ 时 C 沿椭圆弧运动。', pit: []
});

/* ---------- 第 9 题 光滑面上的圆盘 ---------- */
function p9svg(P, k) {
  const t = P.t, O = [80 + (k ? 160 * t * t : 0), 150], ang = (k ? 0.6 : 2) * t * 360, R = 50;
  let s = circ(...O, R);
  for (let i = 0; i < 3; i++) s += D.ln(...O, ...pol(...O, R, ang + 120 * i), 'ln');
  s += dot(...O, 5) + D.txt(O[0] - 16, O[1] - 10, 'C') + D.note(380, 40, '俯视');
  if (!k) s += D.couple(...O, 70, false, 'M', { c: 'k' });
  else { const Pt = pol(...O, R, ang + 60); s += D.af(...Pt, 60, 0, { c: 'k', g: 0, l: 'F' }) + D.ln(60, 150, 420, 150, 'dsh'); }
  return s;
}
reg({
  id: 'h32-9', nav: '9', short: '光滑面上圆盘的运动', think: 1, no: '第 9 题',
  tag: 'P161 · 第 9 题', title: '光滑水平面上的圆盘受力偶或受常力作用，盘心如何运动？',
  orig: '在光滑水平面上放置一静止的均质圆盘，当它受一力偶的作用时，盘心将如何运动？盘心运动情况与力偶作用位置有关吗？如果圆盘面内受到一大小、方向都不变的力的作用，盘心将如何运动？盘心运动情况与此力的作用点有关吗？', given: '光滑水平面，均质圆盘初始静止', ask: '受力偶、受常力两种情况下盘心的运动',
  kp: ['t32-7'], sum: ['盘心的运动', '受力偶：静止，与位置无关；受常力：沿力的方向匀加速直线运动，与作用点无关'],
  variants: [
    { label: '受力偶', qz: { 0: ['受力偶作用时，盘心如何运动？', ['静止不动', '沿某方向移动'], 0, '力偶的主矢为零。'] }, kst: { 0: ['t32-7'] },
      params: { t: { label: '时间', min: 0, max: 1, step: 0.01, val: 0.3, fmt: v => v.toFixed(2) } }, anim: { k: 't', speed: 0.4, mode: 'loop' }, tools: [animTool()],
      svg: P => p9svg(P, 0),
      steps: [['解答', '力偶的主矢为零，由 $ma_C=ΣF^{(e)}=0$，且初始静止，盘心静止不动，圆盘绕盘心转动。与力偶作用在盘上的位置无关。']] },
    { label: '受常力', kst: { 0: ['t32-7'] },
      params: { t: { label: '时间', min: 0, max: 1.5, step: 0.01, val: 0.6, fmt: v => v.toFixed(2) } }, anim: { k: 't', speed: 0.4, mode: 'loop' }, tools: [animTool()],
      svg: P => p9svg(P, 1),
      steps: [['解答', '$ma_C=F$，F 为常力，盘心沿 F 的方向从静止开始做匀加速直线运动，$a_C=#frac{F}{m}$。与力的作用点无关，作用点只影响圆盘的转动。']] }
  ],
  write: [['答：受力偶时，主矢为零，盘心静止不动，与力偶位置无关。受大小、方向不变的力时，盘心沿力的方向做匀加速直线运动，$a_C=#frac{F}{m}$，与作用点无关。']],
  ans: '受力偶：盘心不动，与位置无关；受常力：盘心沿力的方向做匀加速直线运动，与作用点无关。', pit: []
});

/* ---------- 第 10 题 用质心运动定理解释现象 ---------- */
reg({
  id: 'h32-10', nav: '10', short: '用质心运动定理解释', think: 1, no: '第 10 题',
  tag: 'P161 · 第 10 题', title: '用质心运动定理解释三个现象',
  orig: '试用质心运动定理解释下列现象：（1）人在小船上走动，船向相反方向移动。（2）地心的运动与地球上物体的运动无关。（3）炮弹在空中爆炸，无论弹片怎样分散，其质心运动轨道不变。', given: '', ask: '逐一解释',
  kp: ['t32-8', 't32-7'], sum: ['三个现象', '均为内力不改变质心运动'],
  variants: [
    { label: '(1)', qz: { 0: ['人与船之间的摩擦力是什么力？', ['内力', '外力'], 0, '取人和船为系统。'] }, kst: { 0: ['t32-8'] },
      params: { u: { label: '人走过的距离', min: 0, max: 1, step: 0.005, val: 0.5, fmt: v => v.toFixed(2) + ' l' } }, anim: { k: 'u', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
      svg: P => { const B = boatSvg(P.u); return B.svg + D.ln(B.xc, 100, B.xc, 250, 'dsh h') + D.txt(B.xc + 14, 112, 'C'); },
      steps: [['解释', '取人和船为质点系。不计水的阻力，水平外力为零，初始静止，质心的水平位置不变。人与船间的摩擦力是内力，人向前走，船必向后移动，以保持质心不动。']] },
    { label: '(2)', kst: { 0: ['t32-7'] },
      steps: [['解释', '取地球和地球上的物体为质点系。物体与地球间的相互作用力是内力，不改变系统质心的运动。物体的质量与地球相比极小，系统质心与地心几乎重合，所以地心的运动与地球上物体的运动无关。']] },
    { label: '(3)', kst: { 0: ['t32-7'] },
      params: { t: { label: '时间 t', min: 0, max: BM.tmax, step: 0.01, val: 1.6, fmt: v => v.toFixed(2) + ' s' } }, anim: { k: 't', speed: 0.8, mode: 'loop' }, tools: [animTool()],
      svg: P => boomSvg(P.t, [40, 245], 10),
      steps: [['解释', '爆炸力是弹片之间的内力。不计空气阻力时，外力只有重力，$ma_C=mg$ 与爆炸前相同，所以弹片落地前，质心仍沿原抛物线运动。']] }
  ],
  write: [['答：（1）人和船组成的系统水平外力为零、初始静止，质心水平位置不变；摩擦力是内力，人向前，船向后。'], ['（2）物体与地球间的作用力是内力，不改变系统质心运动；物体质量相对地球极小，系统质心即地心。'], ['（3）爆炸力是内力，外力仍只有重力，质心运动与爆炸前相同。']],
  ans: '三种现象都说明内力不能改变质点系质心的运动。', pit: []
});

/* ---------- 第 11 题 ---------- */
reg({
  id: 'h32-11', nav: '11', short: '内力与各部分的动量', think: 1, no: '第 11 题',
  tag: 'P162 · 第 11 题', title: '为什么内力不改变质点系的动量，却能改变质点系内各部分的动量？', orig: '为什么说内力不改变质点系的动量，却能改变质点系内各部分的动量？', given: '', ask: '说明理由',
  kp: ['t32-4', 't32-5'], sum: ['内力与动量', '内力冲量总和为零；对某一部分而言是外力'],
  variants: [{
    qz: { 0: ['质点系内力的冲量之和是多少？', ['零', '不一定'], 0, '内力成对出现，等值反向。'] }, kst: { 0: ['t32-4'] },
    steps: [['解答', '内力总是成对出现，等值、反向，作用时间相同，内力冲量的矢量和为零，所以不改变质点系的总动量。若只取系统中的某一部分为研究对象，其余部分对它的作用力就成了外力，可以改变这部分的动量。如人船系统中，摩擦力使人向前、船向后，总动量仍为零。']]
  }],
  write: [['答：内力成对出现、等值反向，内力冲量的矢量和为零，不改变总动量。对系统内某一部分，其余部分的作用力是外力，能改变该部分的动量。']],
  ans: '内力冲量之和为零，不改变总动量；对某一部分来说它是外力，能改变该部分的动量。', pit: []
});

/* ---------- 第 12 题 塔轮 ---------- */
reg({
  id: 'h32-12', nav: '12', short: '塔轮轴承约束力', no: '第 12 题',
  tag: 'P162 · 第 12 题 · 图 3-2-10', title: '塔轮悬挂两重物，A 以加速度 a₁ 下降，求轴承 O 的约束力',
  orig: '如图 3-2-10 所示结构中，半径分别为 R、r 的圆轮固结在一起，总质量为 M，轮上绳子分别悬挂两重物 A 和 B，其质量分别为 $m_1$ 和 $m_2$，如 A 物体下降的加速度为 $a_1$，求轴承 O 点的约束力。',
  given: '两轮半径 R、r，固结，总质量 M；A 质量 $m_1$（挂在 R 上），B 质量 $m_2$（挂在 r 上）；A 下降加速度 $a_1$', ask: '轴承 O 的约束力',
  kp: ['t32-4', 't32-1'], sum: ['轴承 O 的约束力', '$F_{Ox}=0$，$F_{Oy}=(m_1+m_2+M)g-#frac{m_1R-m_2r}{R}a_1$'],
  variants: [{
    phn: ['读题', '选对象', '运动分析', '列方程', '求解'], ph: [0, 1, 2, 2, 3, 4], kst: { 1: ['t32-4'], 3: ['t32-1'] },
    qz: { 2: ['B 的加速度是多少？', ['$#frac{r}{R}a_1$（向上）', '$a_1$（向上）', '$#frac{R}{r}a_1$'], 0, '两轮角加速度相同，$α=#frac{a_1}{R}$，$a_2=rα$。'] },
    svg() {
      const O = [200, 110], R = 90, r = 55, A = [O[0] - R, 300], B = [O[0] + r, 250];
      let s = circ(...O, R) + circ(...O, r) + D.fixed(...O) + D.txt(O[0] - 18, O[1] + 6, 'O') + D.ln(...O, ...pol(...O, R, 140), 'ln') + D.note(...pol(...O, 70, 150), 'R') + D.ln(...O, ...pol(...O, r, 40), 'ln') + D.note(...pol(...O, 40, 25), 'r');
      s += D.ln(A[0], O[1], A[0], A[1] - 25, 'rope') + rect(A[0] - 22, A[1] - 25, 44, 40) + D.txt(A[0], A[1], 'A') + D.ln(B[0], O[1], B[0], B[1] - 20, 'rope') + rect(B[0] - 20, B[1] - 20, 40, 36) + D.txt(B[0], B[1] + 4, 'B');
      s += D.g(D.af(A[0] + 34, A[1] - 20, 40, 270, { c: 'r', g: 0, l: 'a_1', lp: [A[0] + 52, A[1] + 30] }) + D.af(B[0] + 32, B[1], 40, 90, { c: 'r', g: 0, l: 'a_2', lp: [B[0] + 50, B[1] - 46] }), { s: 2 });
      s += D.g(D.af(A[0], A[1] + 15, 36, 270, { g: 0, l: 'm_1g', lp: [A[0] - 30, A[1] + 50] }) + D.af(B[0], B[1] + 16, 36, 270, { g: 0, l: 'm_2g', lp: [B[0] - 28, B[1] + 52] }) + D.af(O[0] + 20, O[1] + 40, 36, 270, { g: 0, l: 'Mg', lp: [O[0] + 40, O[1] + 80] }) + D.af(O[0], O[1] - 6, 46, 90, { c: 'u', g: 0, l: 'F_{Oy}', lp: [O[0] + 28, O[1] - 52] }) + D.af(O[0] + 6, O[1], 46, 180, { c: 'u', g: 46, l: 'F_{Ox}', lp: [O[0] - 120, O[1] - 10] }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', '半径 R、r 的两轮固结，总质量 M，绕 O 转动。A（$m_1$）挂在大轮上，B（$m_2$）挂在小轮另一侧，A 以 $a_1$ 下降。求轴承 O 的约束力。'],
      ['选对象', '已知运动求约束力。取两轮与 A、B 组成的质点系，外力：重力 Mg、$m_1g$、$m_2g$，轴承约束力 $F_{Ox}$、$F_{Oy}$。绳的拉力是内力。'],
      ['运动分析', 'A 下降 $a_1$，轮的角加速度 $α=#frac{a_1}{R}$，B 上升，$a_2=rα=#frac{r}{R}a_1$。轮心不动，轮的动量为零。'],
      ['动量', '取 y 轴向上：$$p_x=0，p_y=-m_1v_1+m_2v_2$$$$#frac{dp_y}{dt}=-m_1a_1+m_2#frac{r}{R}a_1$$'],
      ['列方程', '动量定理投影式：$$#frac{dp_x}{dt}=F_{Ox}=0$$$$#frac{dp_y}{dt}=F_{Oy}-(M+m_1+m_2)g$$'],
      ['求解', '$$F_{Oy}=(M+m_1+m_2)g-#frac{m_1R-m_2r}{R}a_1$$$F_{Ox}=0$。']
    ]
  }],
  write: [['解：取整个系统，外力有 Mg、$m_1g$、$m_2g$、$F_{Ox}$、$F_{Oy}$。$a_2=#frac{r}{R}a_1$。'], '$p_y=-m_1v_1+m_2v_2$', '$#frac{dp_y}{dt}=-m_1a_1+m_2#frac{r}{R}a_1=F_{Oy}-(M+m_1+m_2)g$', '$F_{Oy}=(M+m_1+m_2)g-#frac{m_1R-m_2r}{R}a_1$', ['$F_{Ox}=0$。']],
  rd: ['B 与 A 在轮的两侧，A 下降则 B 上升。', '轮心不动，轮的动量为零。', '', '', '水平方向动量为零，$F_{Ox}=0$。'],
  ans: '$F_{Ox}=0$，$F_{Oy}=(m_1+m_2+M)g-#frac{m_1R-m_2r}{R}a_1$。', pit: ['B 的加速度是 $#frac{r}{R}a_1$，不是 $a_1$。']
});

/* ---------- 第 13 题 驳船 ---------- */
reg({
  id: 'h32-13', nav: '13', short: '驳船移动的距离', no: '第 13 题',
  tag: 'P162 · 第 13 题 · 图 3-2-11', title: '汽车和拖车在驳船上向船头移动 a，求驳船移动的距离',
  orig: '如图 3-2-11 所示，质量为 m 的驳船静止于水面上，船的中间有一质量为 $m_1$ 的汽车和质量为 $m_2$ 的拖车，若汽车和拖车向船头移动距离 a，不计水的阻力，求驳船移动的距离。',
  given: '驳船质量 m，汽车 $m_1$、拖车 $m_2$；车相对船向船头移动 a；初始静止，不计水的阻力', ask: '驳船移动的距离 Δx',
  kp: ['t32-8'], sum: ['驳船移动的距离', '$Δx=-#frac{(m_1+m_2)a}{m+m_1+m_2}$（向左）'],
  variants: [{
    phn: ['读题', '选对象、受力', '列方程', '求解', '检查'], ph: [0, 1, 2, 3],
    kst: { 1: ['t32-8'] },
    qz: { 2: ['汽车的绝对位移是多少？', ['a + Δx', 'a', 'a − Δx'], 0, '相对船移动 a，船本身移动 Δx。'] },
    params: { u: { label: '车相对船移动', min: 0, max: 1, step: 0.005, val: 0.5, fmt: v => v.toFixed(2) + ' a' } }, anim: { k: 'u', speed: 0.3, mode: 'bounce' }, tools: [animTool()],
    set: { 3: { u: 1 } },
    svg(P) {
      const a = 120, dx = -a * P.u / 3, bx = 300 + dx, y = 170, cx = bx - 60 + a * P.u;
      let s = waves(60, 560, y + 50) + `<path d="M${f(bx - 230)},${y} L${f(bx + 230)},${y} L${f(bx + 210)},${y + 40} L${f(bx - 200)},${y + 40} Z" class="body"/>` + rect(bx + 150, y - 70, 8, 70) + rect(bx + 170, y - 30, 30, 30);
      s += rect(cx - 70, y - 16, 56, 16) + rect(cx - 10, y - 30, 60, 30) + D.note(cx - 42, y - 22, 'm₂') + D.note(cx + 20, y - 36, 'm₁');
      s += D.ln(300, 60, 300, 250, 'dsh');
      s += D.g(D.dim(300, 270, bx, 270, 'Δx', { off: 14 }), { s: 3 }) + D.af(cx + 54, y - 50, 40, 0, { c: 'k', g: 0, l: '船头', lp: [cx + 114, y - 44] });
      return s;
    },
    steps: [
      ['读题', '驳船质量 m，静止；船中间的汽车 $m_1$ 和拖车 $m_2$ 相对船向船头（图中向右）移动 a。不计水的阻力，求驳船移动的距离。'],
      ['选对象、受力', '取驳船、汽车和拖车组成的质点系。外力：重力和浮力，都铅直，$ΣF_x^{(e)}=0$；初始静止，质心 x 坐标不变。'],
      ['列方程', '设驳船移动 Δx（向右为正），车的绝对位移为 a + Δx。质心坐标不变，即 $Σm_iΔx_i=0$：$$(m_1+m_2)(a+Δx)+mΔx=0$$'],
      ['求解', '$$Δx=-#frac{(m_1+m_2)a}{m+m_1+m_2}$$负号表示驳船向左（与车移动方向相反）移动。']
    ]
  }],
  write: [['解：取驳船、汽车和拖车组成的质点系，水平外力为零，初始静止，质心 x 坐标不变。设驳船位移为 Δx：'], '$(m_1+m_2)(a+Δx)+mΔx=0$', '$Δx=-#frac{(m_1+m_2)a}{m+m_1+m_2}$', ['答：驳船向左（与车移动方向相反）移动 $#frac{(m_1+m_2)a}{m+m_1+m_2}$。']],
  rd: ['', '车的位移用绝对位移 a + Δx。', '', ''],
  ans: '驳船向左移动 $#frac{(m_1+m_2)a}{m+m_1+m_2}$。', pit: ['车相对船移动 a，绝对位移是 a + Δx。']
});

/* ---------- 第 14 题 浮动起重机 ---------- */
const CRN = { m1: 2000, m2: 20000, L: 8, k: 26 };
const crnDx = th => -CRN.m1 * CRN.L * (Math.sin(60 * RAD) - Math.sin(th * RAD)) / (CRN.m1 + CRN.m2);
reg({
  id: 'h32-14', nav: '14', short: '浮动起重机的位移', no: '第 14 题',
  tag: 'P162 · 第 14 题 · 图 3-2-12', title: '起重杆从与铅垂线成 60° 转到 30°，求起重机的水平位移',
  orig: '如图 3-2-12 所示浮动式起重机吊起质量为 $m_1$ = 2000 kg 的重物 M，试求起重杆 OA 从与铅垂线成 60° 角转到 30° 角的位置时，起重机的水平位移。设起重机质量 $m_2$ = 20000 kg，杆长 OA = 8 m，开始时系统静止，水的阻力和杆的质量不计。',
  given: '$m_1$ = 2000 kg，$m_2$ = 20000 kg，OA = 8 m；杆与铅垂线夹角 60° → 30°；初始静止，不计水的阻力和杆重', ask: '起重机的水平位移',
  kp: ['t32-8', 't32-6'], sum: ['起重机的水平位移', '向左移动 0.266 m'],
  variants: [{
    phn: ['读题', '选对象', '位移关系', '列方程', '求解'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t32-8'], 3: ['t32-6'] },
    qz: { 2: ['杆转到 30° 时，重物相对起重机向哪边移动？', ['向右（靠近 O）', '向左'], 0, '重物到 O 的水平距离由 8sin60° 变为 8sin30°。'] },
    params: { th: { label: '杆与铅垂线夹角', min: 30, max: 60, step: 0.5, val: 60, fmt: v => n1(v) + '°' } }, anim: { k: 'th', speed: 10, mode: 'bounce' }, tools: [animTool()],
    set: { 0: { th: 60 }, 4: { th: 30 } },
    readout: P => `θ = ${n1(P.th)}°：重物相对 O 的水平距离 8sinθ = ${(8 * Math.sin(P.th * RAD)).toFixed(3)} m，起重机位移 <b>${crnDx(P.th).toFixed(3)} m</b>`,
    svg(P) {
      const k = CRN.k, dx = crnDx(P.th) * k, O = [300 + dx, 230], A = pol(...O, CRN.L * k, 90 + P.th), My = A[1] + 110;
      let s = D.wall(60, 150, 300, 1) + D.ln(10, 230, 60, 230, 'gl') + waves(80, 520, 262);
      s += rect(O[0] - 60, 230, 220, 40) + `<path d="M${f(O[0] - 60)},270 L${f(O[0] + 50)},320 L${f(O[0] + 160)},270" class="dsh"/>` + circ(O[0] + 90, 214, 16) + D.rod([O, A]) + D.ln(A[0], A[1], O[0] + 90, 214, 'rope') + D.pin(...O) + D.pin(...A, { r: 6 });
      s += D.ln(...A, A[0], My - 20, 'rope') + rect(A[0] - 18, My - 20, 36, 36) + D.txt(A[0] - 30, My + 4, 'M') + D.txt(O[0] + 14, O[1] - 8, 'O') + D.txt(A[0] - 2, A[1] - 14, 'A');
      s += D.ln(O[0], O[1], O[0], O[1] - 200, 'dsh') + D.arc(...O, 60, 90, 90 + P.th, 'θ', { lo: 14 });
      s += D.g(D.ln(300, 200, 300, 330, 'dsh h') + D.dim(300, 330, O[0], 330, '', {}), { s: 4 });
      return s;
    },
    steps: [
      ['读题', '起重机质量 $m_2$ = 20000 kg，重物 $m_1$ = 2000 kg，OA = 8 m。起重杆与铅垂线的夹角由 60° 转到 30°，求起重机的水平位移。'],
      ['选对象', '取起重机、杆和重物组成的质点系。外力：重力和浮力，都铅直；不计水的阻力，$ΣF_x^{(e)}=0$，初始静止，质心 x 坐标不变。'],
      ['位移关系', '重物在 O 左侧，到 O 的水平距离为 8sinθ。θ 由 60° 变为 30°，重物相对起重机向右移动：$$8(sin60°-sin30°)=2.928 #t{m}$$设起重机向右移动 Δx，重物的绝对位移为 2.928 + Δx。'],
      ['列方程', '质心坐标不变，$Σm_iΔx_i=0$：$$m_1(2.928+Δx)+m_2Δx=0$$'],
      ['求解', '$$Δx=-#frac{2000*2.928}{2000+20000}=-0.266 #t{m}$$起重机向左移动 0.266 m。']
    ]
  }],
  write: [['解：取起重机、杆和重物组成的质点系，水平外力为零，初始静止，质心 x 坐标不变。重物相对起重机向右移动 $8(sin60°-sin30°)=2.928 #t{m}$，设起重机位移为 Δx：'], '$m_1(2.928+Δx)+m_2Δx=0$', '$Δx=-#frac{2000*2.928}{22000}=-0.266 #t{m}$', ['答：起重机向左移动 0.266 m。']],
  rd: ['重物的绝对位移 = 相对起重机的位移 + 起重机的位移。', '', '负号表示向左。', ''],
  ans: '起重机向左移动 0.266 m。', pit: ['重物的位移要用绝对位移 2.928 + Δx。']
});

/* ---------- 第 15 题 曲柄滑杆机构 ---------- */
const S15 = { O: [180, 200], l: 100 };
reg({
  id: 'h32-15', nav: '15', short: '曲柄滑杆的质心运动', no: '第 15 题',
  tag: 'P162 · 第 15 题 · 图 3-2-13', title: '曲柄滑杆机构：求质心的运动方程和轴 O 的最大水平约束力',
  orig: '如图 3-2-13 所示曲柄滑杆机构中，曲柄以等角速度 ω 绕 O 转动。开始时，曲柄 OA 水平向右。已知曲柄的质量为 $m_1$，滑块 A 的质量为 $m_2$，滑杆的质量为 $m_3$，曲柄的质心在 OA 的中点，OA = l；滑杆的质心在 C。求：（1）机构质量中心的运动方程；（2）作用在轴 O 处的最大水平约束力。',
  given: 'OA = l，ω 为常量，t = 0 时 OA 水平向右；曲柄 $m_1$（质心在中点），滑块 $m_2$，滑杆 $m_3$（质心 C 距滑槽 $#frac{l}{2}$）', ask: '（1）质心运动方程；（2）轴 O 的最大水平约束力',
  kp: ['t32-6', 't32-7'], sum: ['质心运动方程；轴 O 最大水平约束力', '$x_C=#frac{m_3l}{2M}+#frac{m_1+2m_2+2m_3}{2M}lcosωt$，$y_C=#frac{m_1+2m_2}{2M}lsinωt$（$M=m_1+m_2+m_3$）；$F_{xmax}=#frac{1}{2}(m_1+2m_2+2m_3)lω^2$'],
  variants: [{
    phn: ['读题', '各部分质心', '质心运动方程', '质心运动定理', '求解'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t32-6'], 3: ['t32-7'] },
    qz: { 3: ['轴 O 处的水平约束力取最大值时，曲柄在什么位置？', ['水平（cosωt = ±1）', '铅直'], 0, '$F_x$ 与 cosωt 成正比。'] },
    params: { ph: { label: '转角 ωt', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' } }, anim: { k: 'ph', speed: 70, mode: 'loop' }, tools: [animTool()],
    set: { 4: { ph: 0 } },
    readout: P => `图中三者质量相等。ωt = ${Math.round(P.ph)}°：$F_x=-#frac{1}{2}(m_1+2m_2+2m_3)lω^2cosωt$，cosωt = ${sgn(Math.cos(P.ph * RAD))}`,
    svg(P) {
      const { O, l } = S15, c = Math.cos(P.ph * RAD), sn = Math.sin(P.ph * RAD), A = [O[0] + l * c, O[1] - l * sn], xs = A[0], Cg = [xs + l / 2, O[1]];
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${l}" class="dsh"/>` + D.hatch(360, O[1] - 16, 470, O[1] - 16, -1) + D.hatch(360, O[1] + 16, 470, O[1] + 16, 1);
      s += rect(xs - 14, O[1] - 110, 28, 220) + `<rect x="${f(xs - 6)}" y="${f(O[1] - 104)}" width="12" height="208" class="hole"/>` + rect(xs + 14, O[1] - 6, 200, 12) + D.txt(xs + 214, O[1] + 26, 'D');
      s += D.fixed(...O) + D.rod([O, A]) + `<rect x="${f(xs - 6)}" y="${f(A[1] - 9)}" width="12" height="18" class="body"/>` + D.pin(...O) + D.pin(...A, { r: 4 }) + dot(...Cg, 4) + D.txt(Cg[0] + 2, Cg[1] - 14, 'C');
      s += D.txt(O[0] - 18, O[1] - 8, 'O') + D.txt(xs + 24, A[1] - 8, 'A') + D.ln(O[0] - 130, O[1], O[0] + 330, O[1], 'dsh') + D.txt(O[0] + 340, O[1] + 5, 'x') + D.arrow(O[0], O[1], O[0], O[1] - 140, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 12, O[1] - 134] });
      s += D.couple(...O, 40, false, 'ω', { c: 'k', a1: 120, a2: 170, lp: [O[0] - 40, O[1] - 40] });
      const G = t => [O[0] + l / 6 + 5 * l / 6 * Math.cos(t), O[1] - l / 2 * Math.sin(t)], pts = [];
      for (let i = 0; i <= 48; i++) pts.push(G(2 * Math.PI * i / 48));
      s += D.g(path(pts) + dot(...G(P.ph * RAD), 5) + D.txt(G(P.ph * RAD)[0] - 10, G(P.ph * RAD)[1] + 22, 'G'), { s: 2 });
      s += D.g(D.ai(O[0] - 6, O[1] + 2, 40, 0, { c: 'u', g: 0, l: 'F_x', lp: [O[0] - 40, O[1] + 26] }), { s: 3 });
      return s;
    },
    steps: [
      ['读题', '曲柄 OA = l 以 ω 匀速转动，t = 0 时水平向右。曲柄 $m_1$，滑块 A $m_2$，滑杆 $m_3$，滑杆质心 C 在滑槽右侧 $#frac{l}{2}$ 处。求质心运动方程和轴 O 的最大水平约束力。'],
      ['各部分质心', 'φ = ωt，以 O 为原点：曲柄质心 $(#frac{l}{2}cosωt，#frac{l}{2}sinωt)$；滑块 A $(lcosωt，lsinωt)$；滑杆质心 C $(lcosωt+#frac{l}{2}，0)$。'],
      ['质心运动方程', '记 $M=m_1+m_2+m_3$，代入 $x_C=#frac{Σm_ix_i}{M}$：$$x_C=#frac{m_3l}{2M}+#frac{m_1+2m_2+2m_3}{2M}lcosωt$$$$y_C=#frac{m_1+2m_2}{2M}lsinωt$$质心 G 沿椭圆运动。'],
      ['质心运动定理', '水平外力只有轴 O 处的 $F_x$（滑杆导轨光滑，约束力铅直）：$$Ma_{Cx}=F_x$$$$F_x=-#frac{1}{2}(m_1+2m_2+2m_3)lω^2cosωt$$'],
      ['最大值', 'cosωt = ±1 时：$$F_{xmax}=#frac{1}{2}(m_1+2m_2+2m_3)lω^2$$']
    ]
  }],
  write: [['解：（1）以 O 为原点，φ = ωt。'], '$x_C=#frac{m_1#frac{l}{2}cosωt+m_2lcosωt+m_3(lcosωt+#frac{l}{2})}{m_1+m_2+m_3}=#frac{m_3l}{2(m_1+m_2+m_3)}+#frac{m_1+2m_2+2m_3}{2(m_1+m_2+m_3)}lcosωt$', '$y_C=#frac{m_1#frac{l}{2}sinωt+m_2lsinωt}{m_1+m_2+m_3}=#frac{m_1+2m_2}{2(m_1+m_2+m_3)}lsinωt$', ['（2）$(m_1+m_2+m_3)a_{Cx}=F_x$：'], '$F_x=-#frac{1}{2}(m_1+2m_2+2m_3)lω^2cosωt$', '$F_{xmax}=#frac{1}{2}(m_1+2m_2+2m_3)lω^2$'],
  rd: ['', '滑杆质心 C 在滑槽右侧 l/2，随滑槽平移。', '滑杆的 y 坐标始终为零。', '', '对 $x_C$ 求二阶导数乘总质量。', ''],
  ans: '（1）$x_C=#frac{m_3l}{2(m_1+m_2+m_3)}+#frac{m_1+2m_2+2m_3}{2(m_1+m_2+m_3)}lcosωt$，$y_C=#frac{m_1+2m_2}{2(m_1+m_2+m_3)}lsinωt$；（2）$F_{xmax}=#frac{1}{2}(m_1+2m_2+2m_3)lω^2$。',
  pit: ['滑杆只沿 x 方向平移，y 坐标为零。']
});
})();
