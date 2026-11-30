/* ================= 任务一 静力学基础：知识点 ================= */
kp({
  id: 't11-d', task: 't11', title: '平衡',
  sum: '物体相对地面静止或做匀速直线运动。',
  how: '平衡时合力为零；匀速直线运动也按平衡列方程。'
});
kp({
  id: 't11-e', task: 't11', title: '刚体、力和力系',
  sum: '刚体：受力后任意两点距离不变的物体。力的三要素：大小、方向、作用点。',
  how: '力系：作用于物体上的一群力。作用效果相同的两个力系互为等效力系；与一个力系等效的单个力称为该力系的合力。'
});
kp({
  id: 't11-f', task: 't11', title: '力的平行四边形公理',
  sum: '作用于同一点的两个力的合力，作用点仍在该点，大小和方向由以两力为邻边的平行四边形的对角线确定。',
  how: '也可用力三角形：两力首尾相接，由起点指向终点的边即合力。',
  w(el) {
    el.innerHTML = wbox('<svg class="dg drag" viewBox="0 0 440 280"></svg>', '', 1);
    const svg = el.querySelector('svg'), ro = el.querySelector('.wro'), O = [90, 210], V = [[200, 0], [70, -120]];
    const draw = () => {
      const R = [V[0][0] + V[1][0], V[0][1] + V[1][1]];
      let s = D.ln(O[0] + V[0][0], O[1] + V[0][1], O[0] + R[0], O[1] + R[1], 'dsh') + D.ln(O[0] + V[1][0], O[1] + V[1][1], O[0] + R[0], O[1] + R[1], 'dsh');
      if (len(R) > 6) s += D.arrow(...O, O[0] + R[0], O[1] + R[1], { c: 'r', l: 'F_R' });
      V.forEach((v, i) => { s += D.arrow(...O, O[0] + v[0], O[1] + v[1], { l: 'F_' + (i + 1) }); });
      V.forEach((v, i) => { s += hdl(O[0] + v[0], O[1] + v[1], i); });
      svg.innerHTML = s + `<circle cx="${O[0]}" cy="${O[1]}" r="4" class="kdot"/>`;
      const ang = Math.abs(angOf(V[0]) - angOf(V[1])) % 360;
      ro.innerHTML = T(`$F_1$ = ${(len(V[0]) / 10).toFixed(1)}，$F_2$ = ${(len(V[1]) / 10).toFixed(1)}，夹角 ${Math.round(ang > 180 ? 360 - ang : ang)}°，$F_R$ = <b>${(len(R) / 10).toFixed(1)}</b>（1 格 = 10 N）`);
    };
    dragH(svg, (i, p) => { V[i] = [Math.max(12, Math.min(428, p[0])) - O[0], Math.max(12, Math.min(268, p[1])) - O[1]]; draw(); });
    draw();
  }
});
kp({
  id: 't11-g', task: 't11', title: '力的可传性',
  sum: '作用于刚体上的力，可沿其作用线移到刚体内任意一点，作用效果不变。',
  how: '只适用于同一刚体；不能把力沿作用线移到另一个物体上。',
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 0 420 200"></svg>', '<button class="btn pri">沿作用线移到 B</button>');
    const svg = el.querySelector('svg'), btn = el.querySelector('button'), A = [120, 120], B = [280, 74], d = angOf([B[0] - A[0], B[1] - A[1]]);
    let s = '<path d="M60,70 L330,40 L370,150 L80,175 Z" class="body"/>' + D.ln(...pol(...A, 60, d + 180), ...pol(...B, 110, d), 'dsh');
    s += D.txt(A[0] - 6, A[1] + 22, 'A') + D.txt(B[0] + 4, B[1] + 24, 'B') + D.pin(...A, { r: 3 }) + D.pin(...B, { r: 3 });
    s += `<g class="slide" style="--tx:${f(B[0] - A[0])}px;--ty:${f(B[1] - A[1])}px">${D.af(...A, 70, d, { g: 0, l: 'F' })}</g>`;
    svg.innerHTML = s;
    btn.onclick = () => { const on = svg.classList.toggle('slid'); btn.textContent = on ? '移回 A' : '沿作用线移到 B'; };
  }
});
kp({
  id: 't11-a', task: 't11', title: '二力构件（二力杆）',
  sum: '只在两点受力、自重不计的构件；两力等值、反向，沿两受力点连线。',
  how: '判断：只在两处铰接，中间无载荷，自重不计；直杆、曲杆均可。指向未知时设为拉，解得负值即受压。',
  body: '<p>依据是二力平衡公理：刚体只受两个力作用而平衡的充要条件是两力等值、反向、共线。二力构件的两个受力点就是两铰中心，所以两力的作用线必沿两铰中心的连线；对曲杆，这条连线不沿杆身。</p>',
  w(el) {
    const A = [50, 150], B = [190, 60], C = [250, 150], E = [390, 60];
    let s = D.rod([A, B]) + D.pin(...A) + D.pin(...B);
    s += `<g class="rod"><path d="M${C} C ${C[0] + 10},${C[1] - 90} ${E[0] - 90},${E[1] - 10} ${E}" class="rodO"/><path d="M${C} C ${C[0] + 10},${C[1] - 90} ${E[0] - 90},${E[1] - 10} ${E}" class="rodI"/></g>` + D.pin(...C) + D.pin(...E);
    s += D.ln(...C, ...E, 'dsh h');
    const d1 = angOf([B[0] - A[0], B[1] - A[1]]), d2 = angOf([E[0] - C[0], E[1] - C[1]]);
    s += D.af(...B, 48, d1, { g: 7, l: 'F', lp: [B[0] + 46, B[1] - 14] }) + D.af(...A, 48, d1 + 180, { g: 7, l: 'F′', lp: [A[0] - 24, A[1] + 40] });
    s += D.af(...E, 48, d2, { g: 7, l: 'F', lp: [E[0] + 28, E[1] - 30] }) + D.af(...C, 48, d2 + 180, { g: 7, l: 'F′', lp: [C[0] - 34, C[1] + 34] });
    s += D.note(120, 200, '直杆') + D.note(320, 200, '弯杆：力沿虚线，不沿杆');
    el.innerHTML = wbox(`<svg class="dg" viewBox="0 0 440 215">${s}</svg>`);
  }
});
kp({
  id: 't11-b', task: 't11', title: '三力平衡汇交定理',
  sum: '刚体受三个不平行的力而平衡，三力作用线汇交于一点。',
  how: '用法：已知两力作用线的交点，第三力的作用线必过此点。',
  body: '<p>例 1-2-2 的刚架：B 点受力 F，D 为滚动支座（约束力铅直），A 为固定铰支座（约束力方向未知）。F 的方向改变时，F 与 $F_D$ 作用线的交点随之移动，$F_A$ 的方位也随之改变。</p>',
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 -50 470 370"></svg>', '<label><span>F 与水平线夹角</span><span class="v"></span></label><input type="range" min="-25" max="25" step="1" value="0">', 1);
    const svg = el.querySelector('svg'), inp = el.querySelector('input'), ro = el.querySelector('.wro');
    const A = [110, 220], Dd = [380, 220], B = [110, 85], C = [380, 85], Fm = 20, W = Dd[0] - A[0];
    const draw = () => {
      const b = +inp.value, u = [Math.cos(b * RAD), Math.sin(b * RAD)];
      el.querySelector('.v').textContent = b + '°';
      const Ky = B[1] - W * Math.tan(b * RAD), K = [Dd[0], Ky];
      // F_A 沿 A→K，解 F + F_D·(0,1) + t·uAK = 0
      const ak = [K[0] - A[0], -(K[1] - A[1])], L = len(ak), ua = [ak[0] / L, ak[1] / L];
      const t = -Fm * u[0] / ua[0], FD = -Fm * u[1] - t * ua[1];
      let s = D.rod([A, B, C, Dd]) + D.fixed(...A) + D.roller(...Dd) + D.pin(...B) + D.pin(...C);
      s += D.txt(A[0] - 18, A[1] + 4, 'A') + D.txt(Dd[0] + 20, Dd[1] + 4, 'D') + D.txt(B[0] - 6, B[1] - 14, 'B') + D.txt(C[0] + 18, C[1] - 8, 'C');
      s += D.ln(...pol(...B, 60, b + 180), ...pol(...K, 30, b), 'dsh') + D.ln(Dd[0], -40, Dd[0], 300, 'dsh');
      s += D.ln(A[0], A[1], K[0] + (K[0] - A[0]) * 0.1, K[1] + (K[1] - A[1]) * 0.1, 'dsh h');
      s += `<circle cx="${K[0]}" cy="${f(Ky)}" r="6" class="kdot"/>` + D.note(K[0] - 12, Ky - 10, '交点', { a: 'end' });
      s += D.ai(...B, 62, b, { g: 6, l: 'F', lp: pol(...B, 52, b + 180).map((v, k) => v + (k ? -14 : 0)) });
      const sgn = t >= 0 ? 1 : -1, da = angOf([ua[0] * sgn, -ua[1] * sgn]);
      s += D.af(...A, 20 + Math.abs(t) * 3, da, { c: 'r', g: 7, l: 'F_A' });
      s += D.ai(...Dd, 16 + Math.abs(FD) * 3, FD >= 0 ? 90 : 270, { c: 'r', g: 30, l: 'F_D', lp: [Dd[0] + 26, Dd[1] + (FD >= 0 ? 60 : -40)] });
      svg.innerHTML = s;
      ro.innerHTML = T(`F = 20 kN 时：$F_A$ = <b>${Math.abs(t).toFixed(1)} kN</b>，$F_D$ = <b>${Math.abs(FD).toFixed(1)} kN</b>${b === 0 ? '（例 1-2-2）' : ''}`);
    };
    inp.oninput = draw; draw();
  }
});
kp({
  id: 't11-h', task: 't11', title: '作用与反作用定律',
  sum: '两物体间的作用力与反作用力同时存在，等值、反向、共线，分别作用在两个物体上。',
  how: '两力作用在不同物体上，不能相互平衡。拆开物体系时，同一处的一对力记为 F 与 F′，指向相反。',
  w(el) {
    el.innerHTML = wbox('<svg class="dg" viewBox="0 0 440 190"></svg>', '<button class="btn pri">在 C 处拆开</button>');
    const svg = el.querySelector('svg'), btn = el.querySelector('button'), C = [220, 100];
    let s = `<g class="slide" style="--tx:-40px;--ty:0px">${D.rod([[60, 100], C])}${D.ai(...C, 46, 0, { c: 'u', g: 7, s: 1, l: 'F_C', lp: [C[0] - 40, C[1] - 14] })}</g>`;
    s += `<g class="slide" style="--tx:40px;--ty:0px">${D.rod([C, [380, 100]])}${D.ai(...C, 46, 180, { c: 'u', g: 7, s: 1, l: 'F′_C', lp: [C[0] + 40, C[1] - 14] })}</g>`;
    s += D.pin(...C);
    svg.innerHTML = s;
    btn.onclick = () => { const on = svg.classList.toggle('slid'); svg.querySelectorAll('[data-s]').forEach(e => e.classList.toggle('on', on)); btn.textContent = on ? '合上' : '在 C 处拆开'; };
  }
});
kp({
  id: 't11-c', task: 't11', title: '约束和约束力',
  sum: '约束力的方向与约束所能阻止的位移方向相反；大小未知，由平衡条件求出。',
  how: '柔索：沿绳背离物体。光滑面：沿公法线指向物体。圆柱铰链、固定铰支座：方向未知，用两个正交分力表示。滚动支座：垂直于支承面。',
  w(el) {
    const fig = (svg, cap) => `<figure><svg viewBox="0 0 160 130">${svg}</svg><figcaption>${cap}</figcaption></figure>`;
    const c1 = D.hatch(40, 18, 120, 18, -1) + D.ln(80, 18, 80, 76, 'rope') + `<rect x="58" y="76" width="44" height="32" class="body"/>` + D.af(80, 76, 40, 90, { c: 'u', l: 'F_T', lp: [104, 52] });
    const c5 = D.hatch(20, 110, 140, 110, 1) + `<circle cx="80" cy="72" r="38" class="body"/>` + D.af(80, 110, 46, 90, { c: 'u', g: 0, l: 'F_N', lp: [104, 80] });
    const c2 = D.fixed(80, 78) + D.af(80, 78, 46, 0, { c: 'u', g: 6, l: 'F_x', lp: [140, 70] }) + D.af(80, 78, 46, 90, { c: 'u', g: 6, l: 'F_y', lp: [100, 26] });
    const c3 = D.roller(80, 80) + D.af(80, 80, 50, 90, { c: 'u', g: 6, l: 'F_N', lp: [104, 30] });
    el.innerHTML = `<div class="cons">${fig(c1, '<b>柔索</b>')}${fig(c5, '<b>光滑接触面</b>')}${fig(c2, '<b>固定铰支座</b>')}${fig(c3, '<b>活动铰支座</b>')}</div>`;
  }
});
kp({
  id: 't11-i', task: 't11', title: '内力与外力',
  sum: '系统内各物体之间的相互作用力是内力；系统外物体对系统的作用力是外力。',
  how: '画物体系整体的受力图只画外力；内力成对出现、等值反向共线，不画。拆开后，原来的内力成为各部分的外力。'
});
kp({
  id: 't11-j', task: 't11', title: '受力图的画法',
  sum: '取分离体 → 画主动力 → 在每个解除约束处按约束类型画约束力。',
  how: '先找二力构件；先局部后整体；作用力与反作用力用 F、F′ 对应标注，指向相反。',
  body: '<ol class="four"><li><b>取分离体</b>：把研究对象从周围物体中分离出来，单独画出简图。</li><li><b>画主动力</b>：重力、载荷等已知力。</li><li><b>画约束力</b>：分离体在哪几处与其他物体相连，就在这几处按约束类型画约束力，每个力都要能指出施力物体。</li><li><b>检查</b>：整体图不画内力；各分图之间的作用力与反作用力等值、反向。</li></ol>'
});
