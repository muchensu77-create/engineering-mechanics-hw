/* ================= 模块三 任务三 动量矩定理：知识点、例题、作业 ================= */
(() => {
taskDesc('t33', '研究转动的动力学。质点系对固定点（轴）的动量矩对时间的导数，等于外力对该点（轴）之矩；用于定轴转动刚体即 $J_zα=ΣM_z$。');

/* ---------- 局部辅助 ---------- */
const PHN = ['读题', '选对象', '受力与运动分析', '列方程', '求解'];
const PHJ = ['读题', '分解', '查公式', '平行移轴', '求和'];
const PHT = ['读题', '分析', '结论'];
const n2 = v => (Math.round(v * 100) / 100).toFixed(2);
const n3 = v => (Math.round(v * 1000) / 1000).toFixed(3);
const sg = v => (v < -0.0005 ? '−' : '') + n2(Math.abs(v));
const cir = (c, r, cls = 'body', o = {}) => `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" class="${cls}"${at(o)}/>`;
const box = (cx, top, w, h, o = {}) => `<rect x="${f(cx - w / 2)}" y="${f(top)}" width="${w}" height="${h}" class="body"${at(o)}/>`;
const rope = (p, q, o = {}) => D.ln(p[0], p[1], q[0], q[1], 'rope', o);
const mark = (c, r, deg, o = {}) => D.ln(c[0], c[1], ...pol(c[0], c[1], r, deg), 'dsh', o);
const ceil = (x1, x2, y, o = {}) => D.hatch(x1, y, x2, y, -1, o);
// 平移 d 后的尺寸线（d 沿 D.dim 的法向，正负决定在哪一侧）
const dimO = (p, q, d, label, o = {}) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; return D.dim(p[0] + nx * d, p[1] + ny * d, q[0] + nx * d, q[1] + ny * d, label, Object.assign({ off: d > 0 ? 12 : -12 }, o)); };
const hot = o => Object.assign({ style: 'fill:var(--hl);opacity:.55' }, o);
// 播放：每帧按 rate(P)（每秒）推进，apply 把增量写回
function spin(w, rate, apply) {
  const b = w.el.querySelector('.wplay'); let raf = 0, last = 0;
  const tick = ts => { if (!w.el.isConnected) return; if (last) { apply(rate(w.P) * Math.min(0.05, (ts - last) / 1000)); w.upd(); } last = ts; raf = requestAnimationFrame(tick); };
  b.onclick = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; b.textContent = '播放'; } else { b.textContent = '暂停'; raf = requestAnimationFrame(tick); } };
}
// 过点 Q、方向 u 的直线，截在 0..W × 0..H 内
const clipL = (Q, u, W, H) => { let t0 = -1e4, t1 = 1e4; [[u[0], Q[0], W], [u[1], Q[1], H]].forEach(([d, q, m]) => { if (Math.abs(d) < 1e-9) return; const a = (0 - q) / d, b = (m - q) / d; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }); return D.ln(Q[0] + u[0] * t0, Q[1] + u[1] * t0, Q[0] + u[0] * t1, Q[1] + u[1] * t1, 'dsh'); };
const PLAY = '<button class="btn wplay">播放</button>';

/* ================= 知识点 ================= */
kp({
  id: 't33-1', task: 't33', title: '质点的动量矩',
  sum: '质点的动量 mv 对点 O 之矩称为质点对点 O 的动量矩：$M_O(mv)=r*mv$，是矢量；mv 在 Oxy 面内的投影对 O 之矩为对 z 轴的动量矩，是代数量。',
  how: '平面问题按力对点之矩计算：$M_O(mv)=±mv·d$，d 为 O 到速度作用线的垂直距离，逆时针为正，单位 kg·m²/s。',
  w(el) {
    const w = sliderW(el, '0 0 460 320', [
      { k: 'a', label: '速度方向', min: 0, max: 359, step: 1, val: 120, fmt: v => Math.round(v) + '°' },
      { k: 't', label: '质点位置', min: 0, max: 1, step: 0.01, val: 0.3, fmt: v => Math.round(v * 100) + '%' }
    ], P => {
      const O = [110, 220], P0 = [280, 160], u = [Math.cos(P.a * RAD), -Math.sin(P.a * RAD)], k = (P.t - 0.5) * 180;
      const Q = [P0[0] + u[0] * k, P0[1] + u[1] * k];
      const tt = (O[0] - Q[0]) * u[0] + (O[1] - Q[1]) * u[1], foot = [Q[0] + u[0] * tt, Q[1] + u[1] * tt];
      const rx = (Q[0] - O[0]) / 100, ry = (O[1] - Q[1]) / 100, cr = rx * Math.sin(P.a * RAD) - ry * Math.cos(P.a * RAD), M = 2 * 3 * cr;
      let s = clipL(Q, u, 460, 320);
      if (Math.abs(cr) > 0.08) s += D.ln(...O, ...foot, 'dsh h') + D.rt(...foot, angOf([O[0] - foot[0], O[1] - foot[1]]), P.a, 8) + D.note((O[0] + foot[0]) / 2 - 12 * u[0], (O[1] + foot[1]) / 2 - 12 * u[1] + 4, 'd', { c: 'r' });
      s += D.arrow(...O, ...Q, { c: 'g', h: 10, w: 4, l: 'r', lp: [(O[0] + Q[0]) / 2 + 10 * u[1], (O[1] + Q[1]) / 2 - 10 * u[0] + 5] });
      s += D.af(...Q, 64, P.a, { g: 0, l: 'mv' }) + `<circle cx="${f(Q[0])}" cy="${f(Q[1])}" r="5" class="kdot"/>` + `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>` + D.txt(O[0] - 14, O[1] + 18, 'O') + D.txt(Q[0] - 14 * u[1] - 10 * u[0], Q[1] + 14 * u[0] - 10 * u[1] + 6, 'Q');
      return [s, `m = 2 kg，v = 3 m/s，d = ${n2(Math.abs(cr))} m<br>$M_O(mv)=±mv·d$ = <b>${sg(M)} kg·m²/s</b>（${M > 0.005 ? '逆时针' : M < -0.005 ? '顺时针' : '速度作用线过 O'}）。质点沿速度方向移动，d 不变，动量矩不变。`];
    }, PLAY);
    playW(w, 't', 0.004, 1, 0);
  }
});

kp({
  id: 't33-2', task: 't33', title: '质点系与刚体的动量矩',
  sum: '质点系对 z 轴的动量矩 $L_z=ΣM_z(m_iv_i)$。平移刚体按质量集中于质心的质点计算；定轴转动刚体 $L_z=J_zω$。',
  how: '定轴转动刚体上各点 $v_i=r_iω$：$L_z=Σm_iv_ir_i=ωΣm_ir_i^2=J_zω$。物体系统的动量矩是各部分动量矩的代数和。',
  w(el) {
    let ph = 20;
    const ms = [[2, 0.3, 0], [1, 0.6, 120], [1.5, 0.9, 240]];
    const w = sliderW(el, '0 0 460 360', [{ k: 'w', label: '角速度 ω', min: 0.5, max: 3, step: 0.1, val: 1.5, fmt: v => n1(v) + ' rad/s' }], P => {
      const O = [230, 190], k = 110;
      let s = cir(O, 0.9 * k + 6, 'dsh') + D.couple(...O, 0.9 * k + 22, false, 'ω', { c: 'u', a1: 60, a2: 120, lp: [O[0], O[1] - 0.9 * k - 34] });
      ms.forEach(([m, r, a0], i) => {
        const p = pol(...O, r * k, ph + a0), L = r * P.w * 20;
        s += D.rod([O, p]) + cir(p, 6 + m * 2.5, 'pinc') + D.af(...p, L, ph + a0 + 90, { c: 'u', g: 8, l: 'v_' + (i + 1) }) + D.txt(...pol(...p, 22, ph + a0 - 60), 'm_' + (i + 1));
      });
      s += D.pin(...O, { r: 5 }) + D.txt(...pol(...O, 18, ph + 180), 'O');
      const J = ms.reduce((a, [m, r]) => a + m * r * r, 0);
      return [s, `$m_1$ = 2 kg、$m_2$ = 1 kg、$m_3$ = 1.5 kg，$r_i$ = 0.3、0.6、0.9 m，$v_i=r_iω$<br>$L_z=Σm_iv_ir_i=(Σm_ir_i^2)ω$ = ${n3(J)} × ${n1(P.w)} = <b>${n2(J * P.w)} kg·m²/s</b> = $J_zω$`];
    }, PLAY);
    spin(w, P => P.w / RAD, d => { ph = (ph + d) % 360; });
  }
});

kp({
  id: 't33-3', task: 't33', title: '转动惯量',
  sum: '刚体内各质点的质量与其到转轴垂直距离平方的乘积之和：$J_z=Σm_ir_i^2$，质量连续分布时 $J_z=∫r^2#t{d}m$。',
  how: '转动惯量是刚体转动惯性的度量，恒为正，单位 kg·m²；取决于质量的大小和分布，与运动状态无关；同一刚体对不同的轴 J 不同。',
  w(el) {
    sliderW(el, '0 0 460 340', [{ k: 'r', label: '质点到轴的距离 r', min: 0.1, max: 0.5, step: 0.01, val: 0.25, fmt: v => n2(v) + ' m' }], P => {
      const O = [230, 165], k = 300, R = P.r * k;
      let s = cir(O, R, 'dsh');
      [0, 90, 180, 270].forEach(a => { const p = pol(...O, R, a + 30); s += D.rod([O, p]) + cir(p, 9, 'pinc'); });
      s += D.pin(...O, { r: 5 }) + D.txt(O[0] - 4, O[1] + 26, 'O') + D.note(...pol(...O, R / 2, 75).map((v, i) => v + (i ? 4 : 10)), 'r', { c: 'r' });
      const J = 4 * 0.5 * P.r * P.r;
      return [s, `4 个 0.5 kg 的质点，总质量 2 kg 不变：$J_z=Σm_ir_i^2$ = 4 × 0.5 × ${n2(P.r)}² = <b>${n3(J)} kg·m²</b><br>同一力矩 M = 0.1 N·m 作用下 $α=#frac{M}{J_z}$ = <b>${n2(0.1 / J)} rad/s²</b>：J 越大，转动状态越难改变。`];
    });
  }
});

kp({
  id: 't33-4', task: 't33', title: '简单形状的转动惯量',
  sum: '均质细杆对端点轴 $J_z=#frac{1}{3}ml^2$；均质细圆环对中心轴 $J_z=mR^2$；均质薄圆盘对中心轴 $J_z=#frac{1}{2}mR^2$。',
  how: '其他形状查表 3-3-1，注意表中 J 是对哪根轴的：细杆对中点轴 $#frac{1}{12}ml^2$，实心球对直径轴 $#frac{2}{5}mR^2$。',
  w(el) {
    stepW(el, '0 0 460 270', ['细杆·端点轴', '细杆·中点轴', '细圆环', '薄圆盘'], k => {
      let s = '';
      if (k < 2) {
        const y = 130, ax = k ? 230 : 80;
        s += `<rect x="80" y="${y - 6}" width="300" height="12" class="body"/>` + D.arrow(ax, 220, ax, 30, { c: 'ax', h: 9, w: 4, l: k ? 'z_C' : 'z', lp: [ax + 16, 40] });
        if (!k) s += `<rect x="250" y="${y - 6}" width="14" height="12"${at(hot())}/>` + D.dim(80, 168, 250, 168, 'x', { off: 12 }) + D.note(257, y - 14, 'dx');
        else s += `<circle cx="230" cy="${y}" r="4" class="kdot"/>` + D.txt(244, y + 26, 'C');
        s += D.dim(80, 236, 380, 236, 'l', { off: 12 });
      } else {
        const O = [230, 135], R = 105;
        if (k === 2) s += `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" style="fill:none;stroke:var(--ink);stroke-width:7"/>` + `<path d="M${f(pol(...O, R, 200)[0])},${f(pol(...O, R, 200)[1])} A${R},${R} 0 0 0 ${f(pol(...O, R, 216)[0])},${f(pol(...O, R, 216)[1])}" style="fill:none;stroke:var(--hl);stroke-width:9"/>` + D.txt(...pol(...O, R + 22, 208), 'm_i');
        else s += cir(O, R) + `<circle cx="${O[0]}" cy="${O[1]}" r="62" style="fill:none;stroke:var(--hl);stroke-width:12;opacity:.6"/>` + D.note(...pol(...O, 78, 150), 'dr') + D.ln(...O, ...pol(...O, 62, 200), 'dsh h') + D.note(...pol(...O, 34, 222), 'r', { c: 'r' });
        s += D.ln(...O, ...pol(...O, R, 35), 'ln') + D.txt(...pol(...O, R * 0.55, 50), 'R') + `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>` + D.txt(O[0] - 4, O[1] + 22, 'O') + D.note(O[0], O[1] + R + 26, 'z 轴过 O，垂直于纸面');
      }
      return [s, [
        '取微段 dx，$#t{d}m=#frac{m}{l}#t{d}x$：$J_z=∫_0^lx^2#frac{m}{l}#t{d}x=#frac{1}{3}ml^2$<br>m = 2 kg，l = 1 m：$J_z$ = <b>0.667 kg·m²</b>',
        '$J_{zC}=#frac{1}{12}ml^2$<br>m = 2 kg，l = 1 m：$J_{zC}$ = <b>0.167 kg·m²</b>，是端点轴的 1/4',
        '各微段到轴的距离都是 R：$J_z=Σm_iR^2=mR^2$<br>m = 2 kg，R = 0.5 m：$J_z$ = <b>0.5 kg·m²</b>',
        '分成同心细圆环，$#t{d}m=#frac{2m}{R^2}r#t{d}r$：$J_z=∫_0^Rr^2#frac{2m}{R^2}r#t{d}r=#frac{1}{2}mR^2$<br>m = 2 kg，R = 0.5 m：$J_z$ = <b>0.25 kg·m²</b>'][k]];
    });
  }
});

kp({
  id: 't33-5', task: 't33', title: '回转半径',
  sum: '$ρ_z=#sqrt{#frac{J_z}{m}}$，$J_z=mρ_z^2$：设想把全部质量集中在距轴 $ρ_z$ 处，对该轴的转动惯量不变。',
  how: '$ρ_z$ 只与几何形状和尺寸有关，与材料无关：圆盘 $ρ=#frac{R}{#sqrt{2}}$=0.707R，细杆对中点轴 $ρ=#frac{l}{#sqrt{12}}$=0.289l，细圆环 ρ = R。',
  w(el) {
    sliderW(el, '0 0 460 300', [
      { k: 'R', label: '圆盘半径 R', min: 0.2, max: 0.45, step: 0.01, val: 0.35, fmt: v => n2(v) + ' m' },
      { k: 'm', label: '质量 m', min: 1, max: 10, step: 0.5, val: 4, fmt: v => n1(v) + ' kg' }
    ], P => {
      const O = [230, 150], k = 300, R = P.R * k, rho = R / Math.SQRT2;
      let s = cir(O, R) + `<circle cx="${O[0]}" cy="${O[1]}" r="${f(rho)}" style="fill:none;stroke:var(--res);stroke-width:5;opacity:.7"/>`;
      s += D.ln(...O, ...pol(...O, R, 20), 'ln') + D.txt(...pol(...O, R * 0.72, 30), 'R') + D.ln(...O, ...pol(...O, rho, 200), 'dsh r') + D.txt(...pol(...O, rho * 0.55, 215), 'ρ');
      s += `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>` + D.txt(O[0] + 2, O[1] + 24, 'O');
      const J = 0.5 * P.m * P.R * P.R, r = P.R / Math.SQRT2;
      return [s, `$J_z=#frac{1}{2}mR^2$ = <b>${n3(J)} kg·m²</b>，$ρ_z=#sqrt{#frac{J_z}{m}}=#frac{R}{#sqrt{2}}$ = <b>${n3(r)} m</b><br>质量集中在半径 ρ 的细圆环上：$mρ_z^2$ = ${n1(P.m)} × ${n3(r)}² = ${n3(P.m * r * r)} kg·m²。ρ 与 m 无关。`];
    });
  }
});

kp({
  id: 't33-6', task: 't33', title: '平行移轴定理',
  sum: '$J_z=J_{zC}+md^2$：刚体对任一轴的转动惯量，等于对过质心的平行轴的转动惯量加上质量与两轴距离平方的乘积。',
  how: '只能从质心轴往外移；在一组平行轴中，过质心的轴 J 最小。两轴都不过质心时，先移回质心轴再移出去。',
  w(el) {
    sliderW(el, '0 0 460 350', [{ k: 'd', label: '转轴到质心的距离 d', min: -0.5, max: 0.5, step: 0.01, val: 0.3, fmt: v => n2(v) + ' m' }], P => {
      const y = 80, c = 230, k = 300, ax = c + P.d * k, J = 0.25 + 3 * P.d * P.d, base = 330, sy = 150;
      let s = `<rect x="80" y="${y - 6}" width="300" height="12" class="body"/>` + `<circle cx="${c}" cy="${y}" r="4" class="kdot"/>` + D.txt(c, y + 26, 'C');
      s += D.ln(c, y - 40, c, y + 40, 'dsh') + D.arrow(ax, y + 50, ax, y - 52, { c: 'ax', h: 9, w: 4, l: 'z', lp: [ax + 12, y - 46] });
      if (Math.abs(P.d) > 0.04) s += D.dim(c, y + 60, ax, y + 60, 'd', { off: P.d > 0 ? 12 : -12 });
      let d = '';
      for (let i = 0; i <= 40; i++) { const x = -0.5 + i / 40; d += (i ? 'L' : 'M') + f(c + x * k) + ',' + f(base - (0.25 + 3 * x * x) * sy); }
      s += D.ln(70, base, 390, base, 'ln') + D.ln(c, base, c, base - 160, 'dsh') + `<path d="${d}" style="fill:none;stroke:var(--res);stroke-width:2"/>` + D.note(398, base + 4, 'd', { a: 'start' }) + D.txt(c + 8, base - 164, 'J_z', 'pt', { a: 'start' });
      s += `<circle cx="${f(ax)}" cy="${f(base - J * sy)}" r="5" class="kdot"/>` + D.ln(ax, base - J * sy, ax, base, 'dsh h');
      return [s, `m = 3 kg，l = 1 m，$J_{zC}=#frac{1}{12}ml^2$ = 0.25 kg·m²<br>$J_z=J_{zC}+md^2$ = 0.25 + 3 × ${n2(Math.abs(P.d))}² = <b>${n3(J)} kg·m²</b>${Math.abs(Math.abs(P.d) - 0.5) < 0.005 ? '，即端点轴的 $#frac{1}{3}ml^2$' : Math.abs(P.d) < 0.005 ? '，最小' : ''}`];
    });
  }
});

kp({
  id: 't33-7', task: 't33', title: '转动惯量的实验测定',
  sum: '形状复杂的物体用实验测转动惯量。摆动法：把物体悬挂在轴 O 上做微幅摆动，测出周期 T，则 $J_O=#frac{T^2mgl}{4π^2}$。',
  how: 'l 为重心 C 到轴 O 的距离。对质心轴的转动惯量再用平行移轴定理 $J_C=J_O-ml^2$。三线摆法：$J=(#frac{T}{2π})^2#frac{mgr^2}{l}$。',
  w(el) {
    const w = sliderW(el, '0 0 460 330', [
      { k: 'l', label: '重心到悬挂轴的距离 l', min: 0.1, max: 0.45, step: 0.01, val: 0.3, fmt: v => n2(v) + ' m' },
      { k: 't', label: '时间 t', min: 0, max: 6, step: 0.01, val: 0, fmt: v => n2(v) + ' s' }
    ], P => {
      const m = 2, R = 0.1, JO = 0.5 * m * R * R + m * P.l * P.l, T = 2 * Math.PI * Math.sqrt(JO / (m * 9.8 * P.l));
      const O = [230, 40], k = 500, ph = 14 * Math.cos(2 * Math.PI * P.t / T), C = pol(...O, P.l * k, -90 + ph);
      let s = ceil(190, 270, O[1] - 8) + D.ln(O[0], O[1], O[0], O[1] + 290, 'dsh') + D.rod([O, C]) + cir(C, R * k) + D.pin(...O) + `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="4" class="kdot"/>` + D.txt(O[0] - 18, O[1] + 6, 'O') + D.txt(C[0] + 16, C[1] + 6, 'C');
      s += D.arc(...O, 60, -90, -90 + ph, '') ;
      return [s, `m = 2 kg，圆盘 R = 0.1 m（杆重不计），测得 T = <b>${n3(T)} s</b><br>$J_O=#frac{T^2mgl}{4π^2}$ = ${n3(JO)} kg·m²，$J_C=J_O-ml^2$ = <b>${n3(JO - m * P.l * P.l)} kg·m²</b>，与 l 无关。`];
    }, PLAY);
    playW(w, 't', 1 / 60, 6, 0);
  }
});

kp({
  id: 't33-8', task: 't33', title: '动量矩定理',
  sum: '质点系对固定点 O 的动量矩对时间的一阶导数，等于外力对同一点之矩的矢量和：$#frac{#t{d}L_O}{#t{d}t}=ΣM_O(F^{(e)})$；对固定轴 $#frac{#t{d}L_z}{#t{d}t}=ΣM_z(F^{(e)})$。',
  how: '内力成对出现，对任一点之矩的和为零，不出现在方程中。只适用于固定点或固定轴。单个质点：$#frac{#t{d}}{#t{d}t}M_O(mv)=M_O(F)$。',
  w(el) {
    sliderW(el, '0 0 460 300', [
      { k: 'M', label: '力偶矩 M', min: 0, max: 30, step: 0.5, val: 18, fmt: v => n1(v) + ' N·m' },
      { k: 't', label: '时间 t', min: 0, max: 2, step: 0.01, val: 1, fmt: v => n2(v) + ' s' }
    ], P => {
      const J = 0.4, R = 0.2, m = 5, MO = P.M - m * 9.8 * R, a = MO * R / (J + m * R * R), v = a * P.t, Lo = MO * P.t;
      const O = [110, 80], r = 56, bx = O[0] + r, by = 190;
      let s = cir(O, r) + D.fixed(...O) + rope([bx, O[1]], [bx, by]) + box(bx, by, 44, 36) + D.txt(bx, by + 24, 'm') + D.txt(O[0] - 16, O[1] - 10, 'O');
      if (P.M > 0.4) s += D.couple(...O, r + 14, false, 'M', { c: 'k', a1: 110, a2: 200, lp: [O[0] - 64, O[1] - 52] });
      s += D.af(bx, by + 36, 40, 270, { g: 0, l: 'mg', lp: [bx + 26, by + 70] });
      if (Math.abs(a) > 0.1) s += D.af(bx + 34, by + 26, 46, a > 0 ? 90 : 270, { c: 'u', g: 0, l: 'a', lp: [bx + 50, by + (a > 0 ? -16 : 70)] });
      const gx = 280, gy = 170, sx = 80, sl = 3;
      s += D.arrow(gx - 10, gy, gx + 175, gy, { c: 'ax', h: 8, w: 3.5, l: 't', lp: [gx + 182, gy + 18] }) + D.arrow(gx, gy + 70, gx, gy - 140, { c: 'ax', h: 8, w: 3.5, l: 'L_O', lp: [gx + 22, gy - 136] });
      s += D.ln(gx, gy, gx + 2 * sx, gy - 2 * MO * sl, 'dsh r') + `<circle cx="${f(gx + P.t * sx)}" cy="${f(gy - Lo * sl)}" r="5" class="kdot"/>`;
      return [s, `J = 0.4 kg·m²，R = 0.2 m，m = 5 kg，从静止开始。<br>$ΣM_O=M-mgR$ = ${n1(P.M)} − 9.8 = ${sg(MO)} N·m（绳的拉力是内力）<br>$L_O=J_Oω+mvR$ = <b>${sg(Lo)} kg·m²/s</b>，直线斜率 $#frac{#t{d}L_O}{#t{d}t}=ΣM_O$`];
    });
  }
});

kp({
  id: 't33-9', task: 't33', title: '动量矩守恒定律',
  sum: '外力对某固定点（固定轴）的主矩恒等于零时，质点系对该点（该轴）的动量矩保持不变：$L_z$ = 常量。',
  how: '内力不能改变质点系的动量矩。转动的物体 $J_1ω_1=J_2ω_2$：J 变大，ω 变小。',
  w(el) {
    let ph = 0;
    const w = sliderW(el, '0 0 460 320', [{ k: 'r', label: '手臂伸开的半径 r', min: 0.2, max: 0.9, step: 0.01, val: 0.6, fmt: v => n2(v) + ' m' }], P => {
      const O = [230, 160], k = 150, J = 1 + 2 * 3 * P.r * P.r, om = 6 / J;
      let s = cir(O, 0.9 * k + 4, 'dsh');
      [0, 180].forEach(a => { const p = pol(...O, P.r * k, ph + a); s += D.rod([pol(...O, 30, ph + a), p]) + cir(p, 11, 'pinc'); });
      s += cir(O, 30) + D.txt(O[0], O[1] + 6, 'z') + D.couple(...O, 50, false, 'ω', { c: 'r', a1: 60, a2: 150, lp: [O[0] - 62, O[1] - 52] });
      return [s, `身体 $J_0$ = 1 kg·m²，两手各 3 kg；$L_z=(J_0+2mr^2)ω$ = 6 kg·m²/s 不变<br>r = ${n2(P.r)} m：$J_z$ = ${n2(J)} kg·m²，ω = $#frac{L_z}{J_z}$ = <b>${n2(om)} rad/s</b>`];
    }, PLAY);
    spin(w, P => 6 / (1 + 6 * P.r * P.r) / RAD, d => { ph = (ph + d) % 360; });
  }
});

kp({
  id: 't33-10', task: 't33', title: '刚体绕定轴转动微分方程',
  sum: '$J_zα=ΣM_z(F^{(e)})$，也写作 $J_z#frac{#t{d}^2φ}{#t{d}t^2}=M_z$：角加速度与外力对转轴之矩成正比，与转动惯量成反比。',
  how: '只能对一个定轴转动刚体列方程；轴承约束力通过转轴，力矩为零。多个物体时逐个取研究对象，或对整体用动量矩定理。',
  w(el) {
    sliderW(el, '0 0 460 300', [
      { k: 'a', label: '拉力 F₁', min: 0, max: 100, step: 1, val: 80, fmt: v => v + ' N' },
      { k: 'b', label: '拉力 F₂', min: 0, max: 100, step: 1, val: 40, fmt: v => v + ' N' },
      { k: 'J', label: '转动惯量 J', min: 0.2, max: 1, step: 0.05, val: 0.5, fmt: v => n2(v) + ' kg·m²' }
    ], P => {
      const O = [250, 150], R = 90, al = (P.a - P.b) * 0.3 / P.J;
      let s = cir(O, R) + D.fixed(...O) + D.ln(...O, ...pol(...O, R, 40), 'ln') + D.txt(...pol(...O, R * 0.55, 56), 'R') + D.txt(O[0] - 18, O[1] - 6, 'O');
      if (P.a > 2) s += D.af(O[0], O[1] - R, P.a * 1.4, 180, { g: 0, l: 'F_1', lp: [O[0] - P.a * 1.4 - 18, O[1] - R + 6] });
      if (P.b > 2) s += D.af(O[0], O[1] + R, P.b * 1.4, 180, { g: 0, l: 'F_2', lp: [O[0] - P.b * 1.4 - 18, O[1] + R + 6] });
      if (Math.abs(al) > 0.5) s += D.couple(...O, R + 22, al < 0, 'α', { c: 'r', a1: al > 0 ? -30 : 30, a2: al > 0 ? 30 : -30, lp: [O[0] + R + 46, O[1] + 6] });
      return [s, `R = 0.3 m：$Jα=(F_1-F_2)R$ ⇒ α = (${P.a} − ${P.b}) × 0.3 / ${n2(P.J)} = <b>${sg(al)} rad/s²</b>（${al > 0.005 ? '逆时针' : al < -0.005 ? '顺时针' : '匀速转动或静止，两边拉力相等'}）`];
    });
  }
});

/* ================= 任务实施：卷扬机 ================= */
reg({
  id: 'e33-0', nav: '实施', short: '卷扬机提升重物', no: '任务实施',
  tag: '任务三 · 任务描述与实施 · 图 3-3-1、图 3-3-18',
  title: '卷扬机：求重物的加速度和绳子的张力',
  orig: '卷扬机如图 3-3-1 所示，被吊重物质量为 m。鼓轮质量为 M，并假定质量分布在圆周上（将鼓轮看成圆环）。鼓轮的半径为 r，由电动机传来的转动力矩为 $M_0$，绳子质量不计。求挂在绳上重物的加速度 a 和绳子的张力。',
  given: '重物质量 m；鼓轮质量 M（看成圆环），半径 r；转动力矩 $M_0$', ask: '重物的加速度 a，绳子张力 $F_T$',
  kp: ['t33-10', 't33-4', 't33-8'],
  sum: ['重物的加速度和绳子张力', '$a=#frac{M_0-mgr}{(m+M)r}$，$F_T=#frac{m(M_0-mgr)}{(m+M)r}+mg$'],
  variants: [{
    phn: PHN, ph: [0, 1, 1, 2, 4],
    kst: { 1: ['t33-10', 't33-4'], 2: ['t33-8'] },
    qz: { 1: ['鼓轮对转轴 O 的转动惯量取多少？', ['$Mr^2$', '$#frac{1}{2}Mr^2$'], 0, '题目假定质量分布在圆周上，按细圆环计算。'] },
    params: { ph: { label: '鼓轮转角 φ', min: 0, max: 120, step: 1, val: 30, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 40, mode: 'bounce' }, tools: [animTool()],
    readout: P => `鼓轮转过 φ，重物上升 s = rφ = <b>${n2(P.ph * RAD)}r</b>；对时间求导：v = rω，a = rα。`,
    svg(P) {
      const O = [200, 130], r = 70, x = O[0] + r, yt = 360 - r * P.ph * RAD;
      let s = D.g(cir(O, r) + mark(O, r, 90 + P.ph) + D.fixed(...O) + D.couple(...O, 46, false, 'M_0', { c: 'k', a1: 105, a2: 190, lp: [O[0] - 30, O[1] - 12] }), { dl: '2' });
      s += D.g(rope([x, O[1]], [x, yt]) + box(x, yt, 42, 36) + D.txt(x, yt + 24, 'm'), { dl: '1' }) + D.txt(O[0] + 14, O[1] - 10, 'O') + D.note(...pol(...O, r * 0.5, 235).map((v, i) => v + (i ? 0 : -8)), 'r');
      // 鼓轮受力
      s += D.af(x, O[1], 54, 270, { c: 'u', s: 1, u: 2, g: 0, l: 'F_T', lp: [x + 22, O[1] + 58] }) + D.af(...O, 46, 270, { s: 1, u: 2, g: 30, l: 'Mg', lp: [O[0] - 26, O[1] + 74] });
      s += D.af(...O, 36, 0, { c: 'u', s: 1, u: 2, g: 7, l: 'F_x', lp: [O[0] + 40, O[1] - 10] }) + D.af(...O, 36, 90, { c: 'u', s: 1, u: 2, g: 7, l: 'F_y', lp: [O[0] + 18, O[1] - 40] });
      s += D.couple(...O, r + 20, false, 'α', { c: 'u', s: 1, a1: 100, a2: 150, lp: [O[0] - 56, O[1] - 82] });
      // 重物受力
      s += D.af(x, yt, 44, 90, { c: 'u', s: 2, u: 3, g: 0, l: 'F′_T', lp: [x + 24, yt - 30] }) + D.af(x, yt + 36, 44, 270, { s: 2, u: 3, g: 0, l: 'mg', lp: [x + 24, yt + 80] });
      s += D.af(x + 40, yt + 30, 46, 90, { c: 'u', s: 3, u: 4, g: 0, l: 'a', lp: [x + 54, yt - 8] }) + D.af(x + 40, yt + 30, 46, 90, { c: 'r', s: 4, g: 0, l: 'a', lp: [x + 54, yt - 8] });
      return s;
    },
    steps: [
      ['读图', '鼓轮半径 r、质量 M，质量分布在圆周上；电动机力矩 $M_0$ 逆时针，绳从鼓轮右侧垂下，挂质量为 m 的重物。要求绳的张力，须拆开取研究对象。'],
      ['取鼓轮', '鼓轮绕定轴 O 转动，受 $M_0$、重力 Mg、轴承约束力 $F_x$、$F_y$ 和绳的拉力 $F_T$；只有 $M_0$ 和 $F_T$ 对 O 有矩。按圆环 $J_O=Mr^2$，逆时针为正：$$J_Oα=M_0-F_Tr，即 Mr^2α=M_0-F_Tr$$'],
      ['取重物', '重物平移，受重力 mg 和绳的拉力 $F′_T=F_T$。向上为正，列质点运动微分方程：$$ma=F′_T-mg$$'],
      ['运动学关系', '绳不可伸长且不打滑，重物的速度、加速度等于鼓轮边缘点的切向速度、切向加速度：$$a=rα$$'],
      ['联立求解', '由前两式消去 $F_T$：$$a=#frac{M_0-mgr}{(m+M)r}$$$$F_T=m(g+a)=#frac{m(M_0-mgr)}{(m+M)r}+mg$$$M_0>mgr$ 时 a > 0，重物加速上升。']
    ]
  }],
  write: [['解：（1）取鼓轮，看成圆环，$J_O=Mr^2$。由定轴转动微分方程：'], '$Mr^2α=M_0-F_Tr$', ['（2）取重物，向上为正：'], '$ma=F′_T-mg$', ['（3）$F′_T=F_T$，a = rα，联立解得：'], '$a=#frac{M_0-mgr}{(m+M)r}$', '$F_T=#frac{m(M_0-mgr)}{(m+M)r}+mg$'],
  rd: ['题目说质量分布在圆周上，用圆环公式 $J=Mr^2$。', '轴承约束力和重力 Mg 过转轴 O，力矩为零。', '', '重物平移，用质点运动微分方程。', '绳不打滑，a 等于鼓轮边缘的切向加速度。', '把第一式除以 r 后与第二式相加，消去 $F_T$。', '$F_T=m(g+a)$，比重物的重量大。'],
  ans: '$a=#frac{M_0-mgr}{(m+M)r}$（向上），$F_T=#frac{m(M_0-mgr)}{(m+M)r}+mg$。',
  pit: ['加速上升时绳的张力大于 mg，不能取 $F_T=mg$。', '对整体用动量矩定理只能求 a，绳的张力是内力，求不出来。']
});

/* ================= 例 3-3-1 细杆对质心轴 ================= */
reg({
  id: 'e33-1', nav: '例1', short: '细杆对质心轴', no: '例 3-3-1',
  tag: '任务三 · 例 3-3-1 · 图 3-3-8', title: '均质细直杆对过质心且垂直于杆的轴的转动惯量',
  orig: '质量为 m、长为 l 的均质细直杆如图 3-3-8 所示。求此杆对于垂直于杆轴且通过 C 的轴 $z_C$ 的转动惯量。',
  given: '均质细杆，质量 m，长 l；C 为杆的中点（质心）', ask: '$J_{zC}$', kp: ['t33-4', 't33-6', 't33-5'],
  sum: ['细杆对质心轴的转动惯量', '$J_{zC}=#frac{1}{12}ml^2$'],
  variants: [{
    phn: ['读题', '端点轴', '平行移轴', '检查'], ph: [0, 1, 2, 3],
    kst: { 1: ['t33-4'], 2: ['t33-6'], 3: ['t33-5'] },
    qz: { 2: ['$J_z$ 和 $J_{zC}$ 哪个大？', ['$J_z$ 大', '$J_{zC}$ 大', '相等'], 0, '一组平行轴中，过质心的轴转动惯量最小，$J_z=J_{zC}+md^2$。'] },
    svg() {
      const y = 150, A = [100, y], C = [250, y];
      let s = `<rect x="100" y="${y - 7}" width="300" height="14" class="body"/>` + `<circle cx="${C[0]}" cy="${y}" r="4" class="kdot"/>` + D.txt(C[0] + 2, y + 30, 'C');
      s += D.arrow(100, y + 60, 100, 30, { c: 'ax', h: 9, w: 4, l: 'z', lp: [114, 38], hk: '1' }) + D.arrow(250, y - 10, 250, 70, { c: 'ax', h: 9, w: 4, l: 'z_C', lp: [270, 80], hk: '2' });
      s += D.dim(100, 220, 400, 220, 'l', { off: 12 }) + D.dim(100, 190, 250, 190, 'l/2', { off: -12, s: 2 });
      return s;
    },
    steps: [
      ['读图', '均质细杆长 l、质量 m，$z_C$ 轴过中点 C 且垂直于杆；z 轴过左端点，与 $z_C$ 平行，两轴相距 l/2。'],
      ['对端点轴', '均质细杆对过端点且垂直于杆的轴：$$J_z=#frac{1}{3}ml^2$$'],
      ['平行移轴', 'C 是质心，$J_z=J_{zC}+md^2$，d = l/2：$$J_{zC}=J_z-m(#frac{l}{2})^2=#frac{ml^2}{3}-#frac{ml^2}{4}=#frac{ml^2}{12}$$'],
      ['检查', '$J_{zC}<J_z$，符合过质心的轴转动惯量最小。回转半径 $ρ_{zC}=#sqrt{#frac{J_{zC}}{m}}=#frac{l}{#sqrt{12}}$=0.289l，与表 3-3-1 相同。']
    ]
  }],
  write: ['$J_z=#frac{1}{3}ml^2$', ['由平行移轴定理 $J_z=J_{zC}+m(#frac{l}{2})^2$，得'], '$J_{zC}=J_z-m(#frac{l}{2})^2=#frac{1}{12}ml^2$'],
  rd: ['端点轴的公式由积分 $∫_0^lx^2#frac{m}{l}#t{d}x$ 得到。', 'C 是质心，才能用 $J_z=J_{zC}+md^2$。', '从端点轴“移回”质心轴，是减去 $md^2$。'],
  ans: '$J_{zC}=#frac{1}{12}ml^2$。', pit: ['平行移轴定理的一根轴必须过质心，不能在两根任意平行轴之间直接加减 $md^2$。']
});

/* ================= 例 3-3-2 钟摆 ================= */
reg({
  id: 'e33-2', nav: '例2', short: '钟摆的转动惯量', no: '例 3-3-2',
  tag: '任务三 · 例 3-3-2 · 图 3-3-9', title: '钟摆（细杆 + 圆盘）对悬点 O 的转动惯量',
  orig: '钟摆简化如图 3-3-9 所示。均质细杆和均质圆盘的质量分别为 $m_1$ 和 $m_2$，杆长为 l，圆盘直径为 d。求摆对于通过悬点 O 的水平轴的转动惯量。',
  given: '细杆 $m_1$、长 l；圆盘 $m_2$、直径 d，固结在杆端', ask: '$J_O$', kp: ['t33-3', 't33-4', 't33-6'],
  sum: ['钟摆对悬点 O 的转动惯量', '$J_O=#frac{1}{3}m_1l^2+m_2(#frac{3}{8}d^2+l^2+ld)$'],
  variants: [{
    phn: PHJ, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t33-3'], 2: ['t33-4'], 3: ['t33-6'] },
    qz: { 3: ['O 到圆盘质心 C 的距离是多少？', ['l', '$l+#frac{d}{2}$', 'l + d'], 1, '杆长 l 量到圆盘边缘，圆心再往外半径 d/2。'] },
    svg() {
      const O = [200, 50], a = -68, E = pol(...O, 220, a), C = pol(...O, 220 + 40, a), F = pol(...O, 300, a);
      let s = ceil(170, 230, O[1] - 10) + D.rod([O, E], { hk: '2' }) + cir(C, 40, 'body', { hk: '3' }) + `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="4" class="kdot"/>` + D.pin(...O);
      s += D.txt(O[0] + 22, O[1] + 10, 'O') + D.txt(C[0] - 18, C[1] + 20, 'C');
      s += D.g(dimO(O, E, 34, 'l') + dimO(E, F, 34, 'd'), { u: 3 });
      s += D.g(dimO(O, C, 34, 'l + d/2', { off: 34 }), { s: 3 });
      return s;
    },
    steps: [
      ['读图', '摆由均质细杆（$m_1$，长 l）和均质圆盘（$m_2$，直径 d）组成，杆长量到圆盘边缘，绕过悬点 O 的水平轴转动。'],
      ['组合法', '转动惯量 $J_z=Σm_ir_i^2$ 可以分块相加：$$J_O=J_{O杆}+J_{O盘}$$'],
      ['细杆', '细杆对端点轴：$$J_{O杆}=#frac{1}{3}m_1l^2$$'],
      ['圆盘', '圆盘对中心轴 $J_C=#frac{1}{2}m_2(#frac{d}{2})^2$；C 到 O 的距离 $l+#frac{d}{2}$，平行移轴：$$J_{O盘}=#frac{1}{8}m_2d^2+m_2(l+#frac{d}{2})^2=m_2(#frac{3}{8}d^2+l^2+ld)$$'],
      ['求和', '$$J_O=#frac{1}{3}m_1l^2+m_2(#frac{3}{8}d^2+l^2+ld)$$']
    ]
  }],
  write: ['$J_O=J_{O杆}+J_{O盘}$', '$J_{O杆}=#frac{1}{3}m_1l^2$', '$J_{O盘}=J_C+m_2(l+#frac{d}{2})^2=#frac{1}{2}m_2(#frac{d}{2})^2+m_2(l+#frac{d}{2})^2=m_2(#frac{3}{8}d^2+l^2+ld)$', '$J_O=#frac{1}{3}m_1l^2+m_2(#frac{3}{8}d^2+l^2+ld)$'],
  rd: ['对同一根轴，各部分的转动惯量可以直接相加。', '', '圆盘的半径是 d/2，质心到 O 的距离是 l + d/2。', ''],
  ans: '$J_O=#frac{1}{3}m_1l^2+m_2(#frac{3}{8}d^2+l^2+ld)$。', pit: ['圆盘不能当成质点算 $m_2(l+#frac{d}{2})^2$，还要加自身的 $J_C$。', '半径是 d/2，不是 d。']
});

/* ================= 例 3-3-3 高炉送料装置 ================= */
const TH3 = 25, G3 = [60, 400], U3 = [Math.cos(TH3 * RAD), -Math.sin(TH3 * RAD)], N3 = [-Math.sin(TH3 * RAD), -Math.cos(TH3 * RAD)], R3 = 45;
const at3 = (l, h) => [G3[0] + U3[0] * l + N3[0] * h, G3[1] + U3[1] * l + N3[1] * h];
reg({
  id: 'e33-3', nav: '例3', short: '高炉送料小车', no: '例 3-3-3',
  tag: '任务三 · 例 3-3-3 · 图 3-3-14', title: '高炉送料装置：求小车的加速度',
  orig: '已知高炉送料装置如图 3-3-14 所示。鼓轮的半径为 R，对转轴的转动惯量为 J，作用在鼓轮上的力偶矩为 M，轮绕 O 轴转动。小车和矿石总质量为 m。轨道的倾角为 θ。设绳的质量和各处摩擦均忽略不计，试求小车的加速度。',
  given: '鼓轮半径 R、转动惯量 J，力偶矩 M；小车和矿石总质量 m；轨道倾角 θ；不计绳重和摩擦', ask: '小车的加速度 a', kp: ['t33-8', 't33-2'],
  sum: ['送料小车的加速度', '$a=#frac{MR-mgR^2sinθ}{J+mR^2}$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 2, 3, 4],
    kst: { 1: ['t33-8'], 2: ['t33-2'] },
    qz: { 2: ['小车对 O 轴的动量矩，力臂取多少？', ['R', '小车到 O 的距离'], 0, '小车速度沿绳的方向，绳与鼓轮相切，O 到速度作用线的距离为 R。'] },
    params: { ph: { label: '鼓轮转角 φ', min: 0, max: 90, step: 1, val: 20, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 30, mode: 'bounce' }, tools: [animTool()],
    readout: P => `鼓轮转过 φ，小车沿轨道上移 Rφ = <b>${n2(P.ph * RAD)}R</b>；v = Rω，a = Rα。`,
    svg(P) {
      const sl = 60 + R3 * P.ph * RAD, Cb = at3(sl, 0), A = at3(sl, 18), O = at3(380, 18 - R3), T = pol(...O, R3, TH3 + 90), Cm = at3(sl, 18);
      let s = D.hatch(...at3(-10, 0), ...at3(290, 0), 1) + D.ln(G3[0] - 20, G3[1], G3[0] + 110, G3[1], 'gl') + D.arc(...G3, 70, 0, TH3, 'θ', { lo: 12 });
      s += `<g transform="rotate(${-TH3} ${f(Cb[0])} ${f(Cb[1])})"><rect x="${f(Cb[0] - 34)}" y="${f(Cb[1] - 38)}" width="68" height="32" class="body"/><circle cx="${f(Cb[0] - 20)}" cy="${f(Cb[1] - 4)}" r="4" class="pinc"/><circle cx="${f(Cb[0] + 20)}" cy="${f(Cb[1] - 4)}" r="4" class="pinc"/></g>`;
      s += rope(A, T) + cir(O, R3) + mark(O, R3, -30 - P.ph) + D.fixed(...O) + D.txt(O[0] + 16, O[1] - 12, 'O') + D.ln(...O, ...T, 'dsh');
      s += D.couple(...O, 64, true, 'M', { c: 'k', a1: 10, a2: -80, lp: [O[0] + 66, O[1] + 58] });
      s += D.g(`<rect x="${f(G3[0] + 20)}" y="${f(O[1] - 90)}" width="${f(O[0] - G3[0] + 60)}" height="${f(G3[1] - O[1] + 116)}" class="focus"/>`, { s: 1, u: 2 });
      s += D.couple(...O, 64, true, 'ω', { c: 'u', s: 2, a1: 80, a2: 20, lp: [O[0] + 48, O[1] - 62] }) + D.af(...at3(sl + 46, 18), 50, TH3, { c: 'u', s: 2, u: 5, g: 0, l: 'v', lp: at3(sl + 104, 34) });
      s += D.af(...O, 46, 270, { s: 3, g: 30, l: 'P_1', lp: [O[0] - 22, O[1] + 74] }) + D.af(...O, 34, 0, { c: 'u', s: 3, g: 7, l: 'F_x', lp: [O[0] + 38, O[1] + 22] }) + D.af(...O, 34, 90, { c: 'u', s: 3, g: 7, l: 'F_y', lp: [O[0] + 18, O[1] - 44] });
      s += D.af(...Cm, 54, 270, { s: 3, g: 0, l: 'P_2', lp: [Cm[0] + 20, Cm[1] + 62] }) + D.af(...Cb, 54, TH3 + 90, { c: 'u', s: 3, g: 0, l: 'F_N', lp: pol(...Cb, 70, TH3 + 102) });
      s += D.af(...at3(sl + 46, 18), 50, TH3, { c: 'r', s: 5, g: 0, l: 'a', lp: at3(sl + 104, 34) });
      return s;
    },
    steps: [
      ['读图', '鼓轮（半径 R，转动惯量 J）受力偶 M 绕 O 转动，绳与倾角为 θ 的轨道平行，拉小车沿轨道上行。小车平移，可看成质点。'],
      ['取研究对象', '取小车与鼓轮组成的质点系，绳的拉力是内力，不出现。对固定轴 O 用动量矩定理：$$#frac{#t{d}L_O}{#t{d}t}=ΣM_O(F^{(e)})$$'],
      ['系统的动量矩', '顺时针为正。鼓轮 $J_Oω=Jω$；小车速度 v 沿绳，O 到绳的距离为 R，对 O 的动量矩为 mvR：$$L_O=Jω+mvR$$'],
      ['外力矩', '外力：M、重力 $P_1$、$P_2$，轴承约束力 $F_x$、$F_y$，轨道约束力 $F_N$。$P_1$、$F_x$、$F_y$ 过 O；$P_2$ 沿斜面的分力 mgsinθ 力臂为 R，垂直斜面的分力与 $F_N$ 等值、反向、共线，矩相互抵消：$$ΣM_O(F^{(e)})=M-mgRsinθ$$'],
      ['列方程', '$$#frac{#t{d}}{#t{d}t}(Jω+mvR)=M-mgRsinθ$$'],
      ['求解', '代入 $ω=#frac{v}{R}$、$#frac{#t{d}v}{#t{d}t}=a$：$$(#frac{J}{R}+mR)a=M-mgRsinθ$$$$a=#frac{MR-mgR^2sinθ}{J+mR^2}$$']
    ]
  }],
  write: [['解：取小车与鼓轮组成质点系，顺时针为正。'], '$L_O=Jω+mvR$', '$ΣM_O(F^{(e)})=M-mgRsinθ$', '$#frac{#t{d}}{#t{d}t}(Jω+mvR)=M-mgRsinθ$', ['由 $ω=#frac{v}{R}$，$#frac{#t{d}v}{#t{d}t}=a$，解得'], '$a=#frac{MR-mgR^2sinθ}{J+mR^2}$'],
  rd: ['取整体，绳的拉力是内力，方程里不出现。', '小车看成质点，动量 mv 对 O 的力臂是 R。', '轴承力和 $P_1$ 过 O；$F_N$ 与 $P_2$ 的法向分力相抵。', '动量矩定理对固定轴 O。', '', '分子分母同乘 R。'],
  ans: '$a=#frac{MR-mgR^2sinθ}{J+mR^2}$。', pit: ['小车的动量矩是 mvR，力臂是 O 到绳的距离 R；v 与 ω 用 v = Rω 联系。', '动量矩定理只对固定点或固定轴成立。']
});

/* ================= 例 3-3-4 圆盘上行走的人 ================= */
reg({
  id: 'e33-4', nav: '例4', short: '圆盘上行走的人', no: '例 3-3-4',
  tag: '任务三 · 例 3-3-4 · 图 3-3-15', title: '人在可转动的圆盘上行走，求圆盘的角速度和角加速度',
  orig: '如图 3-3-15 所示，半径为 R、质量为 $m_1$ 的均质圆盘可绕轴 z 转动。一质量为 $m_2$ 的人在盘上由点 B 按规律 $s=#frac{1}{2}at^2$ 沿半径为 r 的圆周行走，开始圆盘和人静止，不计轴承摩擦。求圆盘的角速度和角加速度。',
  given: '圆盘 R、$m_1$；人 $m_2$，相对圆盘沿半径 r 的圆周走 $s=#frac{1}{2}at^2$；初始静止，不计摩擦', ask: '圆盘的 ω、α', kp: ['t33-9', 't33-2'],
  sum: ['圆盘的角速度和角加速度', '$ω=#frac{2m_2art}{m_1R^2+2m_2r^2}$，$α=#frac{2m_2ar}{m_1R^2+2m_2r^2}$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t33-9'], 3: ['t33-2'] },
    qz: { 1: ['人走动时，系统对 z 轴的动量矩守恒吗？', ['守恒', '不守恒，人在用力'], 0, '人与圆盘之间的力是内力，不能改变系统的动量矩；外力对 z 轴的矩为零。'] },
    params: { t: { label: '时间 t', min: 0, max: 3, step: 0.01, val: 1.5, fmt: v => n2(v) + ' s' } },
    anim: { k: 't', speed: 0.6, mode: 'loop' }, tools: [animTool()],
    readout: P => { const td = 0.5 * 0.3535 * P.t * P.t / RAD, tr = 0.5 * 0.5 * P.t * P.t / 0.7 / RAD; return `取 $m_1=m_2$，r = 0.7R，a = 0.5 m/s²，R = 1 m：t = ${n2(P.t)} s 时人相对圆盘逆时针转过 ${Math.round(tr)}°，圆盘顺时针转过 <b>${Math.round(td)}°</b>`; },
    svg(P) {
      const O = [230, 180], R = 130, r = 91, td = 0.5 * 0.3535 * P.t * P.t / RAD, tr = 0.5 * 0.5 * P.t * P.t / 0.7 / RAD, B = pol(...O, r, -20 + tr - td);
      let s = cir(O, R) + cir(O, r, 'dsh') + mark(O, R, 90 - td) + `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>` + D.txt(O[0] - 14, O[1] - 8, 'O');
      s += D.ln(...O, ...pol(...O, R, 205), 'ln') + D.txt(...pol(...O, R * 0.6, 215), 'R') + D.ln(...O, ...pol(...O, r, 160), 'dsh h') + D.note(...pol(...O, r * 0.55, 170), 'r', { c: 'r' });
      s += `<circle cx="${f(B[0])}" cy="${f(B[1])}" r="9" class="kdot"/>` + D.txt(...pol(...B, 22, -20 + tr - td - 50), 'B');
      const ab = -20 + tr - td;
      s += D.af(...B, 50, ab + 90, { c: 'u', s: 2, g: 10, l: 'v_r', lp: pol(...B, 76, ab + 100) }) + D.af(...B, 34, ab - 90, { c: 'g', s: 2, g: 10, l: 'v_e', lp: pol(...B, 60, ab - 104) });
      s += D.couple(...O, 40, true, 'ω', { c: 'r', s: 3, a1: 250, a2: 330, lp: [O[0] + 6, O[1] + 60] });
      return s;
    },
    steps: [
      ['读图', '圆盘绕铅直轴 z 转动；人从 B 点出发，相对圆盘沿半径 r 的圆周走，弧长 $s=#frac{1}{2}at^2$。开始时都静止。'],
      ['动量矩守恒', '取圆盘和人组成的质点系。外力为两者的重力（平行于 z 轴）和轴承约束力（过 z 轴），对 z 轴的矩为零：$$L_z=L_{z盘}+L_{z人}=常量=0$$'],
      ['人的绝对速度', '以圆盘的转向为正。人相对圆盘的速度 $v_r=#frac{#t{d}s}{#t{d}t}=at$；牵连速度 $v_e=rω$。人走动使圆盘反向转动，$v_r$ 与 $v_e$ 反向：$$v_a=v_e-v_r=rω-at$$'],
      ['列守恒方程', '$L_{z盘}=J_zω=#frac{1}{2}m_1R^2ω$，$L_{z人}=m_2(rω-at)r$：$$#frac{1}{2}m_1R^2ω+m_2(rω-at)r=0$$$$ω=#frac{2m_2art}{m_1R^2+2m_2r^2}$$'],
      ['角加速度', '$$α=#frac{#t{d}ω}{#t{d}t}=#frac{2m_2ar}{m_1R^2+2m_2r^2}$$ω、α 为正，圆盘的转向与人相对行走的方向相反。']
    ]
  }],
  write: [['解：取圆盘与人为质点系，$ΣM_z(F^{(e)})=0$，初始静止，$L_z=0$：'], '$#frac{1}{2}m_1R^2ω+m_2(v_e-v_r)r=0$', ['其中 $v_e=rω$，$v_r=#frac{#t{d}s}{#t{d}t}=at$，解得'], '$ω=#frac{2m_2art}{m_1R^2+2m_2r^2}$', '$α=#frac{#t{d}ω}{#t{d}t}=#frac{2m_2ar}{m_1R^2+2m_2r^2}$'],
  rd: ['重力平行于 z 轴、轴承力过 z 轴，对 z 轴的矩都为零。', '人的动量矩要用绝对速度 $v_a=v_e-v_r$。', '', '', 'ω 对时间求导。'],
  ans: '$ω=#frac{2m_2art}{m_1R^2+2m_2r^2}$，$α=#frac{2m_2ar}{m_1R^2+2m_2r^2}$，转向与人相对行走方向相反。', pit: ['计算人的动量矩用绝对速度，不能只用相对速度 at。']
});

/* ================= 例 3-3-5 滑轮 ================= */
reg({
  id: 'e33-5', nav: '例5', short: '传动带滑轮', no: '例 3-3-5',
  tag: '任务三 · 例 3-3-5 · 图 3-3-17', title: '传动带两边拉力不等，求滑轮的角加速度',
  orig: '如图 3-3-17 所示，已知滑轮半径为 R，转动惯量为 J，带动滑轮的传动带拉力为 $F_1$ 和 $F_2$。试求滑轮的角加速度 α。',
  given: '滑轮半径 R，转动惯量 J；传动带拉力 $F_1$（上边）、$F_2$（下边）', ask: '角加速度 α', kp: ['t33-10'],
  sum: ['滑轮的角加速度', '$α=#frac{(F_1-F_2)R}{J}$'],
  variants: [{
    phn: ['读题', '列方程', '求解', '讨论'], ph: [0, 1, 2, 3],
    kst: { 1: ['t33-10'] },
    qz: { 1: ['轴承 O 的约束力对转轴之矩是多少？', ['零', '不为零'], 0, '约束力作用线过转轴 O。'] },
    params: { k: { label: '拉力比 F₂/F₁', min: 0.2, max: 1.4, step: 0.05, val: 0.6, fmt: v => n2(v) } },
    readout: P => { const d = 1 - P.k; return `$F_2$ = ${n2(P.k)}$F_1$：α = <b>${n2(Math.abs(d))}$#frac{F_1R}{J}$</b>${Math.abs(d) < 0.01 ? '，α = 0，两边拉力相等' : d > 0 ? '，逆时针' : '，顺时针'}`; },
    svg(P) {
      const O = [230, 160], R = 90, d = 1 - P.k;
      let s = cir(O, R) + D.fixed(...O) + D.ln(...O, ...pol(...O, R, 40), 'ln') + D.txt(...pol(...O, R * 0.55, 56), 'R') + D.txt(O[0] - 18, O[1] - 8, 'O');
      s += D.af(O[0], O[1] - R, 110, 180, { g: 0, l: 'F_1', lp: [O[0] - 128, O[1] - R + 6] }) + D.af(O[0], O[1] + R, 110 * P.k, 180, { g: 0, l: 'F_2', lp: [O[0] - 110 * P.k - 18, O[1] + R + 6] });
      s += D.g(D.ln(O[0] + 6, O[1] - R, O[0] + 130, O[1] - R, 'dsh') + D.ln(O[0] + 6, O[1] + R, O[0] + 130, O[1] + R, 'dsh') + D.dim(O[0] + 120, O[1] - R, O[0] + 120, O[1], 'R', { off: -12 }), { s: 1, u: 2 });
      if (Math.abs(d) > 0.01) s += D.couple(...O, R + 22, d < 0, 'α', { c: 'r', s: 2, a1: d > 0 ? -30 : 30, a2: d > 0 ? 30 : -30, lp: [O[0] + R + 46, O[1] + 6] });
      return s;
    },
    steps: [
      ['读图', '滑轮绕定轴 O 转动，上边传动带拉力 $F_1$、下边 $F_2$ 都沿切线向左，力臂都是 R。'],
      ['定轴转动微分方程', '只有一个定轴转动刚体，用 $J_zα=ΣM_z(F^{(e)})$。逆时针为正：$F_1$ 的矩 $F_1R$，$F_2$ 的矩 $-F_2R$，轴承约束力过 O，矩为零：$$Jα=(F_1-F_2)R$$'],
      ['求解', '$$α=#frac{(F_1-F_2)R}{J}$$$F_1>F_2$ 时逆时针加速转动。'],
      ['讨论', '只有 α = 0（匀速转动或静止），或滑轮的 J 可以忽略时，才有 $F_1=F_2$，跨过定滑轮的传动带两边拉力相等。']
    ]
  }],
  write: ['$Jα=(F_1-F_2)R$', '$α=#frac{(F_1-F_2)R}{J}$'],
  rd: ['轴承约束力过转轴，不出现在方程中。', ''],
  ans: '$α=#frac{(F_1-F_2)R}{J}$。', pit: ['滑轮加速转动时两边拉力不相等。']
});

/* ================= 作业 ================= */
/* ---------- 第 1 题 ---------- */
const H1 = {
  a: ['均质细杆绕端点 O 转动：$$J_O=#frac{1}{3}ml^2$$', '$#frac{1}{3}ml^2ω$', P => {
    const O = [200, 50], E = pol(...O, 240, -90 + P.ph);
    return ceil(170, 230, O[1] - 10) + D.rod([O, E]) + D.pin(...O) + D.txt(O[0] - 20, O[1] + 12, 'O') + dimO(O, E, 30, 'l') + D.couple(...O, 40, false, 'ω', { c: 'u', a1: -150, a2: -30, lp: [O[0] + 48, O[1] + 46] });
  }],
  b: ['均质圆盘绕中心轴 O 转动：$$J_O=#frac{1}{2}mR^2$$', '$#frac{1}{2}mR^2ω$', P => {
    const O = [200, 170], R = 110;
    return cir(O, R) + D.ln(...O, ...pol(...O, R, 150 + P.ph), 'ln') + D.txt(...pol(...O, R * 0.55, 162 + P.ph), 'R') + D.fixed(...O) + D.txt(O[0] + 18, O[1] - 6, 'O') + D.couple(...O, R + 18, false, 'ω', { c: 'u', a1: 60, a2: 120, lp: [O[0], O[1] - R - 34] });
  }],
  c: ['圆盘绕边缘上的点 O 转动。对中心 C 的 $J_C=#frac{1}{2}mR^2$，O 到 C 的距离为 R，平行移轴：$$J_O=#frac{1}{2}mR^2+mR^2=#frac{3}{2}mR^2$$', '$#frac{3}{2}mR^2ω$', P => {
    const O = [200, 50], C = pol(...O, 110, -90 + P.ph);
    return ceil(170, 230, O[1] - 12) + cir(C, 110) + D.ln(...O, ...C, 'ln') + D.txt(...pol(...C, 22, P.ph), 'R') + `<circle cx="${f(C[0])}" cy="${f(C[1])}" r="4" class="kdot"/>` + D.txt(C[0] + 2, C[1] + 22, 'C') + D.pin(...O) + D.txt(O[0] - 20, O[1] + 12, 'O') + D.couple(...O, 40, false, 'ω', { c: 'u', a1: -60, a2: -10, lp: [O[0] + 54, O[1] + 4] });
  }]
};
reg({
  id: 'h33-1', nav: '1', short: '杆和圆盘的动量矩',
  tag: 'P174 · 第 1 题 · 图 3-3-19', title: '均质杆和均质圆盘绕固定轴 O 转动，求对轴 O 的动量矩',
  orig: '均质杆和均质圆盘分别绕固定轴 O 转动，如图 3-3-19 所示。杆和盘的质量均为 m，角速度为 ω，杆长为 l，盘半径为 R。计算它们对轴 O 的动量矩。',
  given: '质量 m，角速度 ω；杆长 l，盘半径 R', ask: '对轴 O 的动量矩 $L_O$', kp: ['t33-2', 't33-4', 't33-6'],
  sum: ['对轴 O 的动量矩', 'a）$#frac{1}{3}ml^2ω$；b）$#frac{1}{2}mR^2ω$；c）$#frac{3}{2}mR^2ω$'],
  variants: Object.keys(H1).map(k => ({
    label: k, phn: ['读题', '求转动惯量', '求动量矩'], ph: [0, 1, 2],
    kst: k === 'c' ? { 1: ['t33-4', 't33-6'], 2: ['t33-2'] } : { 1: ['t33-4'], 2: ['t33-2'] },
    qz: k === 'c' ? { 1: ['圆盘对边缘点 O 的转动惯量是多少？', ['$#frac{1}{2}mR^2$', '$#frac{3}{2}mR^2$', '$mR^2$'], 1, '转轴不过质心，要用平行移轴定理加 $mR^2$。'] } : undefined,
    params: k === 'b' ? { ph: { label: '转角 φ', min: 0, max: 360, step: 1, val: 20, fmt: v => Math.round(v) + '°' } } : { ph: { label: '转角 φ', min: -30, max: 30, step: 1, val: 10, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: k === 'b' ? 50 : 20, mode: k === 'b' ? 'loop' : 'bounce', auto: true }, tools: [animTool()],
    svg: H1[k][2],
    steps: [['读图', '刚体绕固定轴 O 做定轴转动，角速度 ω。'], ['转动惯量', H1[k][0]], ['动量矩', '定轴转动刚体 $L_O=J_Oω$：$$L_O=' + H1[k][1].slice(1, -1) + '$$']],
    write: [`$L_O=J_Oω=${H1[k][1].slice(1, -1)}$`], ans: `$L_O=${H1[k][1].slice(1, -1)}$`
  })),
  pit: ['图 c 的轴不过圆心，$J_O$ 要用平行移轴定理。']
});

/* ---------- 第 2 题 花样滑冰 ---------- */
reg({
  id: 'h33-2', nav: '2', short: '花样滑冰转速', think: 1,
  tag: 'P175 · 第 2 题 · 思考题', title: '花样滑冰运动员靠手臂伸张和收拢改变旋转速度，说明道理',
  orig: '表演花样滑冰的运动员利用手臂的伸张和收拢改变旋转的速度，说明其道理。', given: '', ask: '说明道理', kp: ['t33-9', 't33-3'],
  sum: ['花样滑冰改变转速的道理', '动量矩守恒：收拢手臂 J 减小，ω 增大'],
  variants: [{
    phn: PHT, ph: [0, 1, 2],
    kst: { 1: ['t33-9'], 2: ['t33-3'] },
    qz: { 0: ['手臂由伸开到收拢，旋转速度怎样变化？', ['变快', '变慢', '不变'], 0, ''] },
    params: { r: { label: '手臂伸开的半径 r', min: 0.2, max: 0.9, step: 0.01, val: 0.7, fmt: v => n2(v) + ' m' } },
    readout: P => { const J = 1 + 6 * P.r * P.r; return `设 $L_z$ = 6 kg·m²/s：$J_z$ = ${n2(J)} kg·m²，ω = <b>${n2(6 / J)} rad/s</b>`; },
    svg(P) {
      const O = [230, 150], k = 140;
      let s = cir(O, 0.9 * k + 4, 'dsh');
      [20, 200].forEach(a => { const p = pol(...O, P.r * k, a); s += D.rod([pol(...O, 30, a), p]) + cir(p, 11, 'pinc'); });
      return s + cir(O, 30) + D.txt(O[0], O[1] + 6, 'z') + D.couple(...O, 52, false, 'ω', { c: 'r', a1: 60, a2: 150, lp: [O[0] - 62, O[1] - 54] });
    },
    steps: [
      ['读题', '运动员绕铅直轴 z 旋转，只靠手臂伸张、收拢改变转速。'],
      ['动量矩守恒', '运动员受重力（平行于 z 轴）和冰面支持力（沿 z 轴附近铅直向上），冰面摩擦很小，外力对 z 轴的矩近似为零，$L_z=J_zω$ 保持不变。'],
      ['结论', '手臂伸开，质量远离转轴，$J_z$ 增大，ω 减小；手臂收拢，$J_z$ 减小，ω 增大。']
    ]
  }],
  write: [['答：运动员所受外力对铅直转轴的矩近似为零，动量矩 $L_z=J_zω$ 守恒。手臂伸张时转动惯量增大，角速度减小；收拢时转动惯量减小，角速度增大。']],
  ans: '外力对转轴之矩近似为零，$J_zω$ 守恒；收拢手臂 J 减小，转速增大，伸开则减小。', pit: ['手臂的力是内力，不能改变动量矩，只改变转动惯量。']
});

/* ---------- 第 3 题 ---------- */
reg({
  id: 'h33-3', nav: '3', short: '对任一点动量矩相同', think: 1,
  tag: 'P175 · 第 3 题 · 思考题', title: '质点系对空间任一固定点的动量矩都相同且不为零，可能吗？',
  orig: '某质点系对空间任一固定点的动量矩都完全相同，且不等于零。这种运动情况可能吗？', given: '', ask: '判断并说明', kp: ['t33-2', 't33-1'],
  sum: ['对任一固定点动量矩都相同且不为零', '可能：质心静止、绕质心轴转动，如飞轮'],
  variants: [{
    phn: PHT, ph: [0, 1, 2],
    kst: { 1: ['t33-1'], 2: ['t33-2'] },
    qz: { 0: ['这种运动可能吗？', ['可能', '不可能'], 0, ''] },
    params: { ph: { label: '转角 φ', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 60, mode: 'loop', auto: true }, tools: [animTool()],
    svg(P) {
      const C = [220, 150], R = 90;
      let s = cir(C, R) + cir(C, 20, 'hole');
      [0, 90, 180, 270].forEach(a => { s += D.ln(...pol(...C, 20, a + P.ph), ...pol(...C, R, a + P.ph), 'ln'); });
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="4" class="kdot"/>` + D.txt(C[0] + 2, C[1] + 34, 'C') + D.couple(...C, R + 18, false, 'ω', { c: 'u', a1: 50, a2: 130, lp: [C[0], C[1] - R - 32] });
      s += `<circle cx="70" cy="70" r="4" class="kdot"/><circle cx="380" cy="230" r="4" class="kdot"/>` + D.txt(58, 62, 'O') + D.txt(394, 250, 'O′');
      return s;
    },
    steps: [
      ['读题', '要求对任意两个固定点 O、O′ 都有 $L_O=L_{O′}≠0$。'],
      ['分析', '$L_{O′}=Σ(r_i+r_{O′O})*m_iv_i=L_O+r_{O′O}*p$，p 为质点系的动量。要对任意 O′ 都相等，必须 $p=mv_C=0$，即质心静止。'],
      ['结论', '可能。如飞轮绕过质心的固定轴转动：$v_C=0$，动量为零，对任一点的动量矩都等于 $J_Cω$，不为零。']
    ]
  }],
  write: [['答：可能。由 $L_{O′}=L_O+r_{O′O}*p$，只要质点系的动量 p = 0（质心静止），对任一固定点的动量矩都相同。例如飞轮绕过质心的固定轴转动，动量为零，动量矩 $J_Cω≠0$。']],
  ans: '可能。质心静止（动量为零）而绕质心转动时，如飞轮绕质心轴转动。', pit: ['动量为零不等于动量矩为零。']
});

/* ---------- 第 4 题 ---------- */
reg({
  id: 'h33-4', nav: '4', short: '两端点轴的 J', think: 1,
  tag: 'P175 · 第 4 题 · 判断题', title: '$J_A=J_B+ml^2$ 对不对？',
  orig: '$J_A$、$J_B$ 分别是细长杆对于通过其 A、B 两端的一个平行轴的转动惯量，则 $J_A=J_B+ml^2$，对不对？为什么？', given: '', ask: '判断并说明', kp: ['t33-6', 't33-4'],
  sum: ['$J_A=J_B+ml^2$ 对不对', '不对，$J_A=J_B=#frac{1}{3}ml^2$'],
  variants: [{
    phn: PHT, ph: [0, 1, 2],
    kst: { 1: ['t33-6'] },
    qz: { 0: ['$J_A=J_B+ml^2$ 对吗？', ['对', '不对'], 1, ''] },
    svg() {
      const y = 140;
      let s = `<rect x="100" y="${y - 7}" width="300" height="14" class="body"/>` + `<circle cx="250" cy="${y}" r="4" class="kdot"/>`;
      s += D.ln(100, 50, 100, 230, 'dd') + D.ln(400, 50, 400, 230, 'dd') + D.ln(250, 70, 250, 210, 'dd', { s: 1 }) + D.txt(84, y + 6, 'A') + D.txt(418, y + 6, 'B') + D.txt(262, y + 28, 'C');
      s += D.dim(100, 260, 400, 260, 'l', { off: 12 }) + D.g(D.dim(100, 230, 250, 230, 'l/2', { off: -12 }) + D.dim(250, 230, 400, 230, 'l/2', { off: -12 }), { s: 1 });
      return s;
    },
    steps: [
      ['读题', 'A、B 是杆的两端，两轴平行且都垂直于杆，相距 l，都不过质心 C。'],
      ['分析', '平行移轴定理 $J_z=J_{zC}+md^2$ 必须从质心轴出发。A、B 到 C 的距离都是 l/2：$$J_A=J_C+m(#frac{l}{2})^2，J_B=J_C+m(#frac{l}{2})^2$$'],
      ['结论', '不对。$J_A=J_B=#frac{1}{3}ml^2$，两者相等。']
    ]
  }],
  write: [['答：不对。平行移轴定理只能从过质心的轴移出。$J_A=J_C+m(#frac{l}{2})^2=#frac{1}{3}ml^2$，$J_B$ 同样等于 $#frac{1}{3}ml^2$，故 $J_A=J_B$。']],
  ans: '不对，$J_A=J_B=#frac{1}{3}ml^2$。平行移轴定理的一根轴必须过质心。', pit: ['两根平行轴都不过质心时，不能直接加 $md^2$。']
});

/* ---------- 第 5 题 ---------- */
reg({
  id: 'h33-5', nav: '5', short: '两轮传动的角加速度', think: 1,
  tag: 'P175 · 第 5 题 · 图 3-3-20', title: '传动系统中，轮 Ⅰ 的角加速度能否用 $α_1=#frac{M}{J_1+J_2}$ 求解？',
  orig: '如图 3-3-20 所示传动系统中，$J_1$、$J_2$ 分别为轮 Ⅰ、轮 Ⅱ 的转动惯量，轮 Ⅰ 的角加速度可以用 $α_1=#frac{M}{J_1+J_2}$ 求解吗？', given: '', ask: '判断并说明', kp: ['t33-10', 't33-8'],
  sum: ['能否用 $α_1=#frac{M}{J_1+J_2}$', '不能；$α_1=#frac{M}{J_1+J_2(r_1/r_2)^2}$'],
  variants: [{
    phn: PHT, ph: [0, 1, 1, 2],
    kst: { 1: ['t33-10'] },
    qz: { 0: ['能用 $α_1=#frac{M}{J_1+J_2}$ 求解吗？', ['能', '不能'], 1, ''] },
    params: { ph: { label: '轮 Ⅰ 转角', min: 0, max: 360, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 50, mode: 'loop', auto: true }, tools: [animTool()],
    svg(P) {
      const A = [200, 110], B = [200, 110 + 70 + 55], r1 = 70, r2 = 55;
      let s = cir(A, r1) + cir(B, r2) + mark(A, r1, 90 - P.ph) + mark(B, r2, -90 + P.ph * r1 / r2) + D.fixed(...A) + D.fixed(...B);
      s += D.couple(...A, r1 + 14, true, 'M_1', { c: 'k', a1: 130, a2: 50, lp: [A[0] + 70, A[1] - r1 - 12] }) + D.note(A[0] - r1 - 24, A[1] + 6, 'Ⅰ') + D.note(B[0] - r2 - 24, B[1] + 6, 'Ⅱ');
      s += D.g(D.af(200, 180, 44, 0, { c: 'u', g: 0, l: 'F', lp: [256, 172] }) + D.af(200, 180, 44, 180, { c: 'u', g: 0, l: 'F′', lp: [144, 172] }), { s: 2 });
      return s;
    },
    steps: [
      ['读题', '轮 Ⅰ 受力偶 $M_1$（即 M），带动轮 Ⅱ 转动。两轮分别绕各自的固定轴转动。'],
      ['分析', '定轴转动微分方程只能对一个定轴转动刚体建立。两轮转轴不同，角速度、角加速度一般不相等，不能当成一个刚体用 $(J_1+J_2)α=M$。'],
      ['分开计算', '设两轮半径 $r_1$、$r_2$，接触处切向力 F。$$J_1α_1=M-Fr_1，J_2α_2=Fr_2，r_1α_1=r_2α_2$$$$α_1=#frac{M}{J_1+J_2(r_1/r_2)^2}$$'],
      ['结论', '不能。只有 $r_1=r_2$ 时结果才与 $#frac{M}{J_1+J_2}$ 相同。']
    ]
  }],
  write: [['答：不能。两轮绕不同的轴转动，应分别列定轴转动微分方程：'], '$J_1α_1=M-Fr_1，J_2α_2=Fr_2，r_1α_1=r_2α_2$', '$α_1=#frac{M}{J_1+J_2(r_1/r_2)^2}$'],
  ans: '不能。$α_1=#frac{M}{J_1+J_2(r_1/r_2)^2}$，仅当两轮半径相等时才等于 $#frac{M}{J_1+J_2}$。', pit: ['两个转轴不同的刚体不能合成一个 J 用定轴转动微分方程。']
});

/* ---------- 第 6 题 ---------- */
const H6 = {
  a: { F2: 1, top: 1, qa: 0, ac: 0, al: 1, f: '$ΣF=F-F′=0$，$a_C=0$，质心 C 保持静止。', m: '$ΣM_C=FR+F′r=#frac{3}{2}FR$（逆时针）', e: '$α=#frac{3FR/2}{mR^2/2}=#frac{3F}{mR}$', c: '圆盘绕质心 C 做加速转动，质心不动。' },
  b: { F2: 2, top: 0, qa: 1, ac: -1, al: 0, f: '$ΣF=F-2F=-F$，$a_C=#frac{F}{m}$，向左。', m: '$ΣM_C=FR-2F·#frac{R}{2}=0$', e: 'α = 0', c: '圆盘向左做加速平移，不转动。' },
  c: { F2: 0, top: 0, qa: 2, ac: 1, al: 1, f: '$ΣF=F$，$a_C=#frac{F}{m}$，向右。', m: '$ΣM_C=FR$（逆时针）', e: '$α=#frac{FR}{mR^2/2}=#frac{2F}{mR}$', c: '质心向右加速运动，同时绕质心加速转动，圆盘做平面运动。' }
};
reg({
  id: 'h33-6', nav: '6', short: '光滑面上的圆盘',
  tag: 'P175 · 第 6 题 · 图 3-3-21', title: '光滑水平面上的均质圆盘受力如图，初始静止，说明圆盘如何运动',
  orig: '质量为 m 的均质圆盘，平放在光滑的水平面上，其受力情况如图 3-3-21 所示，设初始时圆盘静止，图中 $r=#frac{R}{2}$。试说明圆盘将如何运动。',
  given: '均质圆盘 m、R，$r=#frac{R}{2}$；平放在光滑水平面上，初始静止；a）F′ = F，b）F′ = 2F，c）只有 F', ask: '圆盘的运动', kp: ['t33-8', 't33-10'],
  sum: ['光滑面上圆盘的运动', 'a）绕质心转动，$α=#frac{3F}{mR}$；b）向左平移，$a_C=#frac{F}{m}$；c）平面运动，$a_C=#frac{F}{m}$，$α=#frac{2F}{mR}$'],
  variants: Object.keys(H6).map(k => {
    const h = H6[k];
    return {
      label: k, phn: ['读图', '质心运动', '转动', '结论'], ph: [0, 1, 2, 3],
      kst: { 2: ['t33-8'] },
      qz: { 1: ['圆盘的质心 C 怎样运动？', ['静止', '向左加速', '向右加速'], h.qa, '由 $ma_C=ΣF$，看两力的合力。'] },
      svg() {
        const O = [230, 160], R = 100, r = 50, L = 70;
        let s = cir(O, R) + cir(O, r) + `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>` + D.txt(O[0] + 14, O[1] + 20, 'C');
        s += D.ln(...O, ...pol(...O, R, 45), 'ln') + D.txt(...pol(...O, R * 0.8, 56), 'R') + D.ln(...O, ...pol(...O, r, 140), 'ln') + D.txt(...pol(...O, r * 0.55, 160), 'r');
        s += D.af(O[0], O[1] + R, L, 0, { g: 0, l: 'F', lp: [O[0] + L + 16, O[1] + R + 6] });
        if (h.F2) { const yy = h.top ? O[1] - r : O[1] + r; s += D.af(O[0], yy, L * h.F2, 180, { g: 0, l: 'F′', lp: [O[0] - L * h.F2 - 18, yy + 6] }); }
        if (h.ac) s += D.af(...O, 50, h.ac > 0 ? 0 : 180, { c: 'r', s: 1, g: 8, l: 'a_C', lp: [O[0] + (h.ac > 0 ? 78 : -78), O[1] - 8] });
        if (h.al) s += D.couple(...O, R + 18, false, 'α', { c: 'r', s: 2, a1: 60, a2: 120, lp: [O[0], O[1] - R - 34] });
        return s;
      },
      steps: [['读图', '圆盘在光滑水平面上，水平方向只受图示的力，$r=#frac{R}{2}$，$J_C=#frac{1}{2}mR^2$。'], ['质心运动', '由质心运动定理 $ma_C=ΣF$：' + h.f], ['转动', '对过质心 C 的铅直轴，动量矩定理形式不变，$J_Cα=ΣM_C$：' + h.m + '$$' + h.e.replace(/\$/g, '') + '$$'], ['结论', h.c]],
      write: [['质心：$ma_C=ΣF$，' + h.f], ['转动：$J_Cα=ΣM_C$，' + h.m + '，' + h.e + '。'], ['答：' + h.c]],
      ans: h.c
    };
  }),
  pit: ['主矢决定质心的运动，对质心的主矩决定转动，两者分开判断。']
});

/* ---------- 第 7 题 ---------- */
reg({
  id: 'h33-7', nav: '7', short: '质点对原点的动量矩',
  tag: 'P175 · 第 7 题', title: '已知运动方程，求质点对原点 O 的动量矩',
  orig: '已知：质量为 m 的质点在平面 Oxy 内运动，其运动方程为 x = acosωt，y = bsin2ωt，其中 a、b、ω 是常量。试求质点对原点 O 的动量矩。',
  given: 'x = acosωt，y = bsin2ωt；m、a、b、ω 为常量', ask: '$M_O(mv)$', kp: ['t33-1'],
  sum: ['质点对原点的动量矩', '$M_O(mv)=2mabωcos^3ωt$'],
  variants: [{
    phn: ['读题', '求速度', '列公式', '代入化简'], ph: [0, 1, 2, 3],
    kst: { 2: ['t33-1'] },
    qz: { 2: ['平面内质点对原点的动量矩怎样用坐标表示？', ['$m(xv_y-yv_x)$', '$m(xv_x+yv_y)$'], 0, '与力对点之矩 $M_O(F)=xF_y-yF_x$ 相同，把力换成动量。'] },
    params: { ph: { label: 'ωt', min: 0, max: 360, step: 1, val: 30, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 40, mode: 'loop', auto: true }, tools: [animTool()],
    readout: P => `ωt = ${Math.round(P.ph)}°：$M_O(mv)$ = <b>${sg(2 * Math.cos(P.ph * RAD) ** 3)} mabω</b>（${Math.cos(P.ph * RAD) > 0.01 ? '逆时针' : Math.cos(P.ph * RAD) < -0.01 ? '顺时针' : '零'}）`,
    svg(P) {
      const O = [230, 150], a = 150, b = 90, t = P.ph * RAD, M = [O[0] + a * Math.cos(t), O[1] - b * Math.sin(2 * t)], v = [-a * Math.sin(t), -2 * b * Math.cos(2 * t)];
      let d = ''; for (let i = 0; i <= 120; i++) { const q = i / 120 * 2 * Math.PI; d += (i ? 'L' : 'M') + f(O[0] + a * Math.cos(q)) + ',' + f(O[1] - b * Math.sin(2 * q)); }
      let s = D.arrow(50, O[1], 410, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [420, O[1] + 5] }) + D.arrow(O[0], 270, O[0], 30, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] + 12, 36] }) + `<path d="${d}" class="dsh"/>` + D.txt(O[0] - 14, O[1] + 20, 'O');
      s += D.arrow(...O, ...M, { c: 'g', h: 10, w: 4, s: 2 }) + D.arrow(...M, M[0] + v[0] * 0.3, M[1] + v[1] * 0.3, { c: 'u', l: 'v', s: 1 }) + `<circle cx="${f(M[0])}" cy="${f(M[1])}" r="6" class="kdot"/>`;
      return s;
    },
    steps: [
      ['读题', '质点在 Oxy 平面内运动，轨迹是图中的“8”字形曲线。求动量 mv 对原点 O 之矩（对 z 轴的动量矩）。'],
      ['求速度', '$$v_x=#frac{#t{d}x}{#t{d}t}=-aωsinωt，v_y=#frac{#t{d}y}{#t{d}t}=2bωcos2ωt$$'],
      ['动量矩公式', '仿照力对点之矩的解析式：$$M_O(mv)=x·mv_y-y·mv_x=m(xv_y-yv_x)$$'],
      ['代入化简', '$$M_O(mv)=m[acosωt·2bωcos2ωt+bsin2ωt·aωsinωt]$$用 $sin2ωt=2sinωtcosωt$、$cos2ωt+sin^2ωt=cos^2ωt$：$$M_O(mv)=2mabωcosωt(cos2ωt+sin^2ωt)=2mabωcos^3ωt$$']
    ]
  }],
  write: ['$v_x=-aωsinωt，v_y=2bωcos2ωt$', '$M_O(mv)=m(xv_y-yv_x)=mabω(2cosωtcos2ωt+sin2ωtsinωt)$', '$=2mabωcosωt(cos2ωt+sin^2ωt)=2mabωcos^3ωt$'],
  rd: ['对运动方程求导。', '对 z 轴的动量矩是代数量，逆时针为正。', '$sin2ωtsinωt=2sin^2ωtcosωt$，提出 $2cosωt$。'],
  ans: '$M_O(mv)=2mabωcos^3ωt$（逆时针为正）。', pit: ['不要漏掉 $sin2ωt$ 求导出来的系数 2。']
});

/* ---------- 第 8 题 离合器 ---------- */
reg({
  id: 'h33-8', nav: '8', short: '离合器接合',
  tag: 'P175 · 第 8 题 · 图 3-3-22', title: '离合器接合后两轮的共同角速度及所需摩擦力矩',
  orig: '如图 3-3-22 所示，A 为离合器，开始时轮 2 静止，轮 1 具有角速度 $ω_0$，当离合器接合后，依靠摩擦使轮 2 启动。轮 1 和 2 的转动惯量分别为 $J_1$ 和 $J_2$。试求：（1）当离合器接合后，两轮共同转动的角速度 ω；（2）若经过 t 后两轮的转速相同，离合器应有多大的摩擦力矩 $M_f$。',
  given: '轮 1：$J_1$，初角速度 $ω_0$；轮 2：$J_2$，初始静止；经过时间 t 转速相同', ask: '（1）共同角速度 ω；（2）摩擦力矩 $M_f$', kp: ['t33-9', 't33-10'],
  sum: ['离合器：共同角速度和摩擦力矩', '$ω=#frac{J_1ω_0}{J_1+J_2}$，$M_f=#frac{J_1J_2ω_0}{(J_1+J_2)t}$'],
  variants: [{
    phn: ['读题', '选对象', '动量矩守恒', '转动微分方程', '求解'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t33-9'], 3: ['t33-10'] },
    qz: { 1: ['接合过程中，两轮组成的系统对转轴的动量矩守恒吗？', ['守恒', '不守恒，有摩擦力矩'], 0, '摩擦力矩是两轮之间的内力矩；轴承约束力过轴线，重力垂直于轴线且过轴线，对转轴的矩为零。'] },
    svg() {
      const y = 130;
      let s = `<rect x="60" y="50" width="22" height="160" class="body"/>` + D.ln(82, y, 214, y, 'frm') + `<rect x="120" y="${y - 22}" width="40" height="12" class="body"/><rect x="120" y="${y + 10}" width="40" height="12" class="body"/>`;
      s += `<path d="M212,${y - 6} L252,${y - 32} L252,${y + 32} L212,${y + 6} Z" class="body"/><path d="M262,${y - 32} L302,${y - 6} L302,${y + 6} L262,${y + 32} Z" class="body"/>` + D.ln(302, y, 420, y, 'frm') + `<rect x="340" y="${y - 22}" width="40" height="12" class="body"/><rect x="340" y="${y + 10}" width="40" height="12" class="body"/><rect x="420" y="60" width="22" height="140" class="body"/>`;
      s += D.note(71, 232, '1') + D.note(431, 222, '2') + D.txt(257, y - 44, 'A') + D.couple(71, y, 30, false, 'ω_0', { c: 'k', a1: -60, a2: 60, lp: [116, y - 34] });
      s += D.couple(257, y, 50, false, 'M_f', { c: 'u', s: 3, a1: 200, a2: 330, lp: [257, y + 74] });
      return s;
    },
    steps: [
      ['读图', '轮 1 以 $ω_0$ 转动，轮 2 静止；离合器 A 接合后靠摩擦带动轮 2，最后两轮以同一角速度 ω 转动。'],
      ['取两轮为系统', '离合器的摩擦力矩是两轮之间的内力矩；轴承约束力、重力对转轴的矩为零。系统对转轴的动量矩守恒。'],
      ['（1）动量矩守恒', '$$J_1ω_0+0=(J_1+J_2)ω$$$$ω=#frac{J_1ω_0}{J_1+J_2}$$'],
      ['（2）取轮 2', '对轮 2，摩擦力矩 $M_f$ 是外力矩。设 $M_f$ 不变，由定轴转动微分方程 $J_2#frac{#t{d}ω}{#t{d}t}=M_f$，从 0 积分到 t：$$J_2(ω-0)=M_ft$$'],
      ['求解', '$$M_f=#frac{J_2ω}{t}=#frac{J_1J_2ω_0}{(J_1+J_2)t}$$取轮 1 校核：$J_1(ω_0-ω)=M_ft$，结果相同。']
    ]
  }],
  write: [['解：（1）取两轮为系统，摩擦力矩为内力矩，对转轴动量矩守恒：'], '$J_1ω_0=(J_1+J_2)ω，ω=#frac{J_1ω_0}{J_1+J_2}$', ['（2）取轮 2，$J_2#frac{#t{d}ω}{#t{d}t}=M_f$，积分得'], '$J_2ω=M_ft，M_f=#frac{J_1J_2ω_0}{(J_1+J_2)t}$'],
  rd: ['内力矩不改变系统的动量矩。', '轮 2 初始静止，动量矩为零。', '取单个轮时，摩擦力矩成了外力矩。', '设摩擦力矩为常量。'],
  ans: '（1）$ω=#frac{J_1ω_0}{J_1+J_2}$；（2）$M_f=#frac{J_1J_2ω_0}{(J_1+J_2)t}$。', pit: ['求摩擦力矩必须取单个轮，对整体它是内力矩。']
});

/* ---------- 第 9 题 双半径鼓轮 ---------- */
reg({
  id: 'h33-9', nav: '9', short: '双半径鼓轮悬挂两物',
  tag: 'P175 · 第 9 题 · 图 3-3-23', title: '固结的两轮悬挂重物 A、B，求鼓轮的角加速度',
  orig: '如图 3-3-23 所示结构中，半径分别为 R、r 的圆轮固结在一起，对轴 O 的转动惯量为 $J_O$，轮上绳子分别悬挂两重物 A、B。A 和 B 的质量分别为 $m_A$ 和 $m_B$，且 $m_A>m_B$，求鼓轮的角加速度 α。',
  given: '两轮半径 R、r，固结，对 O 的转动惯量 $J_O$；A 挂在大轮上（质量 $m_A$），B 挂在小轮上（质量 $m_B$），$m_A>m_B$', ask: '鼓轮的角加速度 α', kp: ['t33-8', 't33-2'],
  sum: ['鼓轮的角加速度', '$α=#frac{(m_AR-m_Br)g}{J_O+m_AR^2+m_Br^2}$'],
  variants: [{
    phn: PHN, ph: [0, 1, 2, 2, 4],
    kst: { 1: ['t33-8'], 2: ['t33-2'] },
    qz: { 2: ['B 的动量对 O 之矩与 ω 同向还是反向？', ['同向', '反向'], 0, 'B 在右侧随鼓轮逆时针转动向上运动，对 O 的动量矩也是逆时针。'] },
    params: { ph: { label: '鼓轮转角 φ', min: 0, max: 90, step: 1, val: 20, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 30, mode: 'bounce' }, tools: [animTool()],
    readout: P => `鼓轮逆时针转过 φ：A 下降 Rφ = ${n2(P.ph * RAD)}R，B 上升 rφ = ${n2(P.ph * RAD)}r`,
    svg(P) {
      const O = [220, 110], R = 90, r = 50, f2 = P.ph * RAD, xa = O[0] - R, xb = O[0] + r, ya = 230 + R * f2, yb = 300 - r * f2;
      let s = cir(O, R) + cir(O, r) + mark(O, R, 90 + P.ph) + D.fixed(...O) + D.txt(O[0] - 16, O[1] - 8, 'O') + D.ln(...O, ...pol(...O, R, 130), 'ln') + D.txt(...pol(...O, R * 0.78, 120), 'R') + D.ln(...O, ...pol(...O, r, 45), 'ln') + D.txt(...pol(...O, r * 0.6, 62), 'r');
      s += rope([xa, O[1]], [xa, ya]) + box(xa, ya, 44, 38) + D.txt(xa, ya + 26, 'A') + rope([xb, O[1]], [xb, yb]) + box(xb, yb, 40, 34) + D.txt(xb, yb + 24, 'B');
      s += D.af(xa, ya + 38, 44, 270, { s: 1, g: 0, l: 'm_Ag', lp: [xa - 34, ya + 78] }) + D.af(xb, yb + 34, 40, 270, { s: 1, g: 0, l: 'm_Bg', lp: [xb + 36, yb + 70] });
      s += D.af(xa - 34, ya + 4, 40, 270, { c: 'u', s: 2, g: 0, l: 'v_A', lp: [xa - 54, ya + 40] }) + D.af(xb + 32, yb + 30, 40, 90, { c: 'u', s: 2, g: 0, l: 'v_B', lp: [xb + 54, yb] }) + D.couple(...O, R + 20, false, 'ω', { c: 'u', s: 2, u: 4, a1: 60, a2: 110, lp: [O[0] + 6, O[1] - R - 36] });
      s += D.couple(...O, R + 20, false, 'α', { c: 'r', s: 4, a1: 60, a2: 110, lp: [O[0] + 6, O[1] - R - 36] });
      return s;
    },
    steps: [
      ['读图', '两轮固结，绕 O 转动。A 挂在大轮左侧（半径 R），B 挂在小轮右侧（半径 r）。$m_AR>m_Br$ 时鼓轮逆时针转，A 下降、B 上升。'],
      ['取整体', '取鼓轮与 A、B 组成的质点系，绳的拉力是内力。外力：$m_Ag$、$m_Bg$、鼓轮重力和轴承约束力，后两者过 O。'],
      ['系统的动量矩', '逆时针为正，$v_A=Rω$，$v_B=rω$：$$L_O=J_Oω+m_Av_AR+m_Bv_Br=(J_O+m_AR^2+m_Br^2)ω$$'],
      ['外力矩', '$m_Ag$ 在左侧，力臂 R，逆时针；$m_Bg$ 在右侧，力臂 r，顺时针：$$ΣM_O(F^{(e)})=m_AgR-m_Bgr$$'],
      ['动量矩定理', '$$(J_O+m_AR^2+m_Br^2)α=(m_AR-m_Br)g$$$$α=#frac{(m_AR-m_Br)g}{J_O+m_AR^2+m_Br^2}$$']
    ]
  }],
  write: [['解：取鼓轮与 A、B 为质点系，逆时针为正。'], '$L_O=J_Oω+m_AR^2ω+m_Br^2ω$', '$ΣM_O(F^{(e)})=m_AgR-m_Bgr$', '$#frac{#t{d}L_O}{#t{d}t}=ΣM_O：(J_O+m_AR^2+m_Br^2)α=(m_AR-m_Br)g$', '$α=#frac{(m_AR-m_Br)g}{J_O+m_AR^2+m_Br^2}$'],
  rd: ['取整体可避开两段绳的拉力。', 'A、B 看成质点，速度分别为 Rω、rω。', '', 'ω 对时间求导得 α。', ''],
  ans: '$α=#frac{(m_AR-m_Br)g}{J_O+m_AR^2+m_Br^2}$（逆时针）。', pit: ['A、B 的动量矩都要计入，不能只算鼓轮的 $J_Oω$。']
});

/* ---------- 第 10 题 ---------- */
reg({
  id: 'h33-10', nav: '10', short: '挂重物与加力', think: 1,
  tag: 'P175 · 第 10 题 · 图 3-3-24', title: '绳端挂重 W 与绳端加力 F = W，两滑轮的角加速度是否相等？',
  orig: '如图 3-3-24 所示，两相同的均质滑轮各绕一细绳，图 a 中绳的末端挂一重为 W 的重物；图 b 中绳的末端作用一铅直向下的力 F，且 F = W，问两轮的角加速度是否相等？', given: '两滑轮相同（半径 R，转动惯量 J）；a）挂重物 W；b）加力 F = W', ask: '比较两轮的角加速度', kp: ['t33-10', 't33-8'],
  sum: ['两轮角加速度是否相等', '不相等，$α_b=#frac{WR}{J}>α_a=#frac{WR}{J+WR^2/g}$'],
  variants: [{
    phn: ['读题', '图 b', '图 a', '比较'], ph: [0, 1, 2, 3],
    kst: { 1: ['t33-10'], 2: ['t33-8'] },
    qz: { 0: ['两轮的角加速度相等吗？', ['相等', '不相等'], 1, ''] },
    svg() {
      const A = [120, 90], B = [340, 90], R = 60;
      let s = '';
      [[A, 'a）'], [B, 'b）']].forEach(([O, t]) => { s += cir(O, R) + D.fixed(...O) + D.txt(O[0] - 16, O[1] - 10, 'O') + D.ln(...O, ...pol(...O, R, 130), 'ln') + D.txt(...pol(...O, R * 0.7, 118), 'R') + rope([O[0] + R, O[1]], [O[0] + R, 220]) + D.note(O[0], 320, t); });
      s += box(A[0] + R, 220, 34, 30) + D.af(A[0] + R, 250, 44, 270, { g: 0, l: 'W', lp: [A[0] + R + 24, 290] }) + D.af(B[0] + R, 220, 50, 270, { g: 0, l: 'F', lp: [B[0] + R + 22, 264] });
      s += D.af(A[0] + R, 220, 40, 90, { c: 'u', s: 2, g: 0, l: 'F_T', lp: [A[0] + R + 26, 196] }) + D.couple(...A, R + 16, true, 'α_a', { c: 'r', s: 2, a1: 120, a2: 60, lp: [A[0], A[1] - R - 30] }) + D.couple(...B, R + 16, true, 'α_b', { c: 'r', s: 1, a1: 120, a2: 60, lp: [B[0], B[1] - R - 30] });
      return s;
    },
    steps: [
      ['读题', '两滑轮相同，设半径 R、转动惯量 J。图 a 绳端挂重 W；图 b 绳端直接加力 F = W。'],
      ['图 b', '绳端的力就是 F：$$Jα_b=FR=WR，α_b=#frac{WR}{J}$$'],
      ['图 a', '重物加速下降，绳的拉力 $F_T<W$。取滑轮和重物为系统，对 O 用动量矩定理，v = Rω：$$#frac{#t{d}}{#t{d}t}(Jω+#frac{W}{g}vR)=WR$$$$α_a=#frac{WR}{J+#frac{W}{g}R^2}$$'],
      ['比较', '$α_a<α_b$，两轮角加速度不相等。图 a 中 W 既要使滑轮转动，又要使重物加速，绳的拉力小于 W。']
    ]
  }],
  write: [['答：不相等。'], '$图 b：Jα_b=WR，α_b=#frac{WR}{J}$', '$图 a：(J+#frac{W}{g}R^2)α_a=WR，α_a=#frac{WR}{J+WR^2/g}$', ['所以 $α_a<α_b$。']],
  rd: ['', '绳端的力已知，直接列定轴转动微分方程。', '重物的动量矩 $#frac{W}{g}vR$ 也要计入。', ''],
  ans: '不相等，$α_a=#frac{WR}{J+WR^2/g}<α_b=#frac{WR}{J}$。', pit: ['挂重物时绳的拉力不等于 W。']
});

/* ---------- 第 11 题 ---------- */
reg({
  id: 'h33-11', nav: '11', short: '两轮带动重物上升',
  tag: 'P176 · 第 11 题 · 图 3-3-25', title: '轮 C 上作用力偶 M，经轮 B 提升重物 A，求 A 的加速度',
  orig: '如图 3-3-25 所示，已知轮 B、轮 C 的半径分别为 R、r，对各自水平转轴 B、C 的转动惯量分别为 $J_1$、$J_2$，重物 A 的质量为 m，在轮 C 上作用一力偶矩 M。设绳与轮之间不打滑，试求重物 A 上升的加速度。',
  given: '轮 B：R、$J_1$；轮 C：r、$J_2$，力偶矩 M；重物 A 质量 m；绳与轮不打滑', ask: '重物 A 上升的加速度 a', kp: ['t33-10', 't33-8'],
  sum: ['重物 A 上升的加速度', '$a=#frac{(M-mgr)R^2r}{J_1r^2+J_2R^2+mr^2R^2}$'],
  variants: [{
    phn: PHN, ph: [0, 1, 3, 3, 2, 4],
    kst: { 1: ['t33-8'], 2: ['t33-10'] },
    qz: { 2: ['轮 B 两侧绳的拉力相等吗？', ['不相等，差值使轮 B 加速转动', '相等'], 0, '轮 B 有转动惯量且加速转动，两侧拉力之差对 B 的矩等于 $J_1α_B$。'] },
    params: { ph: { label: '轮 C 转角 φ', min: 0, max: 120, step: 1, val: 30, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'ph', speed: 40, mode: 'bounce' }, tools: [animTool()],
    readout: P => `轮 C 转过 φ，绳移动 rφ：A 上升 rφ = ${n2(P.ph * RAD)}r，轮 B 转过 rφ/R`,
    svg(P) {
      const B = [200, 100], R = 70, C = [330, 300], r = 45, f2 = P.ph * RAD, xa = B[0] - R, ya = 270 - r * f2, x2 = B[0] + R;
      let s = cir(B, R) + mark(B, R, 90 - P.ph * r / R) + D.fixed(...B) + D.txt(B[0] - 16, B[1] - 8, 'B') + D.ln(...B, ...pol(...B, R, 40), 'ln') + D.txt(...pol(...B, R * 0.6, 54), 'R');
      s += cir(C, r) + mark(C, r, 90 + P.ph) + D.fixed(...C) + D.txt(C[0] + 16, C[1] - 6, 'C') + D.ln(...C, ...pol(...C, r, 120), 'ln') + D.txt(...pol(...C, r * 0.6, 140), 'r');
      s += rope([xa, B[1]], [xa, ya]) + box(xa, ya, 40, 34) + D.txt(xa, ya + 24, 'A') + rope([x2, B[1]], [C[0] - r, C[1]]);
      s += D.couple(...C, r + 16, false, 'M', { c: 'k', a1: -50, a2: 40, lp: [C[0] + r + 34, C[1] + 10] });
      s += D.af(xa, ya + 34, 40, 270, { s: 1, u: 2, g: 0, l: 'mg', lp: [xa + 24, ya + 72] }) + D.af(xa, ya, 40, 90, { c: 'u', s: 1, u: 2, g: 0, l: 'F_{T1}', lp: [xa - 30, ya - 30] });
      s += D.af(xa, B[1], 44, 270, { c: 'u', s: 2, u: 3, g: 0, l: 'F′_{T1}', lp: [xa - 34, B[1] + 50] }) + D.af(x2, B[1], 44, 270, { c: 'u', s: 2, u: 3, g: 0, l: 'F_{T2}', lp: [x2 + 32, B[1] + 50] }) + D.couple(...B, R + 16, true, 'α_B', { c: 'u', s: 2, a1: 120, a2: 60, lp: [B[0], B[1] - R - 30] });
      s += D.af(C[0] - r, C[1], 44, 90, { c: 'u', s: 3, u: 4, g: 0, l: 'F′_{T2}', lp: [C[0] - r - 36, C[1] - 32] }) + D.couple(...C, r + 30, false, 'α_C', { c: 'u', s: 3, a1: 70, a2: 150, lp: [C[0] - 30, C[1] - r - 44] });
      s += D.af(xa + 34, ya + 30, 44, 90, { c: 'r', s: 5, g: 0, l: 'a', lp: [xa + 48, ya - 10] });
      return s;
    },
    steps: [
      ['读图', '力偶 M 使轮 C 逆时针转，左侧绕入绳子，经轮 B 把重物 A 提起。设 A 段绳拉力 $F_{T1}$，B、C 之间绳拉力 $F_{T2}$。要求拉力之外的加速度，须分别取三个物体。'],
      ['取重物 A', '向上为正：$$ma=F_{T1}-mg$$'],
      ['取轮 B', '顺时针为正，$J_1α_B=(F_{T2}-F_{T1})R$'],
      ['取轮 C', '逆时针为正，$J_2α_C=M-F_{T2}r$'],
      ['运动学关系', '绳不打滑，绳上各点速度大小相同：$$a=Rα_B=rα_C$$'],
      ['联立求解', '由 C 得 $F_{T2}=#frac{M}{r}-#frac{J_2a}{r^2}$，由 A 得 $F_{T1}=m(g+a)$，代入 B：$$#frac{J_1a}{R^2}=#frac{M}{r}-#frac{J_2a}{r^2}-mg-ma$$$$a=#frac{(M-mgr)R^2r}{J_1r^2+J_2R^2+mr^2R^2}$$']
    ]
  }],
  write: [['解：（1）重物 A：'], '$ma=F_{T1}-mg$', ['（2）轮 B：'], '$J_1α_B=(F_{T2}-F_{T1})R$', ['（3）轮 C：'], '$J_2α_C=M-F_{T2}r$', ['（4）$a=Rα_B=rα_C$，联立解得'], '$a=#frac{(M-mgr)R^2r}{J_1r^2+J_2R^2+mr^2R^2}$'],
  rd: ['', '重物平移，用质点运动微分方程。', '', '轮 B 两侧拉力不等。', '', '轮 C 的转动方向由 M 决定。', '把 $α_B$、$α_C$ 都换成 a。', '分子分母同乘 $R^2r^2$。'],
  ans: '$a=#frac{(M-mgr)R^2r}{J_1r^2+J_2R^2+mr^2R^2}$。', pit: ['轮 B、C 都有转动惯量，绳的拉力在两轮之间各段不相等。', 'α_B、α_C 不同，与 a 的关系分别用各自的半径。']
});

/* ---------- 第 12 题 ---------- */
reg({
  id: 'h33-12', nav: '12', short: '摆动法测转动惯量',
  tag: 'P176 · 第 12 题 · 图 3-3-26', title: '刚体挂在水平轴 DE 上微幅摆动，测周期 T，求对 AB 轴的转动惯量',
  orig: '如图 3-3-26 所示，已知：为求刚体对于通过重心 G 的轴 AB 的转动惯量，用两杆 AD、BE 与刚体牢固连接，并借两杆将刚体活动地挂在水平轴 DE 上。AB 轴平行于 DE，然后使刚体绕 DE 轴做微小摆动，求出振动周期 T。如果刚体的质量为 m，轴 AB 与 DE 间的距离为 h，杆 AD 和 BE 的质量忽略不计，试求刚体对 AB 轴的转动惯量。',
  given: '刚体质量 m；AB 过重心 G 且平行于 DE，两轴相距 h；绕 DE 微幅摆动的周期 T；杆重不计', ask: '$J_{AB}$', kp: ['t33-7', 't33-6', 't33-10'],
  sum: ['刚体对 AB 轴的转动惯量', '$J_{AB}=mg(#frac{T^2}{4π^2}-#frac{h}{g})h$'],
  variants: [{
    phn: ['读题', '平行移轴', '列方程', '求周期', '求解'], ph: [0, 1, 2, 3, 4],
    kst: { 1: ['t33-6'], 2: ['t33-10'], 3: ['t33-7'] },
    qz: { 1: ['$J_{DE}$ 与 $J_{AB}$ 的关系是？', ['$J_{DE}=J_{AB}+mh^2$', '$J_{AB}=J_{DE}+mh^2$'], 0, 'AB 过重心 G，是质心轴；从质心轴移到 DE 要加 $mh^2$。'] },
    params: { tt: { label: '时间 t/T', min: 0, max: 2, step: 0.01, val: 0.1, fmt: v => n2(v) } },
    anim: { k: 'tt', speed: 0.5, mode: 'loop', auto: true }, tools: [animTool()],
    readout: P => `侧视：φ = <b>${n1(12 * Math.cos(2 * Math.PI * P.tt))}°</b>，摆动一次用时 T`,
    svg(P) {
      const y = 60, yA = 180;
      let s = D.ln(40, y, 320, y, 'dd') + `<rect x="60" y="${y - 7}" width="250" height="14" class="body"/>` + ceil(52, 92, y - 16) + D.hatch(52, y + 16, 92, y + 16, 1) + ceil(278, 318, y - 16) + D.hatch(278, y + 16, 318, y + 16, 1);
      s += D.rod([[100, y + 7], [100, yA], [140, yA]]) + D.rod([[270, y + 7], [270, yA], [230, yA]]) + `<path d="M140,${yA - 12} C160,${yA - 30} 200,${yA - 26} 230,${yA - 12} L230,${yA + 14} C200,${yA + 34} 150,${yA + 30} 140,${yA + 14} Z" class="body"/>` + D.ln(90, yA, 290, yA, 'dd');
      s += D.txt(74, y - 30, 'D') + D.txt(296, y - 30, 'E') + D.txt(86, yA + 22, 'A') + D.txt(286, yA + 22, 'B') + `<circle cx="185" cy="${yA}" r="4" class="kdot"/>` + D.txt(185, yA - 10, 'G') + D.dim(300, y, 300, yA, 'h', { off: -12 });
      const O = [430, y], ph = 12 * Math.cos(2 * Math.PI * P.tt), G = pol(...O, 120, -90 + ph);
      s += D.ln(O[0], O[1], O[0], O[1] + 170, 'dsh') + D.rod([O, G]) + `<ellipse cx="${f(G[0])}" cy="${f(G[1])}" rx="34" ry="22" class="body" transform="rotate(${f(-ph)} ${f(G[0])} ${f(G[1])})"/>` + D.pin(...O) + `<circle cx="${f(G[0])}" cy="${f(G[1])}" r="4" class="kdot"/>` + D.txt(O[0] + 30, O[1] - 2, 'DE') + D.txt(G[0] + 46, G[1] + 6, 'G');
      s += D.arc(...O, 70, -90, -90 + ph, '', {}) + D.note(O[0], 256, '侧视');
      s += D.af(...G, 50, 270, { s: 2, g: 0, l: 'mg', lp: [G[0] + 24, G[1] + 58] });
      return s;
    },
    steps: [
      ['读图', '刚体通过两根轻杆挂在水平轴 DE 上，过重心 G 的轴 AB 平行于 DE，两轴相距 h。刚体绕 DE 做微幅摆动，测得周期 T。'],
      ['平行移轴', 'AB 过重心，是质心轴：$$J_{DE}=J_{AB}+mh^2$$'],
      ['转动微分方程', '刚体绕定轴 DE 转动，转角 φ。只有重力对 DE 有矩，力臂 hsinφ：$$J_{DE}#frac{#t{d}^2φ}{#t{d}t^2}=-mghsinφ$$微幅摆动 sinφ ≈ φ：$$#frac{#t{d}^2φ}{#t{d}t^2}+#frac{mgh}{J_{DE}}φ=0$$'],
      ['周期', '这是简谐振动，固有角频率 $ω_n=#sqrt{#frac{mgh}{J_{DE}}}$：$$T=#frac{2π}{ω_n}=2π#sqrt{#frac{J_{DE}}{mgh}} ⇒ J_{DE}=#frac{T^2mgh}{4π^2}$$'],
      ['求解', '$$J_{AB}=J_{DE}-mh^2=#frac{T^2mgh}{4π^2}-mh^2=mg(#frac{T^2}{4π^2}-#frac{h}{g})h$$']
    ]
  }],
  write: [['解：刚体绕 DE 轴转动，由转动微分方程'], '$J_{DE}#frac{#t{d}^2φ}{#t{d}t^2}=-mghsinφ≈-mghφ$', '$T=2π#sqrt{#frac{J_{DE}}{mgh}}，J_{DE}=#frac{T^2mgh}{4π^2}$', ['由平行移轴定理 $J_{DE}=J_{AB}+mh^2$，得'], '$J_{AB}=mg(#frac{T^2}{4π^2}-#frac{h}{g})h$'],
  rd: ['重力的矩使 φ 减小，取负号；微幅摆动 sinφ ≈ φ。', '与 $#frac{#t{d}^2φ}{#t{d}t^2}+ω_n^2φ=0$ 对比得 $ω_n$。', 'AB 过重心，可以用平行移轴定理。', ''],
  ans: '$J_{AB}=mg(#frac{T^2}{4π^2}-#frac{h}{g})h$。', pit: ['摆动法先得到的是对悬挂轴 DE 的转动惯量，还要移回质心轴 AB。']
});
})();
