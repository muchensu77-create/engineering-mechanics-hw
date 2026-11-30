/* ================= 其余知识点的演示 ================= */
// 分步演示：按钮切换，draw(k) 返回 [svg, 读数]
function stepW(el, vb, labels, draw) {
  el.innerHTML = wbox(`<svg class="dg" viewBox="${vb}"></svg>`, labels.map((t, i) => `<button class="btn" data-k="${i}">${t}</button>`).join(''), 1);
  const svg = el.querySelector('svg'), ro = el.querySelector('.wro');
  const show = k => { const r = draw(k); svg.innerHTML = r[0]; ro.innerHTML = T(r[1] || ''); markSy(ro); el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('pri', +b.dataset.k === k)); };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => show(+b.dataset.k));
  show(0);
}
// 滑块演示：sl = [{ k, label, min, max, step, val, fmt }]，draw(P) 返回 [svg, 读数]
function sliderW(el, vb, sl, draw, extra) {
  el.innerHTML = wbox(`<svg class="dg" viewBox="${vb}"></svg>`, sl.map(s => `<label><span>${s.label}</span><span class="v" data-v="${s.k}"></span></label><input type="range" data-k="${s.k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.val}">`).join('') + (extra || ''), 1);
  const svg = el.querySelector('svg'), ro = el.querySelector('.wro'), P = {};
  sl.forEach(s => { P[s.k] = s.val; });
  const upd = () => { sl.forEach(s => { el.querySelector(`[data-v="${s.k}"]`).textContent = (s.fmt || (v => v))(P[s.k]); el.querySelector(`input[data-k="${s.k}"]`).value = P[s.k]; }); const r = draw(P); svg.innerHTML = r[0]; ro.innerHTML = T(r[1] || ''); };
  el.querySelectorAll('input[data-k]').forEach(i => i.oninput = () => { P[i.dataset.k] = +i.value; upd(); });
  upd();
  return { P, upd, el };
}
// 播放：每帧把 P[k] 加 dv，超过上限回到下限；元素离开页面自动停
function playW(w, k, dv, max, min) {
  const b = w.el.querySelector('.wplay'); let raf = 0;
  const tick = () => { if (!w.el.isConnected) return; w.P[k] += dv; if (w.P[k] > max) w.P[k] = min; w.upd(); raf = requestAnimationFrame(tick); };
  b.onclick = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; b.textContent = '播放'; } else { b.textContent = '暂停'; raf = requestAnimationFrame(tick); } };
}
const kv = (id, o) => Object.assign(KP[id], o);
const n1 = v => (Math.round(v * 10) / 10).toFixed(1);

/* ---------- 任务一 ---------- */
kv('t11-d', {
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 0 460 200"></svg>', '<button class="btn pri" data-m="0">静止</button><button class="btn" data-m="1">匀速直线运动</button><button class="btn" data-m="2">加速运动</button>', 1);
    const svg = el.querySelector('svg'), ro = el.querySelector('.wro');
    let m = 0, x = 60, v = 0, raf = 0;
    const draw = () => {
      const F = m === 2 ? 34 : 20, fr = 20, y = 140;
      let s = D.hatch(10, y, 450, y, 1) + `<rect x="${f(x)}" y="${y - 50}" width="70" height="50" class="body"/>`;
      s += D.af(x + 70, y - 25, F * 3, 0, { g: 0, l: 'F', lp: [x + 80 + F * 3, y - 34] }) + D.af(x, y - 2, fr * 3, 180, { g: 0, c: 'u', l: 'F_f', lp: [x - fr * 3 - 10, y - 12] });
      s += D.af(x + 35, y - 25, 40, 270, { g: 0, l: 'G', lp: [x + 52, y + 26] }) + D.af(x + 35, y, 40, 90, { g: 0, c: 'u', l: 'F_N', lp: [x + 54, y - 52] });
      if (m) s += D.af(x + 35, y - 70, 20 + v * 12, 0, { c: 'g', h: 9, w: 4, g: 0, l: 'v', lp: [x + 70 + v * 12, y - 76] });
      svg.innerHTML = s;
      ro.innerHTML = T(m === 2 ? `F = 34 > $F_f$ = 20，合力不为零：<b>不平衡</b>，速度越来越大。` : `F = $F_f$ = 20，G = $F_N$，合力为零：<b>平衡</b>${m ? '，速度保持不变' : ''}。`);
    };
    const tick = () => { if (!el.isConnected) return; if (m === 2) v += 0.02; x += v; if (x > 340) { x = 20; if (m === 2) v = 0.6; } draw(); raf = requestAnimationFrame(tick); };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      m = +b.dataset.m; el.querySelectorAll('[data-m]').forEach(c => c.classList.toggle('pri', c === b));
      cancelAnimationFrame(raf); x = 60; v = m ? 0.6 : 0; if (m) raf = requestAnimationFrame(tick); draw();
    });
    draw();
  }
});
kv('t11-e', {
  w(el) {
    sliderW(el, '0 0 460 260', [
      { k: 'F', label: '大小 F', min: 10, max: 50, step: 1, val: 30, fmt: v => v + ' N' },
      { k: 'a', label: '方向（与门板夹角）', min: 10, max: 170, step: 1, val: 90, fmt: v => v + '°' },
      { k: 'x', label: '作用点到门轴的距离', min: 0.2, max: 1, step: 0.01, val: 0.9, fmt: v => n1(v) + ' m' }
    ], P => {
      const O = [60, 130], L = 340, Pp = [O[0] + L * P.x, O[1]], u = [Math.cos(P.a * RAD), Math.sin(P.a * RAD)];
      const t = (O[0] - Pp[0]) * u[0] + (O[1] - Pp[1]) * u[1], foot = [Pp[0] + u[0] * t, Pp[1] + u[1] * t], d = Math.hypot(foot[0] - O[0], foot[1] - O[1]), M = P.F * P.x * Math.sin(P.a * RAD);
      let s = D.hatch(40, 60, 40, 200, 1) + D.rod([O, [O[0] + L, O[1]]]) + D.pin(...O) + D.txt(O[0] - 4, O[1] + 30, 'O');
      s += D.ln(Pp[0] - u[0] * 400, Pp[1] - u[1] * 400, Pp[0] + u[0] * 120, Pp[1] + u[1] * 120, 'dsh');
      s += D.ai(...Pp, P.F * 2.4, -P.a, { g: 0, l: 'F' });
      if (d > 8) s += D.ln(...O, ...foot, 'dsh h') + D.note((O[0] + foot[0]) / 2 - 10, (O[1] + foot[1]) / 2 - 6, 'd', { c: 'r' });
      return [s, `力臂 d = ${n1(P.x * Math.sin(P.a * RAD))} m，转动效果 $M=F·d$ = <b>${n1(M)} N·m</b>。大小、方向、作用点任一个变化，效果就变。`];
    });
  }
});
kv('t11-i', {
  w(el) {
    stepW(el, '0 0 460 180', ['取整体', '取物块 A', '取物块 B'], k => {
      const y = 120, A = [60, y], B = [260, y];
      let s = D.hatch(20, y, 450, y, 1) + `<rect x="${A[0]}" y="${y - 50}" width="70" height="50" class="body"${k === 2 ? ' opacity=".2"' : ''}/><rect x="${B[0]}" y="${y - 50}" width="70" height="50" class="body"${k === 1 ? ' opacity=".2"' : ''}/>`;
      s += D.txt(A[0] + 35, y - 18, 'A') + D.txt(B[0] + 35, y - 18, 'B');
      if (k === 0) s += D.ln(130, y - 25, 260, y - 25, 'rope');
      if (k !== 1) s += D.af(330, y - 25, 70, 0, { g: 0, l: 'F', lp: [412, y - 34] });
      if (k === 1) s += D.af(130, y - 25, 60, 0, { g: 0, c: 'u', l: 'F_T', lp: [200, y - 34] });
      if (k === 2) s += D.af(260, y - 25, 60, 180, { g: 0, c: 'u', l: 'F′_T', lp: [190, y - 34] });
      if (k === 0) s += `<rect x="50" y="${y - 62}" width="290" height="70" class="focus"/>`;
      return [s, ['整体受力图只画外力 F。绳的拉力在 A、B 之间成对出现，是内力，不画。', '拆开后，绳对 A 的拉力 $F_T$ 成为 A 的外力。', '绳对 B 的拉力 $F′_T$ 与 $F_T$ 等值反向。'][k]];
    });
  }
});
kv('t11-j', {
  w(el) {
    stepW(el, '0 0 460 210', ['原图', '取分离体', '画主动力', '画约束力'], k => {
      const y = 110, A = [70, y], B = [390, y];
      let s = (k ? '' : D.fixed(...A) + D.roller(...B)) + D.rod([A, B]) + D.pin(...A) + D.pin(...B) + D.txt(A[0] - 4, y - 16, 'A') + D.txt(B[0] + 4, y - 16, 'B');
      if (k === 0 || k >= 2) s += D.ai(230, y - 5, 54, 270, { g: 0, l: 'F', lp: [246, y - 44] });
      if (k === 3) s += D.ai(...A, 44, 0, { c: 'u', g: 6, l: 'F_{Ax}', lp: [A[0] - 34, y - 12] }) + D.ai(...A, 44, 90, { c: 'u', g: 6, l: 'F_{Ay}', lp: [A[0] + 28, y + 50] }) + D.ai(...B, 44, 90, { c: 'u', g: 6, l: 'F_B', lp: [B[0] + 26, y + 50] });
      return [s, ['A 为固定铰支座，B 为滚动支座，梁上作用 F。', '去掉支座，把梁单独画出来。', '画已知的主动力 F。', '在解除约束的 A、B 处按约束类型画约束力：A 用两个正交分力，B 垂直于支承面。'][k]];
    });
  }
});

/* ---------- 任务二 ---------- */
kv('t12-g', {
  w(el) {
    stepW(el, '0 0 340 300', ['选对象', '画受力图', '建坐标', '列方程'], k => {
      const A = [60, 60], B = [240, 60], C = [60, 270];
      let s = D.hatch(50, 30, 50, 290, 1) + D.rod([A, B], { style: k ? 'opacity:.3' : '' }) + D.rod([C, B], { style: k ? 'opacity:.3' : '' }) + D.pin(...A) + D.pin(...C) + D.pin(...B);
      s += D.af(...B, 50, 270, { g: 6, l: 'G', lp: [B[0] + 18, B[1] + 56] }) + D.txt(A[0] + 4, A[1] - 14, 'A') + D.txt(B[0] + 4, B[1] - 14, 'B') + D.txt(C[0] + 16, C[1] + 4, 'C');
      if (k === 0) s += `<circle cx="${B[0]}" cy="${B[1]}" r="18" class="focus"/>`;
      if (k >= 1) s += D.af(...B, 60, 180, { c: 'u', g: 6, l: 'F_{AB}', lp: [B[0] - 70, B[1] - 12] }) + D.af(...B, 60, 229.4, { c: 'u', g: 6, l: 'F_{BC}', lp: [B[0] - 62, B[1] + 60] });
      if (k >= 2) s += D.axes(...B, { len: 60, back: 22 });
      return [s, ['取铰 B：已知力 G 和两个待求杆力都作用在 B 上，未知量两个。', 'AB、BC 为二力杆，杆力沿杆，均设为拉力。', 'x 轴水平，y 轴铅直；$F_{AB}$ 垂直于 y 轴。', '先列 $ΣF_y=0$，只含 $F_{BC}$；再列 $ΣF_x=0$ 求 $F_{AB}$。解得负值即受压。'][k]];
    });
  }
});

/* ---------- 任务三 力偶 ---------- */
kv('t13-1', {
  how: '力偶在任一轴上的投影之和为零，不能与一个力等效；同一平面内力偶矩相等的两个力偶等效。',
  w(el) {
    sliderW(el, '0 0 460 230', [
      { k: 'F', label: '力 F', min: 10, max: 50, step: 1, val: 30, fmt: v => v + ' N' },
      { k: 'd', label: '力偶臂 d', min: 0.4, max: 2, step: 0.1, val: 1.2, fmt: v => n1(v) + ' m' },
      { k: 's', label: '转向', min: -1, max: 1, step: 2, val: 1, fmt: v => v > 0 ? '逆时针' : '顺时针' }
    ], P => {
      const c = 230, h = P.d * 90, x1 = c - h / 2, x2 = c + h / 2, y = 115, L = P.F * 2;
      let s = D.rod([[40, y], [420, y]]) + D.af(x1, y, L, P.s > 0 ? 270 : 90, { g: 6, l: 'F', lp: [x1 - 20, y + (P.s > 0 ? L : -L) * 0.7] }) + D.af(x2, y, L, P.s > 0 ? 90 : 270, { g: 6, l: 'F′', lp: [x2 + 22, y - (P.s > 0 ? L : -L) * 0.7] });
      s += D.dim(x1, 200, x2, 200, 'd', { off: 12 }) + D.couple(c, y, 26, P.s < 0, 'M', { c: 'r' });
      return [s, `$M=±F·d$ = ${P.s > 0 ? '+' : '−'}${P.F} × ${n1(P.d)} = <b>${P.s > 0 ? '' : '−'}${n1(P.F * P.d)} N·m</b>（逆时针为正）`];
    });
  }
});
kv('t13-2', {
  how: '求约束力时，先判断约束力是否组成力偶：滚动支座的约束力方向已知，固定铰的约束力必与它平行、反向。',
  w(el) {
    sliderW(el, '0 0 460 220', [{ k: 'M', label: '主动力偶 M', min: 10, max: 60, step: 1, val: 30, fmt: v => v + ' N·m' }], P => {
      const y = 100, A = [60, y], B = [400, y], R = P.M / 4, L = 14 + R * 3;
      let s = D.fixed(...A) + D.roller(...B) + D.rod([A, B]) + D.pin(...A) + D.pin(...B) + D.couple(230, y, 28, true, 'M') + D.txt(A[0] - 4, y - 16, 'A') + D.txt(B[0] + 4, y - 16, 'B');
      s += D.ai(...B, L, 90, { c: 'r', g: 30, l: 'F_B', lp: [B[0] + 26, y + 30 + L] }) + D.af(...A, L, 270, { c: 'r', g: 30, l: 'F_A', lp: [A[0] + 26, y + 30 + L] }) + D.dim(60, 190, 400, 190, 'l = 4 m', { off: 12 });
      return [s, `$F_A=F_B=#frac{M}{l}$ = ${P.M} / 4 = <b>${n1(R)} N</b>。$F_A$、$F_B$ 组成逆时针力偶，与顺时针的 M 平衡。`];
    });
  }
});
kv('t13-3', {
  how: '求力偶臂：过一力作用线上任一点作另一力作用线的垂线，垂线长即 d。',
  w(el) {
    sliderW(el, '0 0 460 260', [{ k: 'a', label: '力与杆的夹角', min: 15, max: 90, step: 1, val: 60, fmt: v => v + '°' }], P => {
      const y = 130, A = [130, y], B = [330, y], L = 70, d = 200 * Math.sin(P.a * RAD);
      let s = D.rod([[60, y], [400, y]]) + D.af(...A, L, 180 + P.a, { g: 0, l: 'F', lp: pol(...A, L + 16, 180 + P.a) }) + D.af(...B, L, P.a, { g: 0, l: 'F′', lp: pol(...B, L + 16, P.a) });
      s += D.ln(...pol(...A, 140, P.a), ...pol(...A, 140, 180 + P.a), 'dsh') + D.ln(...pol(...B, 140, P.a), ...pol(...B, 140, 180 + P.a), 'dsh');
      const foot = [A[0] + 200 * Math.cos(P.a * RAD) ** 2, y - 200 * Math.cos(P.a * RAD) * Math.sin(P.a * RAD)];
      s += D.ln(...B, ...foot, 'dsh h') + D.note((B[0] + foot[0]) / 2 + 10, (y + foot[1]) / 2, 'd', { c: 'r' }) + D.txt(A[0], y + 24, 'A') + D.txt(B[0], y + 24, 'B');
      return [s, `AB = 2 m，力偶臂 d = AB·sinα = <b>${n1(2 * Math.sin(P.a * RAD))} m</b>。d 是两条作用线间的垂直距离，不是 AB。`];
    });
  }
});

/* ---------- 任务四 平面任意力系 ---------- */
kv('t14-1', {
  how: '力臂 d 是矩心到力作用线的垂直距离；力的作用线过矩心时力矩为零。',
  w(el) {
    el.innerHTML = wbox('<svg class="dg drag" viewBox="0 0 440 280"></svg>', '', 1);
    const svg = el.querySelector('svg'), ro = el.querySelector('.wro'), O = [140, 170], Pp = [300, 120]; let V = [-40, -90];
    const draw = () => {
      const u = [V[0] / len(V), V[1] / len(V)], t = (O[0] - Pp[0]) * u[0] + (O[1] - Pp[1]) * u[1], foot = [Pp[0] + u[0] * t, Pp[1] + u[1] * t];
      const cr = (Pp[0] - O[0]) * (-V[1]) - (-(Pp[1] - O[1])) * V[0], d = Math.abs(cr) / len(V), M = cr / 100;
      let s = D.ln(...[Pp[0] - u[0] * 400, Pp[1] - u[1] * 400], ...[Pp[0] + u[0] * 300, Pp[1] + u[1] * 300], 'dsh') + D.ln(...O, ...foot, 'dsh h') + D.rt(...foot, angOf([O[0] - foot[0], O[1] - foot[1]]), angOf(u), 8);
      s += `<circle cx="${O[0]}" cy="${O[1]}" r="5" class="kdot"/>` + D.txt(O[0] - 14, O[1] + 4, 'O') + D.note((O[0] + foot[0]) / 2 + 12, (O[1] + foot[1]) / 2, 'd', { c: 'r' });
      s += D.arrow(...Pp, Pp[0] + V[0], Pp[1] + V[1], { l: 'F' }) + hdl(Pp[0] + V[0], Pp[1] + V[1], 0) + `<circle cx="${Pp[0]}" cy="${Pp[1]}" r="4" class="kdot"/>`;
      svg.innerHTML = s;
      ro.innerHTML = T(`F = ${n1(len(V) / 10)} N，d = ${n1(d / 100)} m，$M_O(F)$ = <b>${M > 0.05 ? '+' : M < -0.05 ? '−' : ''}${n1(Math.abs(M) / 10)} N·m</b>（${M > 0.05 ? '使物体绕 O 逆时针转，取正' : M < -0.05 ? '顺时针，取负' : '作用线过 O，力矩为零'}）`);
    };
    dragH(svg, (i, p) => { V = [Math.max(12, Math.min(428, p[0])) - Pp[0], Math.max(12, Math.min(268, p[1])) - Pp[1]]; if (len(V) < 15) V = [15, 0]; draw(); });
    draw();
  }
});
kv('t14-2', {
  how: '矩心取在两个未知力作用线的交点，一个方程只含一个未知量。也可用二矩式或三矩式。',
  w(el) {
    sliderW(el, '0 0 460 230', [{ k: 'a', label: 'F 到 A 的距离 a', min: 0.5, max: 5.5, step: 0.1, val: 2, fmt: v => n1(v) + ' m' }], P => {
      const y = 100, A = [60, y], B = [420, y], s6 = 60, x = A[0] + P.a * s6, FB = 20 * P.a / 6, FA = 20 - FB;
      let s = D.fixed(...A) + D.roller(...B) + D.rod([A, B]) + D.pin(...A) + D.pin(...B) + D.ai(x, y - 5, 54, 270, { g: 0, l: 'F', lp: [x + 16, y - 44] }) + D.txt(A[0] - 4, y - 16, 'A') + D.txt(B[0] + 4, y - 16, 'B');
      s += D.ai(...A, 14 + FA * 2.5, 90, { c: 'r', g: 30, l: 'F_{Ay}', lp: [A[0] + 30, y + 40 + FA * 2.5] }) + D.ai(...B, 14 + FB * 2.5, 90, { c: 'r', g: 30, l: 'F_B', lp: [B[0] + 26, y + 40 + FB * 2.5] }) + D.dim(A[0], 210, x, 210, 'a', { off: 12 });
      return [s, `F = 20 kN，l = 6 m，$F_{Ax}$ = 0。<br>$ΣM_A=0：F_B*6-20*${n1(P.a)}=0$ ⇒ $F_B$ = <b>${n1(FB)} kN</b><br>$ΣF_y=0：F_{Ay}+F_B-20=0$ ⇒ $F_{Ay}$ = <b>${n1(FA)} kN</b>`];
    });
  }
});
kv('t14-3', {
  how: '计算时用合力代替均布载荷；集度 q 的单位是 kN/m。',
  w(el) {
    sliderW(el, '0 0 460 220', [
      { k: 'q', label: '集度 q', min: 2, max: 10, step: 1, val: 5, fmt: v => v + ' kN/m' },
      { k: 'l', label: '分布长度 l', min: 1, max: 5, step: 0.5, val: 3, fmt: v => n1(v) + ' m' }
    ], P => {
      const y = 140, x1 = 60, x2 = x1 + P.l * 70, h = 14 + P.q * 4, mid = (x1 + x2) / 2;
      let s = D.rod([[40, y], [420, y]]) + D.q(x1, x2, y - 5, { h }) + D.ai(mid, y - 5, 20 + P.q * P.l * 1.6, 270, { c: 'r', g: 0, dash: 1, l: 'F_q', lp: [mid + 22, y - 30 - P.q * P.l * 1.6] });
      s += D.dim(x1, 190, x2, 190, 'l', { off: 12 }) + D.dim(x1, 168, mid, 168, 'l/2', { off: -10 });
      return [s, `合力 $F_q=ql$ = ${P.q} × ${n1(P.l)} = <b>${n1(P.q * P.l)} kN</b>，作用在这一段的中点。`];
    });
  }
});
kv('t14-4', {
  how: '固定端既限制移动又限制转动，画受力图时除两个正交分力外，还有约束力偶 $M_A$，转向可先假设。',
  w(el) {
    sliderW(el, '0 0 460 220', [
      { k: 'F', label: 'F', min: 5, max: 30, step: 1, val: 15, fmt: v => v + ' kN' },
      { k: 'a', label: 'F 到固定端的距离 a', min: 0.5, max: 4, step: 0.1, val: 3, fmt: v => n1(v) + ' m' }
    ], P => {
      const y = 100, A = [60, y], x = A[0] + P.a * 90;
      let s = D.wall(50, 40, 170, 1) + D.rod([A, [420, y]]) + D.ai(x, y - 5, 50, 270, { g: 0, l: 'F', lp: [x + 16, y - 40] }) + D.txt(A[0] + 10, y - 16, 'A');
      s += D.ai(...A, 14 + P.F * 2, 90, { c: 'r', g: 6, l: 'F_{Ay}', lp: [A[0] + 30, y + 30 + P.F * 2] }) + D.couple(A[0] + 30, y, 22, false, 'M_A', { c: 'r', lp: [A[0] + 30, y - 32] }) + D.dim(A[0], 190, x, 190, 'a', { off: 12 });
      return [s, `$F_{Ax}$ = 0，$F_{Ay}=F$ = <b>${P.F} kN</b>，$M_A=F·a$ = ${P.F} × ${n1(P.a)} = <b>${n1(P.F * P.a)} kN·m</b>（逆时针）`];
    });
  }
});
kv('t14-5', {
  how: '数研究对象上的未知量：整体超过三个时，从中间铰处拆开，先取未知量为三个的部分。',
  w(el) {
    stepW(el, '0 0 460 200', ['整体', '梁 CD', '梁 AC'], k => {
      const y = 100, A = [40, y], B = [200, y], C = [300, y], Dd = [430, y];
      let s = (k ? '' : D.fixed(...A) + D.roller(...B) + D.roller(...Dd)) + D.rod([A, C], { style: k === 1 ? 'opacity:.2' : '' }) + D.rod([C, Dd], { style: k === 2 ? 'opacity:.2' : '' }) + [A, B, C, Dd].map(p => D.pin(...p)).join('');
      s += D.ai(120, y - 5, 46, 270, { g: 0, l: 'F_1', lp: [136, y - 40], style: k === 1 ? 'opacity:.2' : '' }) + D.ai(370, y - 5, 46, 270, { g: 0, l: 'F_2', lp: [386, y - 40], style: k === 2 ? 'opacity:.2' : '' });
      s += D.txt(A[0], y - 16, 'A') + D.txt(B[0], y - 16, 'B') + D.txt(C[0], y - 16, 'C') + D.txt(Dd[0], y - 16, 'D');
      const u = (p, deg, l, lp) => D.ai(...p, 40, deg, { c: 'u', g: 6, l, lp });
      if (k === 0) s += u(A, 0, 'F_{Ax}', [A[0] - 4, y + 26]) + u(A, 90, 'F_{Ay}', [A[0] + 26, y + 50]) + u(B, 90, 'F_B', [B[0] + 22, y + 50]) + u(Dd, 90, 'F_D', [Dd[0] + 22, y + 50]);
      if (k === 1) s += D.af(...C, 40, 180, { c: 'u', g: 6, l: 'F_{Cx}', lp: [C[0] - 48, y + 22] }) + u(C, 90, 'F_{Cy}', [C[0] + 26, y + 50]) + u(Dd, 90, 'F_D', [Dd[0] + 22, y + 50]);
      if (k === 2) s += u(A, 0, 'F_{Ax}', [A[0] - 4, y + 26]) + u(A, 90, 'F_{Ay}', [A[0] + 26, y + 50]) + u(B, 90, 'F_B', [B[0] + 22, y + 50]) + D.af(...C, 40, 0, { c: 'u', g: 6, l: 'F′_{Cx}', lp: [C[0] + 48, y + 22] }) + D.af(...C, 40, 270, { c: 'u', g: 6, l: 'F′_{Cy}', lp: [C[0] + 28, y + 50] });
      return [s, ['整体有 4 个未知量，三个方程解不出。', '梁 CD 只有 3 个未知量：先解它。', '求出 $F_{Cx}$、$F_{Cy}$ 后，梁 AC 只剩 $F_{Ax}$、$F_{Ay}$、$F_B$ 三个未知量。'][k]];
    });
  }
});
kv('t14-6', {
  how: '零杆：① 无载荷的两杆结点，两杆不共线，两杆都是零杆；② 无载荷的三杆结点，两杆共线，第三杆是零杆。截面法：截开后对两未知力交点取矩。',
  w(el) {
    stepW(el, '0 0 460 240', ['规则一', '规则二', '截面法'], k => {
      const P = [[40, 200], [150, 200], [260, 200], [370, 200], [95, 90], [205, 90], [315, 90], [420, 90]];
      const bars = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4], [1, 4], [2, 5], [2, 6], [3, 6], [3, 7]];
      const hot = k === 0 ? [[3, 7], [6, 7]] : k === 1 ? [[1, 4]] : [];
      let s = bars.map(([a, b]) => D.bar(P[a], P[b], { cls: hot.some(h => h[0] === a && h[1] === b) ? 'zero' : '' })).join('') + P.map(p => D.pin(...p, { r: 4 })).join('');
      s += D.fixed(...P[0]) + D.roller(...P[3]) + D.ai(205, 90, 46, 270, { g: 6, l: 'F', lp: [222, 50] });
      if (k < 2) s += `<circle cx="${k ? 150 : 420}" cy="${k ? 200 : 90}" r="14" class="focus"/>`;
      if (k === 2) s += D.ln(235, 60, 175, 230, 'cut');
      return [s, ['右上结点只连两根不共线的杆，且无载荷：两杆都是零杆（虚线）。', '下弦中间结点连三根杆，两根共线、无载荷：第三根斜杆是零杆。', '用截面切断不超过三根杆，取一侧，对其中两杆的交点取矩，可直接求第三根杆的内力。'][k]];
    });
  }
});

/* ---------- 模块二 点的运动 ---------- */
const ELL = { a: 140, b: 70, O: [220, 140] };
const ellP = t => [ELL.O[0] + ELL.a * Math.cos(t), ELL.O[1] - ELL.b * Math.sin(t)];
function motionW(el, mode) {
  const w = sliderW(el, '0 0 440 280', [{ k: 't', label: '时间 t', min: 0, max: 6.28, step: 0.01, val: 0.8, fmt: v => v.toFixed(2) + ' s' }], P => {
    const t = P.t, [x, y] = ellP(t), O = ELL.O;
    let s = D.arrow(50, O[1], 400, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [410, O[1] + 5] }) + D.arrow(O[0], 260, O[0], 20, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] + 12, 26] });
    if (mode === 'traj') { let d = ''; for (let k = 0; k <= 80; k++) { const tt = t * k / 80, p = ellP(tt); d += (k ? 'L' : 'M') + f(p[0]) + ',' + f(p[1]); } s += `<path d="${d}" class="trace"/>`; }
    else s += `<ellipse cx="${O[0]}" cy="${O[1]}" rx="${ELL.a}" ry="${ELL.b}" class="dsh"/>`;
    if (mode === 'eq') s += D.ln(x, y, x, O[1], 'dsh h') + D.ln(x, y, O[0], y, 'dsh h') + D.note(x, O[1] + 18, 'x', { c: 'r' }) + D.note(O[0] - 12, y + 4, 'y', { c: 'r', a: 'end' });
    if (mode === 'va') { const v = [-ELL.a * Math.sin(t), -ELL.b * Math.cos(t)], a = [-ELL.a * Math.cos(t), ELL.b * Math.sin(t)];
      s += D.arrow(x, y, x + v[0] * 0.6, y + v[1] * 0.6, { c: 'u', l: 'v' }) + D.arrow(x, y, x + a[0] * 0.5, y + a[1] * 0.5, { c: 'r', l: 'a' }); }
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="6" class="kdot"/>` + D.txt(x + 12, y - 10, 'M');
    const X = 2 * Math.cos(t), Y = Math.sin(t);
    const ro = mode === 'eq' ? `$x=2cos t$ = <b>${X.toFixed(2)}</b> m，$y=sin t$ = <b>${Y.toFixed(2)}</b> m` :
      mode === 'va' ? `$v_x=#frac{dx}{dt}=-2sin t$ = ${(-2 * Math.sin(t)).toFixed(2)}，$v_y=cos t$ = ${Math.cos(t).toFixed(2)}，v = <b>${Math.hypot(2 * Math.sin(t), Math.cos(t)).toFixed(2)} m/s</b><br>$a_x=-2cos t$ = ${(-X).toFixed(2)}，$a_y=-sin t$ = ${(-Y).toFixed(2)}，a = <b>${Math.hypot(X, Y).toFixed(2)} m/s²</b>` :
      `由 $x=2cos t$，$y=sin t$ 消去 t：$#frac{x^2}{4}+y^2=1$，轨迹是椭圆。`;
    return [s, ro];
  }, '<button class="btn wplay">播放</button>');
  playW(w, 't', 0.02, 6.28, 0);
}
kv('t21-1', { how: '同一个运动可用不同方法描述；直角坐标法适合轨迹未知时，自然法适合轨迹已知时。', w: el => motionW(el, 'eq') });
kv('t21-2', { how: '速度沿轨迹切线方向；加速度指向轨迹凹的一侧。', w: el => motionW(el, 'va') });
kv('t21-5', { how: '轨迹方程只反映点走过的路线，不含时间。', w: el => motionW(el, 'traj') });
kv('t21-3', {
  how: '匀速曲线运动 $a_τ=0$，但 $a_n≠0$；直线运动 $a_n=0$。',
  w(el) {
    sliderW(el, '0 0 420 330', [
      { k: 'v', label: '速度 v', min: 0.5, max: 4, step: 0.1, val: 2, fmt: v => n1(v) + ' m/s' },
      { k: 'at', label: '切向加速度 aτ', min: -3, max: 3, step: 0.1, val: 1, fmt: v => n1(v) + ' m/s²' },
      { k: 'p', label: '点的位置', min: 0, max: 360, step: 1, val: 40, fmt: v => v + '°' }
    ], P => {
      const O = [210, 175], R = 100, Rm = 2, M = pol(...O, R, P.p), an = P.v * P.v / Rm, k = 30;
      const tdir = P.p + 90, ndir = P.p + 180, ta = pol(...M, P.at * k, tdir), na = pol(...M, an * k, ndir);
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="dsh"/>` + D.pin(...O, { r: 3 }) + D.txt(O[0] - 12, O[1] + 4, 'O');
      if (Math.abs(P.at) > 0.15) s += D.arrow(...M, ...ta, { c: 'g', l: 'a_τ' });
      s += D.arrow(...M, ...na, { c: 'g', l: 'a_n' }) + D.arrow(...M, ta[0] + na[0] - M[0], ta[1] + na[1] - M[1], { c: 'r', l: 'a' }) + D.af(...M, P.v * 30, tdir, { c: 'u', g: 0, l: 'v', dash: 1 });
      s += `<circle cx="${f(M[0])}" cy="${f(M[1])}" r="6" class="kdot"/>`;
      return [s, `ρ = 2 m。$a_n=#frac{v^2}{ρ}$ = <b>${n1(an)} m/s²</b>，指向圆心；$a_τ$ = ${n1(P.at)} m/s²，沿切线；全加速度 a = <b>${n1(Math.hypot(an, P.at))} m/s²</b>`];
    });
  }
});
kv('t21-4', {
  how: '各点速度垂直于该点的转动半径，大小与半径成正比。',
  w(el) {
    const w = sliderW(el, '0 0 420 300', [
      { k: 'w', label: '角速度 ω', min: 0.2, max: 2, step: 0.1, val: 1, fmt: v => n1(v) + ' rad/s' },
      { k: 'f', label: '转角', min: 0, max: 360, step: 1, val: 20, fmt: v => Math.round(v) + '°' }
    ], P => {
      const O = [210, 150], r1 = 60, r2 = 120;
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${r2}" class="body"/>` + D.pin(...O, { r: 4 }) + D.couple(O[0], O[1], 24, false, 'ω', { c: 'r' });
      [[r1, 'A'], [r2, 'B']].forEach(([r, n]) => {
        const p = pol(...O, r, P.f + (n === 'A' ? 120 : 0));
        s += D.ln(...O, ...p, 'dsh') + D.af(...p, r * P.w * 0.6, P.f + (n === 'A' ? 120 : 0) + 90, { c: 'u', g: 0, l: 'v_' + n }) + `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" class="kdot"/>` + D.txt(p[0] + 10, p[1] + 16, n);
      });
      return [s, `$r_A$ = 0.5 m，$r_B$ = 1 m：$v_A=r_Aω$ = <b>${n1(0.5 * P.w)} m/s</b>，$v_B=r_Bω$ = <b>${n1(P.w)} m/s</b>；$a_{nB}=r_Bω^2$ = ${n1(P.w * P.w)} m/s²`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'f', 1, 360, 0);
  }
});
