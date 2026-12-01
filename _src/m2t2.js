/* ================= 模块二 任务二 刚体的基本运动：知识点、例题、作业 ================= */
(() => {
taskDesc('t22', '刚体的两种基本运动：平行移动和定轴转动。平移刚体上各点运动相同；转动刚体上各点做圆周运动，$v=Rω$，$a_τ=Rα$，$a_n=Rω^2$。');

/* ---------- 局部工具 ---------- */
const dot = (p, r = 5) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" class="kdot"/>`;
const sleeve = (x, y, deg, w = 40, h = 22) => `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" class="body" transform="translate(${f(x)} ${f(y)}) rotate(${f(-deg)})"/>`;
// 齿轮/带轮：圆 + 轮齿短线 + 一条半径标记线（随 th 转动，th 为数学角，度）
function gear(c, r, z, th, o = {}) {
  let s = `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" class="body"/>`;
  if (z) for (let k = 0; k < z; k++) { const a = th + k * 360 / z, p = pol(...c, r - 5, a), q = pol(...c, r + (o.ring ? -10 : 4), a); s += D.ln(...p, ...q, 'ln'); }
  s += D.ln(...c, ...pol(...c, r * 0.85, th), 'dsh h') + D.pin(...c, { r: 4 });
  return s;
}
// 外公切线（开口带）
function belt(c1, r1, c2, r2) {
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]), u = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d], nrm = [u[1], -u[0]], k = (r1 - r2) / d, h = Math.sqrt(1 - k * k);
  return [1, -1].map(sg => { const m = [k * u[0] + sg * h * nrm[0], k * u[1] + sg * h * nrm[1]]; return [[c1[0] + r1 * m[0], c1[1] + r1 * m[1]], [c2[0] + r2 * m[0], c2[1] + r2 * m[1]]]; });
}
const cplArrow = (c, r, val, lab, col, o = {}) => Math.abs(val) < 1e-3 ? '' : D.couple(...c, r, val < 0, lab, Object.assign({ c: col }, o));

/* ================= 知识点 ================= */
kp({
  id: 't22-1', task: 't22', title: '刚体的平行移动',
  sum: '刚体运动时，其上任一直线始终与它的初始位置平行，称为平行移动，简称平移。平移刚体上各点的轨迹形状相同；同一瞬时，各点的速度相同，加速度也相同。',
  how: '各点轨迹为直线称直线平移，为曲线称曲线平移。平移刚体的运动可用其上任一点的运动代表，归结为点的运动学问题。',
  w(el) {
    const w = sliderW(el, '0 0 460 330', [
      { k: 'm', label: '平移类型', min: 0, max: 1, step: 1, val: 1, fmt: v => v ? '曲线平移' : '直线平移' },
      { k: 't', label: '时间 t', min: 0, max: 6.28, step: 0.01, val: 0.6, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      let s = '', A, B, vA, aA, ro;
      if (P.m === 1) {
        const O1 = [120, 60], O2 = [320, 60], l = 160, ph = 0.6 * Math.sin(P.t), dph = 0.6 * Math.cos(P.t), ddph = -0.6 * Math.sin(P.t);
        A = [O1[0] + l * Math.sin(ph), O1[1] + l * Math.cos(ph)]; B = [O2[0] + l * Math.sin(ph), O2[1] + l * Math.cos(ph)];
        s += D.hatch(80, 50, 360, 50, -1) + [O1, O2].map(c => `<path d="M${f(c[0] - l * Math.sin(0.6))},${f(c[1] + l * Math.cos(0.6))} A${l},${l} 0 0 0 ${f(c[0] + l * Math.sin(0.6))},${f(c[1] + l * Math.cos(0.6))}" class="trace"/>`).join('');
        s += D.rod([O1, A]) + D.rod([O2, B]) + `<rect x="${f(A[0] - 30)}" y="${f(A[1])}" width="${f(B[0] - A[0] + 60)}" height="22" class="body"/>` + D.pin(...O1) + D.pin(...O2) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 });
        const L = 0.5, v = L * dph, at = L * ddph, an = L * dph * dph, d = ph / RAD;
        vA = [v, d]; aA = [at, an, d];
        ro = `钢索长 0.5 m，$φ=0.6sin t$：$v_A=v_B$ = <b>${Math.abs(v).toFixed(2)} m/s</b>，$a_A=a_B$ = <b>${Math.hypot(at, an).toFixed(2)} m/s²</b>。A、B 的轨迹是半径相同的圆弧。`;
      } else {
        const x = 230 + 120 * Math.sin(P.t), y = 200;
        A = [x - 70, y - 40]; B = [x + 70, y - 40];
        s += D.hatch(30, y + 30, 440, y + 30, 1) + `<rect x="${f(x - 90)}" y="${y - 60}" width="180" height="90" class="body"/>` + D.ln(40, A[1], 420, A[1], 'trace') + D.ln(40, A[1] + 60, 420, A[1] + 60, 'trace');
        B = [x + 70, y + 20];
        vA = [0.8 * Math.cos(P.t), 90]; aA = [-0.8 * Math.sin(P.t), 0, 90];
        ro = `$x=0.8sin t$：$v_A=v_B$ = <b>${Math.abs(vA[0]).toFixed(2)} m/s</b>，$a_A=a_B$ = <b>${Math.abs(aA[0]).toFixed(2)} m/s²</b>。A、B 的轨迹是两条平行直线。`;
      }
      [A, B].forEach((p, i) => {
        const dir = P.m ? vA[1] : 0, v = vA[0]; // 曲线平移：速度垂直于钢索，与水平线夹角等于钢索偏角
        if (Math.abs(v) > 0.03) s += D.af(...p, Math.abs(v) * (P.m ? 160 : 90), dir + (v < 0 ? 180 : 0), { c: 'r', g: 0, l: 'v_' + 'AB'[i] });
      });
      s += dot(A) + dot(B) + D.txt(A[0] - 14, A[1] + 22, 'A') + D.txt(B[0] + 14, B[1] + 22, 'B');
      return [s, ro];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 0.02, 6.28, 0);
  }
});
kp({
  id: 't22-2', task: 't22', title: '定轴转动：转角和角速度',
  sum: '刚体运动时，其内（或其延伸部分）有一条直线始终不动，称为定轴转动。转动方程 $φ=f(t)$，转角 φ 以 rad 计，逆时针为正；角速度 $ω=#frac{dφ}{dt}$，单位 rad/s。',
  how: '工程中常用转速 n（r/min）表示转动快慢：$ω=#frac{2πn}{60}=#frac{πn}{30}$。转轴以外各点的轨迹都是圆或圆弧。',
  w(el) {
    const w = sliderW(el, '0 0 420 300', [
      { k: 'n', label: '转速 n', min: 0, max: 30, step: 1, val: 10, fmt: v => v + ' r/min' },
      { k: 't', label: '时间 t', min: 0, max: 12, step: 0.01, val: 1, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      const O = [210, 150], R = 110, w0 = Math.PI * P.n / 30, ph = w0 * P.t, deg = (ph / RAD) % 360;
      let s = D.ln(O[0], O[1], O[0] + R + 40, O[1], 'dsh') + gear(O, R, 0, deg) + D.ln(...O, ...pol(...O, R + 30, deg), 'ln');
      if (deg > 4) s += D.arc(...O, 46, 0, deg, 'φ', { lo: 14 });
      s += cplArrow(O, R + 18, w0, 'ω', 'k', { a1: 200, a2: 250, lp: pol(...O, R + 40, 230) }) + D.txt(O[0] - 14, O[1] + 22, 'O') + dot(pol(...O, R, deg));
      return [s, `$ω=#frac{πn}{30}$ = <b>${w0.toFixed(3)} rad/s</b>；$φ=ωt$ = <b>${ph.toFixed(2)} rad</b>（${Math.round(ph / RAD)}°，已转 ${Math.floor(ph / 2 / Math.PI)} 圈）`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 0.02, 12, 0);
  }
});
kp({
  id: 't22-3', task: 't22', title: '角加速度；匀速和匀变速转动',
  sum: '角加速度 $α=#frac{dω}{dt}=#frac{d^2φ}{dt^2}$，单位 rad/s²。匀速转动：$φ=φ_0+ωt$。匀变速转动：$ω=ω_0+αt$，$φ=φ_0+ω_0t+#frac{1}{2}αt^2$。',
  how: 'ω 与 α 同号时加速转动，异号时减速转动。φ、ω、α 之间的关系与点的直线运动中 x、v、a 的关系相同。',
  w(el) {
    const w = sliderW(el, '0 0 420 330', [
      { k: 'w', label: '初角速度 ω₀', min: -2, max: 2, step: 0.1, val: 1, fmt: v => n1(v) + ' rad/s' },
      { k: 'a', label: '角加速度 α', min: -1, max: 1, step: 0.1, val: -0.3, fmt: v => n1(v) + ' rad/s²' },
      { k: 't', label: '时间 t', min: 0, max: 8, step: 0.01, val: 1, fmt: v => v.toFixed(2) + ' s' }
    ], P => {
      const O = [210, 165], R = 100, om = P.w + P.a * P.t, ph = P.w * P.t + 0.5 * P.a * P.t * P.t, deg = ph / RAD;
      let s = D.ln(O[0], O[1], O[0] + R + 30, O[1], 'dsh') + gear(O, R, 0, deg) + dot(pol(...O, R, deg));
      s += cplArrow(O, R + 22, om, 'ω', 'r', { a1: om > 0 ? 60 : 120, a2: om > 0 ? 120 : 60, lp: pol(...O, R + 44, 90) }) + cplArrow(O, R + 22, P.a, 'α', 'u', { a1: P.a > 0 ? 240 : 300, a2: P.a > 0 ? 300 : 240, lp: pol(...O, R + 46, 270) });
      s += D.txt(O[0] - 14, O[1] + 22, 'O');
      const st = Math.abs(om) < 0.02 || Math.abs(P.a) < 0.02 ? (Math.abs(P.a) < 0.02 ? '匀速转动' : 'ω = 0，转向即将改变') : om * P.a > 0 ? 'ω、α 同号：加速转动' : 'ω、α 异号：减速转动';
      return [s, `$ω=ω_0+αt$ = <b>${om.toFixed(2)} rad/s</b>，$φ=ω_0t+#frac{1}{2}αt^2$ = <b>${ph.toFixed(2)} rad</b>；${st}。`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 't', 0.01, 8, 0);
  }
});
kp({
  id: 't22-4', task: 't22', title: '转动刚体内各点的速度',
  sum: '转动半径为 R 的点做圆周运动：$s=Rφ$，$v=Rω$，方向垂直于转动半径，指向与 ω 的转向一致。',
  how: '同一瞬时各点的速度与转动半径成正比，沿半径呈线性分布；转轴上各点速度为零。',
  w(el) {
    const w = sliderW(el, '0 0 440 340', [
      { k: 'w', label: '角速度 ω', min: 0.4, max: 2, step: 0.1, val: 1, fmt: v => n1(v) + ' rad/s' },
      { k: 'f', label: '转角 φ', min: 0, max: 360, step: 1, val: 20, fmt: v => Math.round(v) + '°' }
    ], P => {
      const O = [220, 170], R = 120, k = 0.35;
      let s = gear(O, R, 0, P.f) + D.ln(...pol(...O, R, P.f + 180), ...pol(...O, R, P.f), 'ln');
      for (let i = -4; i <= 4; i++) { if (!i) continue; const r = R * i / 4, p = pol(...O, r, P.f), L = Math.abs(r) * P.w * k; s += D.af(...p, L, P.f + 90 * Math.sign(i), { c: i === 4 || i === -4 ? 'r' : 'g', g: 0, h: 9, w: 4, l: i === 4 ? 'v' : '' }); }
      const tip = (sg) => pol(...pol(...O, R * sg, P.f), R * P.w * k, P.f + 90 * sg);
      s += `<path d="M${f(tip(-1)[0])},${f(tip(-1)[1])} L${O[0]},${O[1]} L${f(tip(1)[0])},${f(tip(1)[1])}" class="dsh"/>` + cplArrow(O, 26, P.w, 'ω', 'k', { lp: [O[0], O[1] - 36] }) + D.txt(O[0] - 4, O[1] + 26, 'O');
      return [s, `R = 0.5 m：轮缘 v = Rω = <b>${(0.5 * P.w).toFixed(2)} m/s</b>；R/2 处 v = <b>${(0.25 * P.w).toFixed(2)} m/s</b>；轴心 v = 0`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'f', 1, 360, 0);
  }
});
kp({
  id: 't22-5', task: 't22', title: '转动刚体内各点的加速度',
  sum: '切向加速度 $a_τ=Rα$，垂直于半径，指向与 α 的转向一致；法向加速度 $a_n=Rω^2$，沿半径指向转轴。全加速度 $a=R#sqrt{α^2+ω^4}$，与半径的夹角 $θ=arctan#frac{|α|}{ω^2}$。',
  how: '同一瞬时各点全加速度的大小与转动半径成正比，与半径的夹角 θ 都相同。',
  w(el) {
    sliderW(el, '0 0 440 320', [
      { k: 'w', label: '角速度 ω', min: 0, max: 2, step: 0.1, val: 1.2, fmt: v => n1(v) + ' rad/s' },
      { k: 'a', label: '角加速度 α', min: -2, max: 2, step: 0.1, val: 1, fmt: v => n1(v) + ' rad/s²' }
    ], P => {
      const O = [200, 170], R = 130, d = 60, k = 50;
      let s = gear(O, R, 0, d) + D.ln(...O, ...pol(...O, R, d), 'ln') + D.txt(O[0] - 4, O[1] + 24, 'O');
      [[R / 2, 'B'], [R, 'A']].forEach(([r, n]) => {
        const p = pol(...O, r, d), at = r / R * P.a * k, an = r / R * P.w * P.w * k, ta = pol(...p, at, d + 90), na = pol(...p, an, d + 180), e = [ta[0] + na[0] - p[0], ta[1] + na[1] - p[1]];
        if (Math.abs(at) > 4) s += D.arrow(...p, ...ta, { c: 'g', dash: 1, h: 9, w: 4 });
        if (an > 4) s += D.arrow(...p, ...na, { c: 'g', dash: 1, h: 9, w: 4 });
        if (Math.hypot(e[0] - p[0], e[1] - p[1]) > 6) s += D.arrow(...p, ...e, { c: 'u', l: 'a_' + n });
        s += dot(p) + D.txt(...pol(...p, 18, d - 90), n);
      });
      if (Math.abs(P.a) > 0.05) s += cplArrow(O, 30, P.a, 'α', 'k', { lp: [O[0] - 40, O[1] - 30] });
      const th = Math.atan2(Math.abs(P.a), P.w * P.w) / RAD;
      return [s, `R = 0.5 m：A 点 $a_τ=Rα$ = ${(0.5 * P.a).toFixed(2)}，$a_n=Rω^2$ = ${(0.5 * P.w * P.w).toFixed(2)}，a = <b>${(0.5 * Math.hypot(P.a, P.w * P.w)).toFixed(2)} m/s²</b>；B 点（R/2）a = <b>${(0.25 * Math.hypot(P.a, P.w * P.w)).toFixed(2)} m/s²</b>；两点 θ = <b>${th.toFixed(1)}°</b>`];
    });
  }
});
kp({
  id: 't22-6', task: 't22', title: '齿轮传动的传动比',
  sum: '两轮啮合点无相对滑动，速度相同：$R_1ω_1=R_2ω_2$。传动比 $i_{12}=#frac{ω_1}{ω_2}=#frac{n_1}{n_2}=#frac{R_2}{R_1}=#frac{z_2}{z_1}$，角速度与齿数成反比。',
  how: '外啮合两轮转向相反，内啮合转向相同。多级传动的总传动比等于各级传动比的连乘积。',
  w(el) {
    const w = sliderW(el, '0 0 460 320', [
      { k: 'z1', label: '主动轮齿数 z₁', min: 12, max: 24, step: 1, val: 16, fmt: v => v },
      { k: 'z2', label: '从动轮齿数 z₂', min: 30, max: 48, step: 1, val: 32, fmt: v => v },
      { k: 'm', label: '啮合方式', min: 0, max: 1, step: 1, val: 0, fmt: v => v ? '内啮合' : '外啮合' },
      { k: 'th', label: '主动轮转角', min: 0, max: 720, step: 1, val: 0, fmt: v => Math.round(v) + '°' }
    ], P => {
      const r1 = P.z1 * 3.2, r2 = P.z2 * 3.2, i = P.z2 / P.z1, th2 = (P.m ? 1 : -1) * P.th / i;
      let s = '', c1, c2;
      if (P.m) { c2 = [230, 160]; c1 = [230, 160 - (r2 - r1)]; s += gear(c2, r2, P.z2, th2 + 90, { ring: 1 }) + gear(c1, r1, P.z1, P.th + 90); }
      else { c1 = [80 + r1, 160]; c2 = [c1[0] + r1 + r2, 160]; s += gear(c1, r1, P.z1, P.th) + gear(c2, r2, P.z2, th2 + 180); }
      s += cplArrow(c1, r1 * 0.45, 1, 'ω_1', 'k', { lp: [c1[0], c1[1] - r1 * 0.45 - 8] }) + cplArrow(c2, P.m ? r2 * 0.75 : r2 * 0.45, P.m ? 1 : -1, 'ω_2', 'r', { lp: P.m ? [c2[0] + r2 * 0.55, c2[1] + r2 * 0.75] : [c2[0], c2[1] - r2 * 0.45 - 8], a1: P.m ? 200 : undefined, a2: P.m ? 320 : undefined });
      return [s, `$i_{12}=#frac{z_2}{z_1}$ = ${P.z2}/${P.z1} = <b>${i.toFixed(2)}</b>；$n_1$ = 300 r/min 时 $n_2$ = <b>${(300 / i).toFixed(1)} r/min</b>，转向${P.m ? '相同' : '相反'}。`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'th', 1, 720, 0);
  }
});
kp({
  id: 't22-7', task: 't22', title: '带传动的传动比',
  sum: '不计带的厚度，带与带轮间无相对滑动时，带上各点的速度与轮缘点的速度大小相同：$r_1ω_1=r_2ω_2$，传动比 $i_{12}=#frac{ω_1}{ω_2}=#frac{r_2}{r_1}$。',
  how: '开口带传动两轮转向相同。绳绕在轮上且不打滑时同理：绳的速度等于轮缘点的速度，绳的加速度等于轮缘点的切向加速度。',
  w(el) {
    const w = sliderW(el, '0 0 460 300', [
      { k: 'r1', label: '主动轮半径 r₁', min: 30, max: 70, step: 1, val: 40, fmt: v => (v / 400).toFixed(3) + ' m' },
      { k: 'r2', label: '从动轮半径 r₂', min: 50, max: 110, step: 1, val: 90, fmt: v => (v / 400).toFixed(3) + ' m' },
      { k: 'th', label: '主动轮转角', min: 0, max: 720, step: 1, val: 0, fmt: v => Math.round(v) + '°' }
    ], P => {
      const c1 = [90, 150], c2 = [330, 150], i = P.r2 / P.r1, T = belt(c1, P.r1, c2, P.r2);
      let s = T.map(([a, b]) => D.ln(...a, ...b, 'rope')).join('');
      const a1 = angOf([T[0][0][0] - c1[0], T[0][0][1] - c1[1]]), a2 = angOf([T[1][0][0] - c1[0], T[1][0][1] - c1[1]]);
      s += `<path d="M${f(T[0][0][0])},${f(T[0][0][1])} A${P.r1},${P.r1} 0 ${a1 < 180 ? 1 : 0} 0 ${f(T[1][0][0])},${f(T[1][0][1])}" class="rope"/><path d="M${f(T[0][1][0])},${f(T[0][1][1])} A${P.r2},${P.r2} 0 0 1 ${f(T[1][1][0])},${f(T[1][1][1])}" class="rope"/>`;
      s += gear(c1, P.r1 - 3, 0, P.th) + gear(c2, P.r2 - 3, 0, P.th / i) + cplArrow(c1, P.r1 * 0.5, 1, 'ω_1', 'k', { lp: [c1[0], c1[1] - P.r1 * 0.5 - 8] }) + cplArrow(c2, P.r2 * 0.5, 1, 'ω_2', 'r', { lp: [c2[0], c2[1] - P.r2 * 0.5 - 8] });
      const mid = [(T[0][0][0] + T[0][1][0]) / 2, (T[0][0][1] + T[0][1][1]) / 2];
      s += D.af(...mid, 50, angOf([T[0][0][0] - T[0][1][0], T[0][0][1] - T[0][1][1]]), { c: 'r', g: 0, l: 'v', lp: [mid[0] - 30, mid[1] - 14] });
      return [s, `$i_{12}=#frac{r_2}{r_1}$ = <b>${i.toFixed(2)}</b>；$n_1$ = 1440 r/min 时 $n_2$ = <b>${(1440 / i).toFixed(0)} r/min</b>，两轮转向相同。`];
    }, '<button class="btn wplay">播放</button>');
    playW(w, 'th', 1, 720, 0);
  }
});

/* ================= 任务实施：卷扬机 ================= */
reg({
  id: 'e22-0', nav: '实施', short: '卷扬机鼓轮和重物', no: '任务实施',
  tag: '任务二 · 任务描述与实施 · 图 2-2-1、图 2-2-18',
  title: '卷扬机鼓轮按 φ = 0.1t³ 转动，求 t = 3 s 时轮缘点 M 及重物的速度和加速度',
  orig: '如图 2-2-1 所示，卷扬机鼓轮半径 R = 160 mm，绕轴 O 转动的规律为 $φ=0.1t^3$（φ 以 rad 计，t 以 s 计）。求 t = 3 s 时轮缘上一点 M 及重物的速度和加速度。设缆绳不可伸长。',
  given: 'R = 160 mm，$φ=0.1t^3$', ask: 't = 3 s 时 M 点和重物 A 的速度、加速度',
  kp: ['t22-1', 't22-2', 't22-3', 't22-4', 't22-5', 't22-7'],
  sum: ['t = 3 s 时 M 点和重物的速度、加速度', '$v_M$ = 0.432 m/s，$a_M$ = 1.20 m/s²（θ = 13.87°）；$v_A$ = 0.432 m/s，$a_A$ = 0.288 m/s²（向上）'],
  variants: [{
    phn: ['读题', '分析运动', '求 ω、α', '求点的速度、加速度'], ph: [0, 1, 2, 3, 3, 3],
    kst: { 1: ['t22-1', 't22-7'], 2: ['t22-3'], 3: ['t22-4', 't22-5'] },
    qz: { 1: ['重物 A 的加速度等于 M 点哪个加速度的大小？', ['切向加速度 $a_τ$', '全加速度 a', '法向加速度 $a_n$'], 0, '缆绳不可伸长，只传递沿绳方向的运动，对应轮缘点的切向分量。'] },
    params: { t: { label: '时间 t', min: 0, max: 3, step: 0.01, val: 3, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 0.6, mode: 'loop' }, tools: [animTool()],
    set: { 2: { t: 3 } },
    readout: P => { const w = 0.3 * P.t * P.t, a = 0.6 * P.t; return `φ = ${(0.1 * P.t ** 3).toFixed(2)} rad，ω = <b>${w.toFixed(2)} rad/s</b>，α = <b>${a.toFixed(2)} rad/s²</b>；$v_M$ = ${(0.16 * w).toFixed(3)} m/s，$a_M$ = ${(0.16 * Math.hypot(a, w * w)).toFixed(3)} m/s²`; },
    svg(P) {
      const O = [200, 170], R = 110, ph = 0.1 * P.t ** 3, deg = -104.7 + ph / RAD, M = pol(...O, R, deg), yA = 170 + 380 - R * ph, T = [O[0] + R, O[1]];
      const w = 0.3 * P.t * P.t, al = 0.6 * P.t;
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="body"/>` + D.ln(...O, ...M, 'dsh') + D.fixed(...O) + D.ln(...T, T[0], yA - 20, 'rope') + `<rect x="${T[0] - 20}" y="${f(yA - 20)}" width="40" height="36" class="body"/>` + D.txt(T[0], yA + 5, 'A');
      s += cplArrow(O, 40, 1, 'ω', 'k', { a1: 190, a2: 280, lp: pol(...O, 56, 235) }) + dot(M) + D.txt(...pol(...M, 18, deg), 'M') + D.txt(O[0] - 20, O[1] - 4, 'O') + D.note(...pol(...O, R / 2, deg - 12), 'R');
      if (w > 0.05) s += D.af(...M, Math.min(90, 0.16 * w * 160), deg + 90, { c: 'r', s: 3, g: 0, l: 'v_M' });
      const at = 0.16 * al * 58, an = 0.16 * w * w * 58, ta = pol(...M, at, deg + 90), na = pol(...M, an, deg + 180);
      s += D.g((at > 6 ? D.arrow(...M, ...ta, { c: 'g', dash: 1, h: 9, w: 4 }) : '') + (an > 6 ? D.arrow(...M, ...na, { c: 'g', dash: 1, h: 9, w: 4 }) : '') + (Math.hypot(at, an) > 6 ? D.arrow(...M, ta[0] + na[0] - M[0], ta[1] + na[1] - M[1], { c: 'u', l: 'a_M' }) : ''), { s: 4 });
      if (w > 0.05) s += D.af(T[0] - 34, yA, Math.min(90, 0.16 * w * 160), 90, { c: 'r', s: 5, g: 0, l: 'v_A', lp: [T[0] - 54, yA - 30] });
      if (al > 0.05) s += D.af(T[0] + 34, yA, Math.max(26, at), 90, { c: 'u', s: 5, g: 0, l: 'a_A', lp: [T[0] + 56, yA - 20] });
      return s;
    },
    steps: [
      ['读图', '鼓轮半径 R = 160 mm，绕 O 转动，$φ=0.1t^3$。缆绳不可伸长，一端绕在鼓轮上，另一端挂重物 A。'],
      ['分析运动', '鼓轮做定轴转动，重物 A 做直线平移。缆绳不可伸长，A 的速度、加速度分别与轮缘点的速度、切向加速度大小相等。'],
      ['鼓轮的 ω、α', '$$ω=#frac{dφ}{dt}=0.3t^2，α=#frac{dω}{dt}=0.6t$$t = 3 s：ω = 2.7 rad/s，α = 1.8 rad/s²。两者同号，鼓轮逆时针加速转动。'],
      ['M 点的速度和分加速度', '$$v_M=Rω=0.16*2.7=0.432 #t{m/s}$$$$a_τ=Rα=0.288 #t{m/s²}，a_n=Rω^2=1.166 #t{m/s²}$$'],
      ['M 点的全加速度', '$$a_M=R#sqrt{α^2+ω^4}=0.16*#sqrt{1.8^2+2.7^4}=1.20 #t{m/s²}$$$$θ=arctan#frac{α}{ω^2}=arctan#frac{1.8}{2.7^2}=13.87°$$θ 为 $a_M$ 与半径 MO 的夹角。'],
      ['重物 A', '$$v_A=v_M=0.432 #t{m/s}，a_A=a_τ=Rα=0.288 #t{m/s²}$$$v_A$、$a_A$ 均铅直向上。']
    ]
  }],
  write: [['解：鼓轮做定轴转动，重物做平移。'], '$ω=#frac{dφ}{dt}=0.3t^2=2.7 #t{rad/s}，α=#frac{dω}{dt}=0.6t=1.8 #t{rad/s²}（t=3 #t{s}）$', '$v_M=Rω=0.16*2.7=0.432 #t{m/s}$', '$a_M=R#sqrt{α^2+ω^4}=0.16*#sqrt{1.8^2+2.7^4}=1.20 #t{m/s²}，θ=arctan#frac{α}{ω^2}=13.87°$', '$v_A=v_M=0.432 #t{m/s}，a_A=Rα=0.16*1.8=0.288 #t{m/s²}$', ['答：$v_M$ = 0.432 m/s，$a_M$ = 1.20 m/s²，与半径夹角 13.87°；重物 $v_A$ = 0.432 m/s，$a_A$ = 0.288 m/s²，均铅直向上。']],
  rd: ['', '先求鼓轮的 ω、α，再求点的运动。', '速度垂直于半径。', '$a_τ$、$a_n$ 合成全加速度。', '重物的加速度只等于切向加速度。', ''],
  ans: '$v_M$ = 0.432 m/s，$a_M$ = 1.20 m/s²（与半径成 13.87°）；$v_A$ = 0.432 m/s，$a_A$ = 0.288 m/s²，均铅直向上。',
  pit: ['重物的加速度等于轮缘点的切向加速度，不是全加速度。', 'R = 160 mm 要换成 0.16 m。']
});

/* ================= 例 2-2-1 平行四边形机构 ================= */
reg({
  id: 'e22-1', nav: '例1', short: '平行四边形机构', no: '例 2-2-1',
  tag: '任务二 · 例 2-2-1 · 图 2-2-4',
  title: '平行四边形机构，求 t = 0.8 s 时杆 AB 上点 M 的速度与加速度',
  orig: '如图 2-2-4a 所示，平行四边形机构在图示平面内运动。$O_1A=O_2B$ = 0.2 m，$O_1O_2=AB$ = 0.6 m，AM = 0.2 m，如 $O_1A$ 按 φ = 15πt 的规律运动，其中 φ 以 rad 计，t 以 s 计。试求 t = 0.8 s 时，点 M 的速度与加速度。',
  given: '$O_1A=O_2B$ = 0.2 m，$O_1O_2=AB$ = 0.6 m，AM = 0.2 m，φ = 15πt', ask: 't = 0.8 s 时 M 的速度和加速度',
  kp: ['t22-1', 't22-4', 't22-5'],
  sum: ['t = 0.8 s 时 M 的速度和加速度', '$v_M$ = 3π = 9.42 m/s（铅直向上），$a_M=45π^2$ = 444 m/s²（水平指向左）'],
  variants: [{
    phn: ['读题', '判断运动形式', '求点 A 的运动', '定方向'], ph: [0, 1, 2, 3],
    kst: { 1: ['t22-1'], 2: ['t22-4', 't22-5'] },
    qz: { 1: ['杆 AB 做什么运动？', ['平移', '定轴转动'], 0, '$O_1ABO_2$ 为平行四边形，AB 始终平行于 $O_1O_2$。'] },
    params: { phi: { label: '曲柄转角 φ', min: 0, max: 360, step: 1, val: 50, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'phi', speed: 90, mode: 'loop' }, tools: [animTool()],
    set: { 3: { phi: 0 } },
    readout: P => `任意位置：$v_M=v_A$ = <b>9.42 m/s</b>，$a_M=a_A$ = <b>444 m/s²</b>，方向随 φ 改变`,
    svg(P) {
      const O1 = [100, 250], O2 = [340, 250], A = pol(...O1, 80, P.phi), B = pol(...O2, 80, P.phi), M = [A[0] + 80, A[1]];
      let s = D.ln(40, 250, 440, 250, 'dd') + `<circle cx="${O1[0]}" cy="${O1[1]}" r="80" class="dsh"/>` + `<circle cx="${O1[0] + 80}" cy="${O1[1]}" r="80" class="trace"${at({ s: 1 })}/>`;
      s += D.rod([O1, A]) + D.rod([O2, B]) + D.rod([A, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + dot(M, 4.5);
      if (P.phi > 4 && P.phi < 356) s += D.arc(...O1, 30, 0, P.phi, 'φ', { lo: 12 });
      s += D.txt(O1[0] - 28, O1[1] + 6, 'O_1') + D.txt(O2[0] + 28, O2[1] + 6, 'O_2') + D.txt(...pol(...A, 18, P.phi + 30), 'A') + D.txt(...pol(...B, 18, P.phi + 30), 'B') + D.txt(M[0] + 2, M[1] - 14, 'M');
      s += D.af(...M, 70, P.phi + 90, { c: 'r', s: 2, g: 0, l: 'v_M' }) + D.af(...M, 56, P.phi + 180, { c: 'u', s: 2, g: 0, l: 'a_M', lp: pol(...pol(...M, 56, P.phi + 180), 16, P.phi - 90) });
      return s;
    },
    steps: [
      ['读图', '$O_1A=O_2B$ = 0.2 m，$O_1O_2=AB$ = 0.6 m，AM = 0.2 m。曲柄 $O_1A$ 按 φ = 15πt 转动，φ 从水平位置量起。'],
      ['判断 AB 的运动', '$O_1ABO_2$ 为平行四边形，运动中 AB 始终平行于 $O_1O_2$，杆 AB 做平移（曲线平移）。同一瞬时 M 与 A 的速度、加速度相同。'],
      ['A 点的运动', 'A 做半径 0.2 m 的圆周运动：$$s=O_1A·φ=3πt，v_A=#frac{ds}{dt}=3π=9.42 #t{m/s}$$$$a_τ=0，a_n=#frac{v_A^2}{O_1A}=#frac{9π^2}{0.2}=45π^2=444 #t{m/s²}$$'],
      ['t = 0.8 s 时的方向', 'φ = 15π × 0.8 = 12π，曲柄转过 6 圈，回到水平位置：$$v_M=v_A=9.42 #t{m/s}，a_M=a_A=444 #t{m/s²}$$$v_M$ 铅直向上，$a_M$ 水平向左（平行于 $AO_1$）。']
    ]
  }],
  write: [['解：$O_1ABO_2$ 为平行四边形，杆 AB 做平移，$v_M=v_A$，$a_M=a_A$。'], '$s=O_1A·φ=3πt，v_A=#frac{ds}{dt}=3π=9.42 #t{m/s}$', '$a_A^τ=0，a_A^n=#frac{v_A^2}{O_1A}=45π^2=444 #t{m/s²}$', ['t = 0.8 s 时 φ = 12π，曲柄位于起始水平位置。'], ['答：$v_M$ = 9.42 m/s，铅直向上；$a_M$ = 444 m/s²，水平向左。']],
  rd: ['平移刚体上各点运动相同，求 A 即可。', 'A 点匀速圆周运动。', '只有法向加速度，指向 $O_1$。', '12π 是 2π 的整数倍。', ''],
  ans: '$v_M$ = 3π = 9.42 m/s（铅直向上）；$a_M=45π^2$ = 444 m/s²（水平向左）。',
  pit: ['M 做的是圆周运动（圆心在 $O_1$ 右方 0.2 m），不是直线运动。', '求方向要先确定 t = 0.8 s 时曲柄的位置。']
});

/* ================= 例 2-2-2 正切机构 ================= */
reg({
  id: 'e22-2', nav: '例2', short: '正切机构杆 OC', no: '例 2-2-2',
  tag: '任务二 · 例 2-2-2 · 图 2-2-13',
  title: '正切机构，求杆 OC 的转动方程和 φ = 45° 时的角速度、角加速度',
  orig: '图 2-2-13 所示的正切机构中，杆 AB 以匀速 v 竖直向上运动，通过滑块 A 带动杆 OC 绕轴 O 转动。已知 O 到 AB 的距离为 l，运动开始时 OC 处于水平位置，$φ_0=0$，试求杆 OC 的转动方程和当 φ = 45° 时的角速度、角加速度。',
  given: 'AB 匀速 v 向上，O 到 AB 的距离 l，$φ_0=0$', ask: 'OC 的转动方程；φ = 45° 时 ω、α',
  kp: ['t22-1', 't22-2', 't22-3'],
  sum: ['杆 OC 的转动方程和 φ = 45° 时的 ω、α', '$φ=arctan#frac{vt}{l}$；$ω=#frac{v}{2l}$，$α=-#frac{v^2}{2l^2}$'],
  variants: [{
    phn: ['读题', '分析运动', '列转动方程', '求 ω、α'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t22-1'], 2: ['t22-2'], 3: ['t22-3'] },
    qz: { 4: ['α 为负值，说明杆 OC 怎样转动？', ['减速转动', '加速转动'], 0, 'ω > 0，α < 0，两者异号。'] },
    params: { tt: { label: '时间（以 vt/l 表示）', min: 0, max: 1.6, step: 0.01, val: 0.6, fmt: v => `vt/l = ${v.toFixed(2)}，φ = ${(Math.atan(v) / RAD).toFixed(1)}°` } },
    anim: { k: 'tt', speed: 0.35, mode: 'bounce' }, tools: [animTool()],
    set: { 4: { tt: 1 } },
    readout: P => { const u = P.tt, d = 1 + u * u; return `ω = <b>${(1 / d).toFixed(3)} v/l</b>，α = <b>${(-2 * u / d / d).toFixed(3)} v²/l²</b>`; },
    svg(P) {
      const O = [90, 330], l = 200, deg = Math.atan(P.tt) / RAD, A = [O[0] + l, O[1] - l * P.tt], C = pol(...O, 400, deg);
      let s = D.arrow(50, O[1], 420, O[1], { c: 'ax', h: 9, w: 4, l: 'x', lp: [424, O[1] + 18] }) + D.arrow(O[0], O[1] + 20, O[0], 20, { c: 'ax', h: 9, w: 4, l: 'y', lp: [O[0] - 14, 26] });
      s += D.hatch(276, 300, 276, 360, 1) + D.hatch(304, 300, 304, 360, -1) + D.rod([A, [A[0], 410]]) + D.rod([O, C]) + sleeve(...A, deg) + D.fixed(...O) + D.pin(...A, { r: 4 });
      s += D.af(330, 400, 46, 90, { c: 'k', g: 0, l: 'v', lp: [344, 366] }) + D.txt(O[0] - 18, O[1] - 8, 'O') + D.txt(A[0] + 26, A[1] + 4, 'A') + D.txt(A[0] - 16, 410, 'B') + D.txt(...pol(...C, 16, deg + 60), 'C') + D.txt(312, O[1] - 8, 'D');
      if (deg > 4) s += D.arc(...O, 54, 0, deg, 'φ', { lo: 14 });
      s += D.g(D.dim(O[0], 350, A[0], 350, 'l', { off: 12 }) + (P.tt > 0.15 ? D.note(A[0] - 12, (O[1] + A[1]) / 2 + 5, 'vt', { c: 'r', a: 'end' }) : ''), { s: 2 });
      s += cplArrow(O, 90, 1, 'ω', 'r', { s: 3, a1: Math.max(4, deg - 30), a2: deg - 4 < 6 ? 30 : deg - 4, lp: pol(...O, 110, deg / 2 - 18) });
      return s;
    },
    steps: [
      ['读图', '杆 AB 以匀速 v 铅直向上运动，滑块 A 带动杆 OC 绕 O 转动。O 到 AB 的距离为 l，t = 0 时 OC 水平。'],
      ['分析运动', '杆 AB 做平移（直线平移），杆 OC 做定轴转动。'],
      ['转动方程', 'AD = vt，由几何关系：$$tanφ=#frac{AD}{OD}=#frac{vt}{l}，φ=arctan#frac{vt}{l}$$'],
      ['ω 和 α', '$$ω=#frac{dφ}{dt}=#frac{lv}{l^2+v^2t^2}，α=#frac{dω}{dt}=-#frac{2lv^3t}{(l^2+v^2t^2)^2}$$'],
      ['φ = 45°', 'tanφ = 1，$t=#frac{l}{v}$，代入：$$ω=#frac{v}{2l}，α=-#frac{v^2}{2l^2}$$α 与 ω 异号，OC 做减速转动。']
    ]
  }],
  write: [['解：杆 AB 做平移，杆 OC 做定轴转动。由 $tanφ=#frac{vt}{l}$ 得转动方程'], '$φ=arctan#frac{vt}{l}$', '$ω=#frac{dφ}{dt}=#frac{lv}{l^2+v^2t^2}，α=#frac{dω}{dt}=-#frac{2lv^3t}{(l^2+v^2t^2)^2}$', '$φ=45° 时 t=#frac{l}{v}：ω=#frac{v}{2l}，α=-#frac{v^2}{2l^2}$'],
  rd: ['AD = vt，OD = l。', '', '$(arctanu)′=#frac{u′}{1+u^2}$。', '负号表示 α 与 ω 转向相反。'],
  ans: '$φ=arctan#frac{vt}{l}$；φ = 45° 时 $ω=#frac{v}{2l}$，$α=-#frac{v^2}{2l^2}$（减速转动）。',
  pit: ['AB 匀速上升，OC 并非匀速转动。']
});

/* ================= 例 2-2-3 减速箱 ================= */
reg({
  id: 'e22-3', nav: '例3', short: '减速箱传动比', no: '例 2-2-3',
  tag: '任务二 · 例 2-2-3 · 图 2-2-17',
  title: '两级齿轮减速箱，求总传动比和轴 III 的转速',
  orig: '一减速箱如图 2-2-17 所示，轴 I 为主动轴，与电动机相连，转速 $n_1$ = 3000 r/min，减速箱由四个齿轮组成，其齿数分别为 $z_1$ = 10，$z_2$ = 60，$z_3$ = 12，$z_4$ = 70。试求减速箱的总传动比 $i_{13}$ 及轴 III 的转速 $n_3$。',
  given: '$n_1$ = 3000 r/min，$z_1$ = 10，$z_2$ = 60，$z_3$ = 12，$z_4$ = 70', ask: '$i_{13}$、$n_3$',
  kp: ['t22-6', 't22-2'],
  sum: ['总传动比和轴 III 转速', '$i_{13}$ = 35，$n_3$ = 85.7 r/min'],
  variants: [{
    phn: ['读题', '分级求传动比', '求转速'], ph: [0, 1, 1, 1, 2],
    kst: { 1: ['t22-6'], 4: ['t22-2'] },
    qz: { 2: ['齿轮 2 与齿轮 3 的转速有什么关系？', ['相等，同轴', '与齿数成反比'], 0, '齿轮 2、3 固定在同一根轴 II 上。'] },
    params: { th: { label: '轴 I 转角', min: 0, max: 7200, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 720, mode: 'loop' }, tools: [animTool()],
    readout: P => `轴 I 转 ${(P.th / 360).toFixed(1)} 圈，轴 II 转 ${(P.th / 360 / 6).toFixed(2)} 圈（反向），轴 III 转 ${(P.th / 360 / 35).toFixed(3)} 圈（与轴 I 同向）`,
    svg(P) {
      const X = [80, 220, 384], top = 40, bot = 200;
      let s = `<path d="M50,${top + 6} L540,${top + 6} M50,${bot - 6} L540,${bot - 6}" class="dsh"/>`;
      s += X.map(x => D.ln(x, top - 14, x, bot + 14, 'frm') + `<rect x="${x - 10}" y="${top}" width="20" height="12" class="body"/><rect x="${x - 10}" y="${bot - 12}" width="20" height="12" class="body"/>`).join('');
      const G = (x1, x2, y, n, xc, hk) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="20" class="body"${at({ hk })}/>` + D.txt(xc, y + 15, '×', 'nt') + D.note(x2 - 10, y + 15, n);
      s += G(60, 100, 72, '1', X[0], '1') + G(100, 340, 72, '2', X[1], '1') + G(196, 244, 132, '3', X[1], '2') + G(244, 524, 132, '4', X[2], '2');
      s += ['I', 'II', 'III'].map((t, i) => D.note(X[i], bot + 34, t)).join('');
      const ang = [P.th, -P.th / 6, P.th / 35];
      s += X.map((x, i) => gear([x, 290], 26, 0, 90 + ang[i]) + D.note(x, 336, ['n₁', 'n₂', 'n₃'][i])).join('');
      return s;
    },
    steps: [
      ['读图', '轴 I 为主动轴，$n_1$ = 3000 r/min。齿轮 1、2 啮合，齿轮 3、4 啮合，齿轮 2、3 固定在轴 II 上。下方三个圆表示三根轴的转动。'],
      ['第一级', '各齿轮做定轴转动。轴 I 到轴 II：$$i_{12}=#frac{n_1}{n_2}=#frac{z_2}{z_1}=#frac{60}{10}=6$$'],
      ['第二级', '齿轮 3 与齿轮 2 同轴，转速为 $n_2$。轴 II 到轴 III：$$i_{23}=#frac{n_2}{n_3}=#frac{z_4}{z_3}=#frac{70}{12}=5.83$$'],
      ['总传动比', '$$i_{13}=#frac{n_1}{n_3}=#frac{n_1}{n_2}·#frac{n_2}{n_3}=i_{12}i_{23}=#frac{z_2z_4}{z_1z_3}=#frac{60*70}{10*12}=35$$'],
      ['轴 III 的转速', '$$n_3=#frac{n_1}{i_{13}}=#frac{3000}{35}=85.7 #t{r/min}$$两级外啮合，轴 III 与轴 I 转向相同。']
    ]
  }],
  write: ['$i_{12}=#frac{n_1}{n_2}=#frac{z_2}{z_1}，i_{23}=#frac{n_2}{n_3}=#frac{z_4}{z_3}$', '$i_{13}=i_{12}·i_{23}=#frac{z_2z_4}{z_1z_3}=#frac{60*70}{10*12}=35$', '$n_3=#frac{n_1}{i_{13}}=#frac{3000}{35}=85.7 #t{r/min}$'],
  rd: ['齿轮 2、3 同轴，转速相同。', '总传动比等于各级传动比的连乘积，也等于从动轮齿数积与主动轮齿数积之比。', ''],
  ans: '$i_{13}$ = 35，$n_3$ = 85.7 r/min。',
  pit: ['$#frac{70}{12}$ 不要先四舍五入成 5.8 再相乘。']
});

/* ================= 思考与练习 ================= */
const TH = (o) => reg(Object.assign({ think: 1, given: '', ask: '回答' }, o));
TH({
  id: 'h22-1', nav: '1', short: '平移点是否走直线', tag: 'P114 · 第 1 题 · 思考题',
  title: '刚体平移时，刚体上的点是否一定做直线运动？', orig: '刚体平移时，刚体上的点是否一定做直线运动？试举例说明。', kp: ['t22-1'],
  sum: ['平移时点是否做直线运动', '不一定，曲线平移时各点轨迹为曲线'],
  variants: [{ kst: { 0: ['t22-1'] }, qz: { 0: ['平移刚体上的点一定做直线运动吗？', ['不一定', '一定'], 0, '平移只要求刚体上任一直线始终与原位置平行。'] },
    steps: [['解答', '不一定。平移只要求刚体上任一直线始终平行于初始位置，各点轨迹可以是曲线。例如摆式输送机的送料槽、荡木、平行四边形机构中的连杆，各点轨迹都是半径相同的圆弧，为曲线平移。']] }],
  write: [['答：不一定。曲线平移时各点做曲线运动，如平行四边形机构的连杆、荡木，其上各点的轨迹是半径相同的圆弧。']],
  ans: '不一定。曲线平移（如荡木、平行四边形机构的连杆）各点做圆弧运动。', pit: []
});
TH({
  id: 'h22-2', nav: '2', short: '某瞬时两点速度相同', tag: 'P114 · 第 2 题 · 图 2-2-19',
  title: '四杆机构中某瞬时 A、B 两点速度相同，板 AB 是否做平移？', orig: '如图 2-2-19 所示的四杆机构中，某瞬时 A、B 两点的速度大小相等，方向也相同。试问板 AB 的运动是否为平移？', kp: ['t22-1'],
  sum: ['某瞬时 $v_A=v_B$，AB 是否平移', '不是'],
  variants: [{ kst: { 0: ['t22-1'] }, qz: { 0: ['仅某一瞬时 $v_A=v_B$，能否判定板 AB 平移？', ['不能', '能'], 0, '平移要求整个运动过程中任一直线都与原位置平行。'] },
    svg() {
      const O1 = [90, 260], O2 = [330, 200], A = [140, 140], B = [355, 140];
      let s = D.hatch(50, 272, 250, 272, 1) + D.hatch(250, 212, 400, 212, 1) + D.ln(250, 212, 250, 272, 'gl');
      s += `<rect x="110" y="110" width="275" height="24" class="body"/>` + D.rod([O1, A]) + D.rod([O2, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 });
      const d = angOf([A[0] - O1[0], A[1] - O1[1]]) - 90;
      s += D.af(...A, 70, d, { c: 'r', g: 0, l: 'v_A' }) + D.af(...B, 70, d, { c: 'r', g: 0, l: 'v_B' });
      s += D.txt(O1[0] - 22, O1[1] - 2, 'O_1') + D.txt(O2[0] + 22, O2[1] - 2, 'O_2') + D.txt(A[0] - 14, A[1] - 12, 'A') + D.txt(B[0] + 4, B[1] - 12, 'B');
      return s;
    },
    steps: [['解答', '不是。$O_1A$ 与 $O_2B$ 长度不等、也不平行，$O_1ABO_2$ 不是平行四边形。下一瞬时 A、B 的速度就不再相同，板上直线 AB 不能始终保持与原位置平行。只在这一瞬时各点速度相同，不能判定为平移。']] }],
  write: [['答：不是平移。平移要求运动过程中刚体上任一直线始终与原位置平行；本机构 $O_1A$、$O_2B$ 不平行且不等长，只在该瞬时 $v_A=v_B$，此后两点速度不同。']],
  ans: '不是。仅该瞬时 $v_A=v_B$，运动过程中 AB 不能始终与原位置平行。', pit: ['判断平移看整个运动过程，不看某一瞬时。']
});
TH({
  id: 'h22-3', nav: '3', short: '转轴是否过刚体', tag: 'P114 · 第 3 题 · 思考题',
  title: '刚体做定轴转动时，转动轴是否一定通过刚体本身？', orig: '刚体做定轴转动时，转动轴是否一定通过刚体本身？', kp: ['t22-2'],
  sum: ['转轴是否一定通过刚体', '不一定，可在刚体的延伸部分'],
  variants: [{ kst: { 0: ['t22-2'] }, qz: { 0: ['转动轴一定通过刚体本身吗？', ['不一定', '一定'], 0, '定义中“刚体内或其延伸部分”有一直线不动。'] },
    steps: [['解答', '不一定。定轴转动的定义是刚体内或其延伸部分有一条直线始终不动。例如圆环绕过其中心且垂直于环面的轴转动，转轴不经过环上的材料。']] }],
  write: [['答：不一定。转轴可以在刚体的延伸部分，如圆环绕其中心轴转动。']],
  ans: '不一定，转轴可以位于刚体的延伸部分（如圆环绕中心轴转动）。', pit: []
});
TH({
  id: 'h22-4', nav: '4', short: '半径或转速加倍', tag: 'P114 · 第 4 题 · 思考题',
  title: '飞轮匀速转动，半径加倍或转速加倍时，轮缘点的速度、加速度如何变化？', orig: '飞轮匀速转动。若半径增大一倍，轮缘上点的速度、加速度是否都增大一倍？若转速增大一倍，其边缘上点的速度和加速度是否也增大一倍？', kp: ['t22-4', 't22-5'],
  sum: ['半径或转速加倍', '半径加倍：v、a 都加倍；转速加倍：v 加倍，a 变为 4 倍'],
  variants: [{ kst: { 0: ['t22-5'] }, qz: { 0: ['转速增大一倍，轮缘点的加速度变为原来的几倍？', ['4 倍', '2 倍', '不变'], 0, '匀速转动 $a=a_n=Rω^2$，与 ω 的平方成正比。'] },
    steps: [['解答', '匀速转动 α = 0，轮缘点 $v=Rω$，$a=a_n=Rω^2$。<br>半径增大一倍：v、a 都增大一倍。<br>转速增大一倍：ω 增大一倍，v 增大一倍，a 增大为原来的 4 倍。']] }],
  write: [['答：由 $v=Rω$，$a=Rω^2$：半径增大一倍，v、a 都增大一倍；转速增大一倍，v 增大一倍，a 增大为原来的 4 倍。']],
  ans: '半径加倍：v、a 均加倍；转速加倍：v 加倍，a 为原来的 4 倍。', pit: ['$a_n$ 与 ω 的平方成正比。']
});

/* ---------- 第 5 题 ---------- */
reg({
  id: 'h22-5', nav: '5', short: '两刚体上 A、B 的运动',
  tag: 'P114 · 第 5 题 · 图 2-2-20', title: '已知曲柄的 ω、α，分析两刚体上 A、B 点的速度和加速度',
  orig: '如图 2-2-20 所示，若已知曲柄 OA 的角速度为 ω，角加速度为 α，尺寸如图所示。试分析刚体上两点 A、B 的速度、加速度的大小并标注方向。',
  given: 'ω、α（逆时针）；图 a：OA = 2a，B 到 OA 的距离为 b，垂足到 O 的距离为 a；图 b：OA = $O_1C$ = r，AC = $OO_1$', ask: 'A、B 两点的速度和加速度',
  kp: ['t22-1', 't22-4', 't22-5'],
  sum: ['A、B 的速度和加速度', 'a）$v_A=2aω$，$a_A^τ=2aα$，$a_A^n=2aω^2$；$v_B=ω#sqrt{a^2+b^2}$，$a_B^τ=α#sqrt{a^2+b^2}$，$a_B^n=ω^2#sqrt{a^2+b^2}$。b）$v_A=v_B=rω$，$a^τ=rα$，$a^n=rω^2$'],
  variants: [{
    label: 'a', phn: ['读题', '判断运动形式', '求转动半径', '算速度、加速度'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t22-2'], 3: ['t22-4', 't22-5'] },
    qz: { 2: ['B 点的转动半径是多少？', ['$#sqrt{a^2+b^2}$', 'b', 'a + b'], 0, '转动半径是 B 到转轴 O 的距离。'] },
    params: { g: { label: '刚体转角', min: 35, max: 75, step: 0.5, val: 55, fmt: v => v.toFixed(1) + '°' } },
    anim: { k: 'g', speed: 10, mode: 'bounce' }, tools: [animTool()],
    readout: () => '$v_A:v_B=2a:#sqrt{a^2+b^2}$，各量都与转动半径成正比',
    svg(P) {
      const O = [100, 380], a = 130, b = 80, d = P.g, J = pol(...O, a, d), A = pol(...O, 2 * a, d), B = pol(...J, b, d + 90), dB = angOf([B[0] - O[0], B[1] - O[1]]), rB = Math.hypot(a, b);
      let s = D.hatch(50, 408, 160, 408, 1) + D.rod([O, A]) + D.rod([J, B]) + D.fixed(...O) + D.pin(...O);
      s += cplArrow(O, 46, 1, 'ω', 'k', { a1: d + 10, a2: d + 60, lp: pol(...O, 30, d + 36) }) + cplArrow(O, 66, 1, 'α', 'k', { a1: d + 10, a2: d + 60, lp: pol(...O, 80, d + 36) });
      s += D.txt(O[0] + 20, O[1] + 4, 'O') + D.txt(...pol(...A, 18, d), 'A') + D.txt(...pol(...B, 18, d + 90), 'B') + D.note(...pol(...pol(...O, a / 2, d), 16, d + 90), 'a') + D.note(...pol(...pol(...J, a / 2, d), 16, d + 90), 'a') + D.note(...pol(...pol(...J, b / 2, d + 90), 16, d), 'b');
      s += D.g(D.ln(...O, ...B, 'dsh h'), { s: 2 });
      const pt = (p, dd, k, st) => D.g(D.af(...p, 64 * k, dd + 90, { c: 'r', g: 0, l: 'v' }) + D.af(...p, 34 * k, dd + 90, { c: 'g', g: 0, dash: 1, h: 9, w: 4, l: 'a_{τ}', lp: pol(...pol(...p, 17 * k, dd + 90), 18, dd + 180) }) + D.af(...p, 50 * k, dd + 180, { c: 'u', g: 0, l: 'a_n', lp: pol(...pol(...p, 50 * k, dd + 180), 18, dd - 90) }), { s: st });
      s += pt(A, d, 1, 3) + pt(B, dB, rB / (2 * a), 4);
      return s;
    },
    steps: [
      ['读图', 'T 形刚体与曲柄 OA 固连，绕 O 转动，ω、α 均为逆时针。OA = 2a；B 在支杆端部，到 OA 的距离为 b，垂足到 O 的距离为 a。'],
      ['判断运动形式', '刚体绕 O 做定轴转动，A、B 都在垂直于转轴的平面内做圆周运动，圆心为 O。'],
      ['转动半径', '$$R_A=OA=2a，R_B=OB=#sqrt{a^2+b^2}$$'],
      ['A 点', '$$v_A=2aω，a_A^τ=2aα，a_A^n=2aω^2$$$v_A$、$a_A^τ$ 垂直于 OA，指向逆时针一侧；$a_A^n$ 沿 AO 指向 O。'],
      ['B 点', '$$v_B=ω#sqrt{a^2+b^2}，a_B^τ=α#sqrt{a^2+b^2}，a_B^n=ω^2#sqrt{a^2+b^2}$$$v_B$、$a_B^τ$ 垂直于 OB；$a_B^n$ 沿 BO 指向 O。']
    ],
    write: [['a）刚体绕 O 定轴转动，$R_A=2a$，$R_B=#sqrt{a^2+b^2}$。'], '$v_A=2aω，a_A^τ=2aα，a_A^n=2aω^2$', '$v_B=ω#sqrt{a^2+b^2}，a_B^τ=α#sqrt{a^2+b^2}，a_B^n=ω^2#sqrt{a^2+b^2}$', ['方向：v、$a^τ$ 垂直于转动半径，指向逆时针一侧；$a^n$ 指向 O。']],
    rd: ['转动半径是点到转轴的距离。', '', '', ''],
    ans: '$v_A=2aω$，$a_A^τ=2aα$，$a_A^n=2aω^2$；$v_B=ω#sqrt{a^2+b^2}$，$a_B^τ=α#sqrt{a^2+b^2}$，$a_B^n=ω^2#sqrt{a^2+b^2}$。'
  }, {
    label: 'b', phn: ['读题', '判断运动形式', '算速度、加速度'], ph: [0, 1, 2],
    kst: { 1: ['t22-1'], 2: ['t22-5'] },
    qz: { 1: ['B 点做什么运动？', ['与 A 相同的圆周运动（板平移）', '绕 O 的圆周运动，半径 OB'], 0, 'OACO₁ 为平行四边形，板做曲线平移，各点运动与 A 相同。'] },
    params: { g: { label: '曲柄转角', min: 35, max: 90, step: 0.5, val: 55, fmt: v => v.toFixed(1) + '°' } },
    anim: { k: 'g', speed: 12, mode: 'bounce' }, tools: [animTool()],
    readout: () => '板平移：$v_A=v_B=rω$，$a^τ=rα$，$a^n=rω^2$',
    svg(P) {
      const O = [100, 330], O1 = [320, 330], r = 170, d = P.g, A = pol(...O, r, d), C = pol(...O1, r, d), B = [A[0] + 150, A[1] - 18];
      let s = D.hatch(50, 352, 380, 352, 1) + `<rect x="${f(A[0] - 30)}" y="${f(A[1] - 36)}" width="${f(C[0] - A[0] + 60)}" height="30" class="body"/>` + D.rod([O, A]) + D.rod([O1, C]) + D.fixed(...O) + D.fixed(...O1) + D.pin(...A, { r: 4 }) + D.pin(...C, { r: 4 }) + dot(B, 4);
      s += cplArrow(O, 46, 1, 'ω', 'k', { a1: d + 10, a2: d + 60, lp: pol(...O, 30, d + 36) }) + cplArrow(O, 66, 1, 'α', 'k', { a1: d + 10, a2: d + 60, lp: pol(...O, 80, d + 36) });
      s += D.txt(O[0] + 18, O[1] + 6, 'O') + D.txt(O1[0] + 22, O1[1] + 6, 'O_1') + D.txt(A[0] - 18, A[1] + 6, 'A') + D.txt(C[0] + 16, C[1] + 6, 'C') + D.txt(B[0] + 4, B[1] - 26, 'B') + D.dim(A[0], A[1] - 54, B[0], A[1] - 54, 'a', { off: -10 });
      s += D.g(D.af(...A, 60, d + 90, { c: 'r', g: 0, l: 'v_A' }) + D.af(...B, 60, d + 90, { c: 'r', g: 0, l: 'v_B' }) + D.af(...A, 50, d + 180, { c: 'u', g: 0, l: 'a_n', lp: pol(...pol(...A, 50, d + 180), 18, d + 90) }) + D.af(...B, 50, d + 180, { c: 'u', g: 0, l: 'a_n', lp: pol(...pol(...B, 50, d + 180), 18, d + 90) }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '曲柄 OA、$O_1C$ 长均为 r，AC = $OO_1$，板 AC 铰接在两曲柄上，B 为板上一点，与 A 的水平距离为 a。'],
      ['判断运动形式', '$OACO_1$ 为平行四边形，板做曲线平移，B 与 A 的速度、加速度相同。B 的轨迹是半径为 r 的圆，圆心不在 O。'],
      ['A、B 两点', '$$v_A=v_B=rω，a^τ=rα，a^n=rω^2$$v、$a^τ$ 垂直于 OA，指向逆时针一侧；$a^n$ 平行于 AO，由 A 指向 O 的方向。']
    ],
    write: [['b）$OACO_1$ 为平行四边形，板平移，B 与 A 运动相同。'], '$v_A=v_B=rω，a_A^τ=a_B^τ=rα，a_A^n=a_B^n=rω^2$', ['方向均与 A 点相同：v、$a^τ$ 垂直于 OA，$a^n$ 平行于 AO 指向 O 一侧。']],
    rd: ['平移刚体上各点运动相同，与 a 无关。', '', ''],
    ans: '$v_A=v_B=rω$，$a_A^τ=a_B^τ=rα$，$a_A^n=a_B^n=rω^2$，方向相同。'
  }],
  pit: ['图 b 中 B 的速度不是 ω·OB，板平移，不绕 O 转。']
});

TH({
  id: 'h22-6', nav: '6', short: '圆轨迹判断平移或转动', tag: 'P114 · 第 6 题 · 思考题',
  title: '两个刚体上各点的轨迹都是圆，怎样判断哪个平移、哪个定轴转动？', orig: '有两个刚体运动时，其上各点的运动轨迹都是圆，怎么判断哪个刚体做平移？哪个刚体做定轴转动？', kp: ['t22-1', 't22-2'],
  sum: ['圆轨迹的平移与转动', '平移：各圆半径相同、圆心不同；转动：各圆同心（圆心在转轴上）、半径不同'],
  variants: [{ kst: { 0: ['t22-1'] }, qz: { 0: ['各点轨迹是半径相同、圆心不同的圆，刚体做什么运动？', ['平移', '定轴转动'], 0, ''] },
    steps: [['解答', '平移刚体上各点轨迹形状相同：各圆半径相等，圆心各不相同，刚体上任一直线方向不变。<br>定轴转动刚体上各点的圆轨迹圆心都在转轴上，是一组同心圆，半径为各点的转动半径，各不相同；刚体上的直线方向随转角改变。']] }],
  write: [['答：各点轨迹圆半径相同、圆心不同（刚体上直线方向不变）的是平移；各点轨迹为同心圆、半径不同的是定轴转动。']],
  ans: '圆半径相同、圆心不同为平移；同心圆、半径不同为定轴转动。', pit: []
});
TH({
  id: 'h22-7', nav: '7', short: '与 M 运动相同的点', tag: 'P114 · 第 7 题 · 思考题',
  title: '已知转动刚体上一点 M 的 v、aτ、an，刚体上是否还有与 M 运动相同的点？', orig: '已知绕定轴转动刚体上一点 M 的速度、切向加速度和法向加速度，刚体上是否还有与 M 点相同运动的点？', kp: ['t22-4', 't22-5'],
  sum: ['与 M 运动相同的点', '有：过 M 且平行于转轴的直线上各点'],
  variants: [{ kst: { 0: ['t22-4'] }, qz: { 0: ['同一转动平面内与 M 转动半径相同的点，速度与 M 完全相同吗？', ['大小相同，方向不同', '完全相同'], 0, '速度方向垂直于各自的转动半径。'] },
    steps: [['解答', '有。过 M 作平行于转轴的直线，直线上各点的转动半径相同，转动平面平行，速度、切向加速度和法向加速度的大小和方向都与 M 相同。同一转动平面内与转轴距离相同的其他点，各量大小相同，方向不同。']] }],
  write: [['答：有。过 M 点且平行于转轴的直线上各点，与 M 的运动完全相同。']],
  ans: '有，过 M 点且平行于转轴的直线上各点运动与 M 相同。', pit: []
});

/* ---------- 第 8 题 搅拌机 ---------- */
reg({
  id: 'h22-8', nav: '8', short: '搅拌机 M 点',
  tag: 'P115 · 第 8 题 · 图 2-2-21', title: '搅拌机构，曲柄以不变转速 n 转动，求 M 点的速度和加速度',
  orig: '搅拌机如图 2-2-21 所示，已知 $O_1A=O_2B=R$，杆 $O_1A$ 以不变转速 n 转动。试分析 BAM 构件上 M 点的速度和加速度。',
  given: '$O_1A=O_2B=R$，$AB=O_1O_2$，转速 n（r/min）不变', ask: 'M 点的速度和加速度',
  kp: ['t22-1', 't22-2', 't22-4', 't22-5'],
  sum: ['搅拌机 M 点', '$v_M=#frac{πRn}{30}$，$a_M=#frac{π^2Rn^2}{900}$'],
  variants: [{
    phn: ['读题', '判断运动形式', '求 A 点的运动'], ph: [0, 1, 2, 2],
    kst: { 1: ['t22-1'], 2: ['t22-2', 't22-5'] },
    qz: { 1: ['构件 BAM 做什么运动？', ['平移', '定轴转动'], 0, '$O_1ABO_2$ 为平行四边形，AB 始终平行于 $O_1O_2$。'] },
    params: { phi: { label: '曲柄转角', min: 0, max: 360, step: 1, val: 300, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'phi', speed: 60, mode: 'loop' }, tools: [animTool()],
    readout: () => `$v_M=v_A=#frac{πRn}{30}$，$a_M=a_A=#frac{π^2Rn^2}{900}$，大小不变，方向随转角改变`,
    svg(P) {
      const O1 = [80, 70], O2 = [80, 190], r = 60, A = pol(...O1, r, P.phi), B = pol(...O2, r, P.phi), off = [A[0] - O1[0] - r, A[1] - O1[1]];
      const sh = p => [p[0] + off[0], p[1] + off[1]], M = sh([240, 410]);
      let s = `<path d="M110,330 L110,390 A130,90 0 0 0 370,390 L370,330" class="ln"/>` + D.hatch(100, 330, 120, 330, 1) + D.hatch(360, 330, 380, 330, 1) + `<path d="M110,390 A130,90 0 0 0 370,390" class="dsh" transform="translate(0 10)"/>`;
      s += D.rod([A, sh([180, 70]), sh([180, 20]), sh([300, 20]), sh([300, 410]), M]) + D.rod([B, sh([180, 190])]) + D.rod([sh([180, 70]), sh([180, 190])]);
      s += `<circle cx="${240 - r}" cy="410" r="${r}" class="trace"${at({ s: 2 })}/>`;
      s += D.wall(40, 40, 100, 1) + D.wall(40, 160, 220, 1) + D.rod([O1, A]) + D.rod([O2, B]) + D.pin(...O1) + D.pin(...O2) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + dot(M);
      s += D.txt(O1[0] - 24, O1[1] + 5, 'O_1') + D.txt(O2[0] - 24, O2[1] + 5, 'O_2') + D.txt(A[0] + 14, A[1] - 8, 'A') + D.txt(B[0] + 14, B[1] - 8, 'B') + D.txt(M[0] - 16, M[1] + 4, 'M');
      s += D.af(...A, 50, P.phi + 90, { c: 'r', s: 2, g: 0, l: 'v_A', lp: pol(...pol(...A, 50, P.phi + 90), 16, P.phi) }) + D.af(...M, 50, P.phi + 90, { c: 'r', s: 2, g: 0, l: 'v_M' }) + D.af(...M, 44, P.phi + 180, { c: 'u', s: 2, g: 0, l: 'a_M', lp: pol(...pol(...M, 44, P.phi + 180), 16, P.phi + 90) });
      return s;
    },
    steps: [
      ['读图', '$O_1A=O_2B=R$，$AB=O_1O_2$，曲柄 $O_1A$ 以不变转速 n 转动，带动构件 BAM，M 为搅拌头。'],
      ['判断 BAM 的运动', '$O_1ABO_2$ 为平行四边形，构件 BAM 上的直线 AB 始终平行于 $O_1O_2$，BAM 做平移。M 与 A 的速度、加速度相同，M 的轨迹是半径为 R 的圆。'],
      ['A 点的速度和加速度', '曲柄匀速转动，$ω=#frac{πn}{30}$，α = 0：$$v_M=v_A=Rω=#frac{πRn}{30}$$$$a_M=a_A^n=Rω^2=#frac{π^2Rn^2}{900}，a^τ=0$$$v_M$ 垂直于 $O_1A$，$a_M$ 平行于 $AO_1$，指向与 $O_1$ 相对应的一侧。'],
      ['小结', 'M 做匀速圆周运动，圆心在 M 的轨迹中心（与 $O_1$ 的相对位置同 M 与 A 的相对位置），速度、加速度大小不变，方向随曲柄转动。']
    ]
  }],
  write: [['解：$O_1ABO_2$ 为平行四边形，构件 BAM 平移，$v_M=v_A$，$a_M=a_A$。'], '$ω=#frac{πn}{30}，α=0$', '$v_M=Rω=#frac{πRn}{30}$', '$a_M=Rω^2=#frac{π^2Rn^2}{900}$', ['方向：$v_M$ 垂直于 $O_1A$，$a_M$ 平行于 $AO_1$。']],
  rd: ['平移构件上各点运动相同。', '转速不变，角加速度为零。', '', '只有法向加速度。', ''],
  ans: '$v_M=#frac{πRn}{30}$（垂直于 $O_1A$），$a_M=#frac{π^2Rn^2}{900}$（平行于 $AO_1$）。',
  pit: ['M 离 $O_1$ 很远，但 M 的速度不是 ω·$O_1M$，构件平移。']
});

/* ---------- 第 9 题 齿轮 ---------- */
reg({
  id: 'h22-9', nav: '9', short: '平移齿轮带动齿轮 2',
  tag: 'P115 · 第 9 题 · 图 2-2-22', title: '齿轮 1 随平移杆运动，求 t = π/(2ω) 时轮 2 的角速度和角加速度',
  orig: '图示 2-2-22 机构中齿轮 1 紧固在杆 AC 上，$AB=O_1O_2$，齿轮 1 和半径为 $r_2$ 的齿轮 2 啮合，齿轮 2 可绕 $O_2$ 轴转动且和曲柄 $O_2B$ 没有联系。设 $O_1A=O_2B=l$，φ = bsinωt，试确定 $t=#frac{π}{2ω}$ 时轮 2 的角速度和角加速度。',
  given: '$O_1A=O_2B=l$，$AB=O_1O_2$，齿轮 2 半径 $r_2$，φ = bsinωt', ask: '$t=#frac{π}{2ω}$ 时 $ω_2$、$α_2$',
  kp: ['t22-1', 't22-3', 't22-6'],
  sum: ['$t=#frac{π}{2ω}$ 时轮 2', '$ω_2=0$，$α_2=-#frac{lbω^2}{r_2}$'],
  variants: [{
    phn: ['读题', '判断运动形式', '啮合条件', '代入时刻'], ph: [0, 1, 2, 2, 3],
    kst: { 1: ['t22-1'], 2: ['t22-6'], 3: ['t22-3'] },
    qz: { 1: ['齿轮 1 做什么运动？', ['平移，各点速度都等于 $v_B$', '绕 B 转动'], 0, '齿轮 1 固定在杆 AC 上，$O_1ABO_2$ 为平行四边形，杆 AC 平移。'] },
    params: { tau: { label: 'ωt', min: 0, max: 360, step: 1, val: 40, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'tau', speed: 60, mode: 'loop' }, tools: [animTool()],
    set: { 4: { tau: 90 } },
    readout: P => { const c = Math.cos(P.tau * RAD), sn = Math.sin(P.tau * RAD); return `φ = b·sin ωt = ${sn.toFixed(3)} b；$ω_2$ = <b>${c.toFixed(3)} lbω/r₂</b>，$α_2$ = <b>${(-sn).toFixed(3)} lbω²/r₂</b>`; },
    svg(P) {
      const bdeg = 35, ph = bdeg * Math.sin(P.tau * RAD) + 55, l = 150, r2 = 95, r1 = l - r2, O1 = [100, 300], O2 = [330, 300], A = pol(...O1, l, ph), B = pol(...O2, l, ph), th2 = (l / r2) * (ph - 55);
      let s = D.ln(60, 300, 460, 300, 'dd') + gear(O2, r2, 24, th2 + 30) + `<circle cx="${f(B[0])}" cy="${f(B[1])}" r="${r1}" class="body"/>`;
      for (let k = 0; k < 10; k++) { const a = k * 36; s += D.ln(...pol(...B, r1 - 5, a), ...pol(...B, r1 + 4, a), 'ln'); }
      const Cc = [B[0] - r1, B[1]];
      s += D.rod([O1, A]) + D.rod([O2, B]) + D.rod([A, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + D.pin(...Cc, { r: 3 });
      if (ph > 4) s += D.arc(...O1, 40, 0, ph, 'φ', { lo: 12 });
      s += D.txt(O1[0] - 20, O1[1] + 20, 'O_1') + D.txt(O2[0] + 30, O2[1] + 20, 'O_2') + D.txt(A[0] - 14, A[1] - 10, 'A') + D.txt(B[0] + 16, B[1] - 10, 'B') + D.txt(Cc[0] + 2, Cc[1] + 24, 'C') + D.note(B[0] + r1 + 10, B[1] + 4, '1', { a: 'start' }) + D.note(O2[0] + r2 * 0.6, O2[1] + r2 * 0.75, '2');
      const P0 = pol(...O2, r2, ph), vB = Math.cos(P.tau * RAD);
      s += D.g((Math.abs(vB) > 0.05 ? D.af(...B, Math.abs(vB) * 70, ph + (vB > 0 ? 90 : -90), { c: 'r', g: 0, l: 'v_B' }) + D.af(...P0, Math.abs(vB) * 70, ph + (vB > 0 ? 90 : -90), { c: 'r', g: 0, dash: 1, h: 9, w: 4 }) : '') + dot(P0, 4), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '$O_1A=O_2B=l$，$AB=O_1O_2$。齿轮 1 固定在杆 AC 上，中心在 B；齿轮 2 半径为 $r_2$，绕 $O_2$ 转动，与曲柄 $O_2B$ 无联系。曲柄摆动规律 φ = bsinωt。'],
      ['判断运动形式', '$O_1ABO_2$ 为平行四边形，杆 AC 连同齿轮 1 做平移，齿轮 1 上各点速度都等于 $v_B$：$$v_B=l#frac{dφ}{dt}=lbωcosωt$$方向垂直于 $O_2B$。'],
      ['啮合条件', '啮合点 P 在 $O_2B$ 上，两轮在 P 点速度相同：$$r_2ω_2=v_B ⇒ ω_2=#frac{lbω}{r_2}cosωt$$'],
      ['角加速度', '$$α_2=#frac{dω_2}{dt}=-#frac{lbω^2}{r_2}sinωt$$'],
      ['t = π/(2ω)', 'ωt = π/2：$$ω_2=0，α_2=-#frac{lbω^2}{r_2}$$曲柄摆到最大角 φ = b，瞬时静止，轮 2 的角速度为零而角加速度不为零。']
    ]
  }],
  write: [['解：杆 AC 和齿轮 1 平移，齿轮 1 上各点速度均为 $v_B$。'], '$v_B=l#frac{dφ}{dt}=lbωcosωt$', '$r_2ω_2=v_B，ω_2=#frac{lbω}{r_2}cosωt，α_2=#frac{dω_2}{dt}=-#frac{lbω^2}{r_2}sinωt$', '$t=#frac{π}{2ω}：ω_2=0，α_2=-#frac{lbω^2}{r_2}$'],
  rd: ['平移刚体上各点速度相同。', '曲柄 $O_2B$ 绕 $O_2$ 转动，B 点速度 = l × 曲柄角速度。', '啮合点无相对滑动。', '负号表示 $α_2$ 与规定的正转向相反。'],
  ans: '$ω_2=0$，$α_2=-#frac{lbω^2}{r_2}$。',
  pit: ['齿轮 2 与曲柄 $O_2B$ 无联系，$ω_2$ 不等于曲柄的角速度。']
});

/* ---------- 第 10 题 荡木 ---------- */
reg({
  id: 'h22-10', nav: '10', short: '荡木中点 M',
  tag: 'P115 · 第 10 题 · 图 2-2-23', title: '荡木用两条等长钢索平行吊起，求 t = 0 和 t = 2 s 时中点 M 的速度和加速度',
  orig: '如图 2-2-23 所示荡木用两条等长的钢索平行吊起。钢索的长度为 l，单位为 m。当荡木摆动时钢索的摆动规律为 $φ=φ_0sin#frac{π}{4}t$，其中 t 为时间，单位为 s；转角 $φ_0$ 的单位为 rad。试求当 t = 0 和 t = 2 s 时，荡木的中点 M 的速度和加速度。',
  given: '钢索长 l（m），$φ=φ_0sin#frac{π}{4}t$', ask: 't = 0、t = 2 s 时 M 的速度和加速度',
  kp: ['t22-1', 't22-3', 't22-4', 't22-5'],
  sum: ['荡木中点 M', 't = 0：$v_M=#frac{π}{4}φ_0l$，$a=#frac{π^2}{16}φ_0^2l$；t = 2 s：$v_M=0$，$a=-#frac{π^2}{16}φ_0l$'],
  variants: [{
    phn: ['读题', '判断运动形式', '求导', '代入时刻'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t22-1'], 2: ['t22-3', 't22-5'] },
    qz: { 4: ['t = 2 s 时 v = 0，加速度沿什么方向？', ['切线方向', '法线方向'], 0, 'v = 0 时 $a_n=lω^2=0$，只剩切向加速度。'] },
    params: { t: { label: '时间 t', min: 0, max: 8, step: 0.01, val: 0.7, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 1.2, mode: 'loop' }, tools: [animTool()],
    set: { 3: { t: 0 }, 4: { t: 2 } },
    readout: P => { const c = Math.cos(Math.PI * P.t / 4), sn = Math.sin(Math.PI * P.t / 4); return `φ = ${sn.toFixed(3)}φ₀；v = <b>${(c).toFixed(3)} × πφ₀l/4</b>，$a_τ$ = <b>${(-sn).toFixed(3)} × π²φ₀l/16</b>，$a_n$ = ${(c * c).toFixed(3)} × π²φ₀²l/16`; },
    svg(P) {
      const p0 = 30, ph = p0 * Math.sin(Math.PI * P.t / 4), l = 180, O1 = [100, 50], O2 = [360, 50], A = [O1[0] + l * Math.sin(ph * RAD), O1[1] + l * Math.cos(ph * RAD)], B = [O2[0] + l * Math.sin(ph * RAD), O2[1] + l * Math.cos(ph * RAD)], M = [(A[0] + B[0]) / 2, A[1] + 16];
      let s = D.hatch(70, 40, 130, 40, -1) + D.hatch(330, 40, 390, 40, -1) + D.ln(O1[0], O1[1], O1[0], O1[1] + l + 40, 'dsh') + `<path d="M${f(O1[0] - l * Math.sin(p0 * RAD))},${f(O1[1] + l * Math.cos(p0 * RAD))} A${l},${l} 0 0 0 ${f(O1[0] + l * Math.sin(p0 * RAD))},${f(O1[1] + l * Math.cos(p0 * RAD))}" class="dsh"/>`;
      s += `<rect x="${f(A[0] - 20)}" y="${f(A[1])}" width="${f(B[0] - A[0] + 40)}" height="30" class="body"/>` + D.ln(...O1, ...A, 'rope') + D.ln(...O2, ...B, 'rope') + D.pin(...O1) + D.pin(...O2) + D.pin(...A, { r: 3.5 }) + D.pin(...B, { r: 3.5 }) + dot(M, 4.5);
      if (Math.abs(ph) > 3) s += D.arc(...O1, 50, 270, 270 + ph, 'φ', { lo: 12 });
      s += D.txt(O1[0] - 20, O1[1] - 4, 'O_1') + D.txt(O2[0] + 22, O2[1] - 4, 'O_2') + D.txt(A[0] - 14, A[1] - 6, 'A') + D.txt(B[0] + 14, B[1] - 6, 'B') + D.txt(M[0], M[1] - 8, 'M') + D.note(O1[0] - 8, O1[1] + l + 56, '(+) →', { a: 'start' });
      const c = Math.cos(Math.PI * P.t / 4), sn = Math.sin(Math.PI * P.t / 4), vt = 80 * c, at = -60 * sn, an = 40 * c * c, td = ph;
      if (Math.abs(vt) > 4) s += D.af(...M, Math.abs(vt), td + (vt > 0 ? 0 : 180), { c: 'r', s: 2, g: 0, l: 'v_M', lp: pol(...pol(...M, Math.abs(vt) + 14, td + (vt > 0 ? 0 : 180)), 8, td + 90) });
      const ta = pol(...M, at, td), na = pol(...M, an, td + 90), e = [ta[0] + na[0] - M[0], ta[1] + na[1] - M[1]];
      if (Math.hypot(e[0] - M[0], e[1] - M[1]) > 5) s += D.arrow(...M, ...e, { c: 'u', s: 2, l: 'a_M', lp: [e[0], e[1] + (e[1] > M[1] ? 22 : -10)] });
      return s;
    },
    steps: [
      ['读图', '两条钢索等长、平行，荡木在两端 A、B 吊起，M 为荡木中点。钢索摆角 $φ=φ_0sin#frac{π}{4}t$，向右为正。'],
      ['判断运动形式', '$O_1ABO_2$ 为平行四边形，荡木做曲线平移，M 与 A 的速度、加速度相同。A 做半径为 l 的圆周运动。'],
      ['速度和加速度表达式', '$$ω=#frac{dφ}{dt}=#frac{π}{4}φ_0cos#frac{π}{4}t，α=#frac{dω}{dt}=-#frac{π^2}{16}φ_0sin#frac{π}{4}t$$$$v_M=lω，a_τ=lα，a_n=lω^2$$'],
      ['t = 0', 'ω = $#frac{π}{4}φ_0$，α = 0：$$v_M=#frac{π}{4}φ_0l，a_τ=0，a=a_n=#frac{π^2}{16}φ_0^2l$$荡木在最低位置，$v_M$ 水平向右，a 铅直向上。'],
      ['t = 2 s', 'ω = 0，α = $-#frac{π^2}{16}φ_0$：$$v_M=0，a_n=0，a=a_τ=-#frac{π^2}{16}φ_0l$$荡木摆到最右位置瞬时静止，a 沿切线指向平衡位置一侧。']
    ]
  }],
  write: [['解：荡木做平移，$v_M=v_A$，$a_M=a_A$。'], '$ω=#frac{dφ}{dt}=#frac{π}{4}φ_0cos#frac{π}{4}t，α=-#frac{π^2}{16}φ_0sin#frac{π}{4}t$', '$t=0：v_M=lω=#frac{π}{4}φ_0l，a_τ=0，a_n=lω^2=#frac{π^2}{16}φ_0^2l$', '$t=2 #t{s}：v_M=0，a_n=0，a_τ=lα=-#frac{π^2}{16}φ_0l$'],
  rd: ['平移刚体上各点运动相同。', '', '单位：m/s、m/s²。', '负号表示 $a_τ$ 指向 φ 减小的方向。'],
  ans: 't = 0：$v_M=#frac{π}{4}φ_0l$（m/s），$a_M=#frac{π^2}{16}φ_0^2l$（m/s²，铅直向上）；t = 2 s：$v_M=0$，$a_M=-#frac{π^2}{16}φ_0l$（m/s²，沿切线）。',
  pit: ['t = 2 s 时 $sin#frac{π}{2}=1$，α 中有 π²，不是 π。', 'M 的速度等于 A 的速度，不要用 M 到 $O_1$ 的距离计算。']
});

/* ---------- 第 11 题 圆盘 ---------- */
reg({
  id: 'h22-11', nav: '11', short: '由 tanθ 求角加速度',
  tag: 'P115 · 第 11 题 · 图 2-2-24', title: '已知轮缘速度和全加速度与半径夹角的正切，求圆盘的角加速度',
  orig: '圆盘绕其中心 O 转动，某瞬时 $v_A$ = 0.8 m/s，方向如图 2-2-24 所示，在同一瞬时，任一点 B 的全加速度与半径 OB 的夹角的正切为 0.6（tanθ = 0.6）。若圆盘半径 R = 10 cm，求该瞬时圆盘的角加速度。',
  given: '$v_A$ = 0.8 m/s，tanθ = 0.6，R = 10 cm', ask: '该瞬时的角加速度 α',
  kp: ['t22-4', 't22-5'],
  sum: ['圆盘的角加速度', 'α = 38.4 rad/s²'],
  variants: [{
    phn: ['读题', '求 ω', '求 α'], ph: [0, 1, 2],
    kst: { 1: ['t22-4'], 2: ['t22-5'] },
    qz: { 2: ['tanθ 等于什么？', ['$#frac{α}{ω^2}$', '$#frac{ω^2}{α}$', '$#frac{α}{ω}$'], 0, '$tanθ=#frac{a_τ}{a_n}=#frac{Rα}{Rω^2}$，与点的位置无关。'] },
    svg() {
      const O = [220, 200], R = 140, A = pol(...O, R, 25), dB = 120, B = pol(...O, R, dB), th = Math.atan(0.6) / RAD, L = 90;
      let s = `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="body"/>` + D.fixed(...O) + D.ln(...O, ...A, 'dsh') + D.ln(...O, ...B, 'dsh');
      s += D.af(...A, 80, 25 - 90, { c: 'k', g: 0, l: 'v_A' }) + dot(A) + dot(B) + D.txt(A[0] + 16, A[1] - 6, 'A') + D.txt(B[0] - 4, B[1] - 14, 'B') + D.txt(O[0] + 18, O[1] + 4, 'O');
      const ad = dB + 180 - th, e = pol(...B, L, ad), an = pol(...B, L * Math.cos(th * RAD), dB + 180), at = pol(...B, L * Math.sin(th * RAD), dB + 90);
      s += D.g(D.arrow(...B, ...an, { c: 'g', dash: 1, h: 9, w: 4, l: 'a_n' }) + D.arrow(...B, ...at, { c: 'g', dash: 1, h: 9, w: 4, l: 'a_{τ}', lp: pol(...pol(...at, 14, dB + 90), 4, dB) }) + D.ln(...an, ...e, 'dsh') + D.ln(...at, ...e, 'dsh') + D.arrow(...B, ...e, { c: 'u', l: 'a_B' }) + D.arc(...B, 34, ad, dB + 180, 'θ', { lo: 12 }), { s: 2 });
      return s;
    },
    steps: [
      ['读图', '圆盘绕中心 O 转动，R = 10 cm，轮缘 A 点 $v_A$ = 0.8 m/s；同一瞬时任一点 B 的全加速度与半径 OB 夹角 θ 的正切为 0.6。'],
      ['角速度', '$$ω=#frac{v_A}{R}=#frac{0.8}{0.1}=8 #t{rad/s}$$'],
      ['角加速度', '$$tanθ=#frac{a_τ}{a_n}=#frac{Rα}{Rω^2}=#frac{α}{ω^2}$$$$α=ω^2tanθ=64*0.6=38.4 #t{rad/s²}$$']
    ]
  }],
  write: ['$ω=#frac{v_A}{R}=#frac{0.8}{0.1}=8 #t{rad/s}$', '$tanθ=#frac{a_τ}{a_n}=#frac{α}{ω^2}$', '$α=ω^2tanθ=8^2*0.6=38.4 #t{rad/s²}$'],
  rd: ['R = 10 cm = 0.1 m。', 'θ 与点的位置无关。', ''],
  ans: 'α = 38.4 rad/s²。', pit: ['tanθ 是 $a_τ$ 与 $a_n$ 之比，不是 $a_n$ 与 $a_τ$ 之比。']
});

/* ---------- 第 12 题 三角形板 ---------- */
reg({
  id: 'h22-12', nav: '12', short: '三角板上 C、D 两点',
  tag: 'P115 · 第 12 题 · 图 2-2-25', title: '平行曲柄带动三角形板，求 C、D 两点的速度和加速度',
  orig: '杆 $O_1A$ 与 $O_2B$ 长度相等且相互平行，在其上铰接一三角形板 ABC，尺寸如图 2-2-25 所示。在图示瞬时，曲柄的角速度为 ω = 5 rad/s，角加速度为 α = 2 rad/s²，试求三角板上点 C 和点 D 在该瞬时的速度和加速度。',
  given: '$O_1A=O_2B$ = 100 mm，AB = 200 mm；ω = 5 rad/s（顺时针），α = 2 rad/s²（逆时针）', ask: 'C、D 两点的速度和加速度',
  kp: ['t22-1', 't22-4', 't22-5'],
  sum: ['C、D 两点', '$v_C=v_D$ = 0.5 m/s，$a^n$ = 2.5 m/s²，$a^τ$ = 0.2 m/s²'],
  variants: [{
    phn: ['读题', '判断运动形式', '求 A 点', '确定方向'], ph: [0, 1, 2, 3],
    kst: { 1: ['t22-1'], 2: ['t22-4', 't22-5'] },
    qz: { 1: ['C 点的速度等于 ω × $O_1C$ 吗？', ['不等，三角板平移，C 与 A 运动相同', '相等'], 0, '$O_1ABO_2$ 为平行四边形，三角板平移，不绕 $O_1$ 转动。'] },
    params: { phi: { label: '曲柄偏离铅直线的角度', min: -30, max: 30, step: 0.5, val: 0, fmt: v => v.toFixed(1) + '°' } },
    anim: { k: 'phi', speed: 12, mode: 'bounce' }, tools: [animTool()],
    set: { 2: { phi: 0 } },
    readout: () => '图示瞬时：v = 0.5 m/s，$a^n$ = 2.5 m/s²，$a^τ$ = 0.2 m/s²，三角板上各点相同',
    svg(P) {
      const k = 1.6, O1 = [80, 360], O2 = [80 + 200 * k, 360], L = 100 * k, A = pol(...O1, L, 90 - P.phi), B = pol(...O2, L, 90 - P.phi), C = [A[0] + 80 * k, A[1] - 50 * k], Dd = [B[0] - 50 * k, B[1]];
      let s = D.ln(O1[0], O1[1], O2[0], O2[1], 'dsh') + `<path d="M${f(A[0])},${f(A[1])} L${f(C[0])},${f(C[1])} L${f(B[0])},${f(B[1])} Z" class="body"/>` + D.rod([O1, A]) + D.rod([O2, B]) + D.fixed(...O1) + D.fixed(...O2) + D.pin(...A, { r: 4 }) + D.pin(...B, { r: 4 }) + dot(C, 4) + dot(Dd, 4);
      s += cplArrow(O1, 36, -1, 'ω', 'k', { a1: 120, a2: 60, lp: [O1[0] + 36, O1[1] - 42] }) + cplArrow(O1, 54, 1, 'α', 'k', { a1: 120, a2: 170, lp: [O1[0] - 60, O1[1] - 40] });
      s += D.txt(O1[0] - 22, O1[1] - 4, 'O_1') + D.txt(O2[0] + 24, O2[1] - 4, 'O_2') + D.txt(A[0] - 16, A[1] - 6, 'A') + D.txt(B[0] + 16, B[1] - 6, 'B') + D.txt(C[0], C[1] - 14, 'C') + D.txt(Dd[0], Dd[1] + 24, 'D');
      s += D.dim(A[0], A[1] + 30, B[0], A[1] + 30, '200', { off: -10 }) + D.dim(O2[0] + 40, O2[1], O2[0] + 40, B[1], '100', { off: 12 });
      const dv = -P.phi, g = { s: 3 };
      [C, Dd].forEach((p, i) => { const n = 'CD'[i]; s += D.g(D.af(...p, 60, dv, { c: 'r', g: 0, l: 'v_' + n, lp: pol(...pol(...p, 74, dv), 10, dv + 90) }) + D.af(...p, 70, 270 + dv, { c: 'u', g: 0, l: 'a_n', lp: pol(...pol(...p, 70, 270 + dv), 20, dv) }) + D.af(...p, 30, 180 + dv, { c: 'u', g: 0, h: 9, w: 4, l: 'a_{τ}', lp: pol(...pol(...p, 44, 180 + dv), 14, dv + 90) }), g); });
      return s;
    },
    steps: [
      ['读图', '$O_1A=O_2B$ = 100 mm，两杆平行，图示瞬时铅直；AB = 200 mm，C、D 为三角板上的点。ω = 5 rad/s 顺时针，α = 2 rad/s² 逆时针。'],
      ['判断运动形式', '$O_1ABO_2$ 为平行四边形，三角板 ABC 平移，C、D 与 A 的速度、加速度相同。'],
      ['A 点', 'A 做半径 0.1 m 的圆周运动：$$v_A=O_1A·ω=0.1*5=0.5 #t{m/s}$$$$a_A^n=O_1A·ω^2=0.1*25=2.5 #t{m/s²}，a_A^τ=O_1A·α=0.1*2=0.2 #t{m/s²}$$'],
      ['C、D 的方向', '$$v_C=v_D=0.5 #t{m/s}，a_C^n=a_D^n=2.5 #t{m/s²}，a_C^τ=a_D^τ=0.2 #t{m/s²}$$v 水平向右；$a^n$ 铅直向下（平行于 $AO_1$）；ω、α 转向相反，$a^τ$ 水平向左。']
    ]
  }],
  write: [['解：$O_1ABO_2$ 为平行四边形，三角板平移，C、D 与 A 运动相同。'], '$v_C=v_D=O_1A·ω=0.1*5=0.5 #t{m/s}$', '$a_C^n=a_D^n=O_1A·ω^2=0.1*5^2=2.5 #t{m/s²}$', '$a_C^τ=a_D^τ=O_1A·α=0.1*2=0.2 #t{m/s²}$', ['方向：v 水平向右，$a^n$ 铅直向下，$a^τ$ 水平向左。']],
  rd: ['平移刚体上各点运动相同，三角板的尺寸不影响结果。', '', '', 'α 与 ω 转向相反，减速转动。', ''],
  ans: '$v_C=v_D$ = 0.5 m/s（水平向右）；$a_C^n=a_D^n$ = 2.5 m/s²（铅直向下）；$a_C^τ=a_D^τ$ = 0.2 m/s²（水平向左）。',
  pit: ['不要用 $O_1C$、$O_1D$ 作转动半径，三角板不绕 $O_1$ 转。']
});

/* ---------- 第 13 题 杆靠在物块上 ---------- */
reg({
  id: 'h22-13', nav: '13', short: '杆端靠在移动物块上',
  tag: 'P115 · 第 13 题 · 图 2-2-26', title: '物块匀速右移，杆 OA 端靠在物块侧面，求杆的 ω、α 及 A 点速度',
  orig: '杆 OA 的长度为 l，可绕轴 O 转动，杆的 A 端靠在物块 B 的侧面上，如图 2-2-26 所示。若物块 B 以匀速 $v_0$ 向右运动，且 $x=v_0t$，试求杆 OA 的角速度和角加速度，以及杆端点 A 的速度。',
  given: 'OA = l，物块匀速 $v_0$ 向右，$x=v_0t$', ask: '$ω_{OA}$、$α_{OA}$、$v_A$',
  kp: ['t22-2', 't22-3', 't22-4'],
  sum: ['杆 OA 的 ω、α 和 $v_A$', '$ω=#frac{v_0}{#sqrt{l^2-v_0^2t^2}}$，$α=#frac{v_0^3t}{#sqrt{(l^2-v_0^2t^2)^3}}$，$v_A=#frac{lv_0}{#sqrt{l^2-v_0^2t^2}}$'],
  variants: [{
    phn: ['读题', '列转动方程', '求 ω、α', '求 A 点速度'], ph: [0, 1, 2, 2, 3],
    kst: { 1: ['t22-2'], 3: ['t22-3'], 4: ['t22-4'] },
    qz: { 1: ['杆与水平线的夹角 φ 满足什么关系？', ['cosφ = x/l', 'sinφ = x/l', 'tanφ = x/l'], 0, 'A 到 O 的水平距离为 x，斜边为 l。'] },
    params: { u: { label: 'v₀t / l', min: 0.15, max: 0.95, step: 0.005, val: 0.5, fmt: v => v.toFixed(3) } },
    anim: { k: 'u', speed: 0.15, mode: 'bounce' }, tools: [animTool()],
    readout: P => { const q = Math.sqrt(1 - P.u * P.u); return `φ = ${(Math.acos(P.u) / RAD).toFixed(1)}°：ω = <b>${(1 / q).toFixed(3)} v₀/l</b>，α = <b>${(P.u / q ** 3).toFixed(3)} v₀²/l²</b>，$v_A$ = <b>${(1 / q).toFixed(3)} v₀</b>`; },
    svg(P) {
      const O = [80, 300], l = 220, x = P.u * l, A = [O[0] + x, O[1] - Math.sqrt(l * l - x * x)], ph = Math.acos(P.u) / RAD;
      let s = D.hatch(O[0] + x - 10, 300, 470, 300, 1) + `<rect x="${f(A[0])}" y="40" width="120" height="260" class="body"/>` + D.txt(A[0] + 60, 175, 'B') + D.af(A[0] + 130, 120, 50, 0, { c: 'k', g: 0, l: 'v_0', lp: [A[0] + 196, 126] });
      s += D.rod([O, A]) + D.fixed(...O) + D.pin(...A, { r: 4 }) + D.txt(O[0] - 18, O[1] - 6, 'O') + D.txt(A[0] - 14, A[1] - 8, 'A') + D.ln(O[0], O[1], O[0] + x + 10, O[1], 'dsh');
      s += D.dim(O[0], 330, A[0], 330, 'x', { off: 12 });
      s += D.g(D.arc(...O, 44, 0, ph, 'φ', { lo: 12 }), { s: 1 });
      s += cplArrow(O, 70, -1, 'ω', 'r', { s: 2, a1: ph - 4, a2: Math.max(8, ph - 40), lp: pol(...O, 88, ph - 30) });
      s += D.af(...A, Math.min(120, 40 / Math.sqrt(1 - P.u * P.u)), ph - 90, { c: 'r', s: 4, g: 0, l: 'v_A' });
      return s;
    },
    steps: [
      ['读图', '杆 OA 长 l，绕 O 转动，A 端靠在物块 B 的左侧面上。物块以匀速 $v_0$ 向右运动，O 到侧面的水平距离 $x=v_0t$。'],
      ['转动方程', '设杆与水平线的夹角为 φ：$$cosφ=#frac{x}{l}=#frac{v_0t}{l}，φ=arccos#frac{v_0t}{l}$$'],
      ['角速度', '$$ω=#frac{dφ}{dt}=-#frac{v_0}{#sqrt{l^2-v_0^2t^2}}$$负号表示 φ 减小，杆顺时针转动，大小为 $#frac{v_0}{#sqrt{l^2-v_0^2t^2}}$。'],
      ['角加速度', '$$α=#frac{dω}{dt}=-#frac{v_0^3t}{#sqrt{(l^2-v_0^2t^2)^3}}$$α 与 ω 同号，杆顺时针加速转动。'],
      ['A 点的速度', 'A 绕 O 做圆周运动，半径为 l：$$v_A=l|ω|=#frac{lv_0}{#sqrt{l^2-v_0^2t^2}}$$方向垂直于 OA。']
    ]
  }],
  write: [['解：设 OA 与水平线夹角为 φ，$cosφ=#frac{v_0t}{l}$。'], '$ω=#frac{dφ}{dt}=-#frac{v_0}{#sqrt{l^2-v_0^2t^2}}$（顺时针）', '$α=#frac{dω}{dt}=-#frac{v_0^3t}{#sqrt{(l^2-v_0^2t^2)^3}}$（顺时针）', '$v_A=lω=#frac{lv_0}{#sqrt{l^2-v_0^2t^2}}$，垂直于 OA'],
  rd: ['A 与 O 的水平距离等于 x。', '$(arccosu)′=-#frac{u′}{#sqrt{1-u^2}}$。', 'ω、α 同号，加速转动。', ''],
  ans: '$ω_{OA}=#frac{v_0}{#sqrt{l^2-v_0^2t^2}}$，$α_{OA}=#frac{v_0^3t}{#sqrt{(l^2-v_0^2t^2)^3}}$（均顺时针），$v_A=#frac{lv_0}{#sqrt{l^2-v_0^2t^2}}$。',
  pit: ['物块匀速，杆不是匀速转动；A 的速度也不等于 $v_0$。']
});

/* ---------- 第 14 题 内啮合 ---------- */
reg({
  id: 'h22-14', nav: '14', short: '内啮合齿轮',
  tag: 'P115 · 第 14 题 · 图 2-2-27', title: '一对内啮合圆柱齿轮，求齿轮 II 的 ω₂、α₂ 及边缘点 M 的加速度',
  orig: '如图 2-2-27 所示为一对内啮合的圆柱齿轮，已知齿轮 I 的角速度为 $ω_1$，角加速度为 $α_1$，试求：（1）齿轮 II 的角速度 $ω_2$ 和角加速度 $α_2$；（2）齿轮 II 边缘上一点 M 的加速度 $a_2$。已知齿轮 I 和齿轮 II 的节圆半径分别为 $R_1$、$R_2$。',
  given: '$ω_1$、$α_1$，节圆半径 $R_1$、$R_2$（内啮合）', ask: '$ω_2$、$α_2$；M 点的加速度',
  kp: ['t22-6', 't22-5'],
  sum: ['内啮合齿轮', '$ω_2=#frac{R_1}{R_2}ω_1$，$α_2=#frac{R_1}{R_2}α_1$；$a_2^τ=R_1α_1$，$a_2^n=#frac{R_1^2}{R_2}ω_1^2$'],
  variants: [{
    phn: ['读题', '啮合条件', '求 M 的加速度'], ph: [0, 1, 1, 2],
    kst: { 1: ['t22-6'], 3: ['t22-5'] },
    qz: { 1: ['内啮合两轮的转向关系是？', ['相同', '相反'], 0, '内啮合时两轮在啮合点的速度同向，转向相同。'] },
    params: { th: { label: '齿轮 I 转角', min: 0, max: 720, step: 1, val: 0, fmt: v => Math.round(v) + '°' } },
    anim: { k: 'th', speed: 60, mode: 'loop' }, tools: [animTool()],
    readout: P => `取 $R_1$ = 2$R_2$：轮 I 转 ${(P.th / 360).toFixed(2)} 圈，轮 II 转 ${(2 * P.th / 360).toFixed(2)} 圈，转向相同`,
    svg(P) {
      const O1 = [220, 230], R1 = 150, R2 = 75, O2 = [220, 230 - (R1 - R2)], Ac = [220, 230 - R1], M = [O2[0], O2[1] + R2];
      let s = gear(O1, R1, 40, P.th + 90, { ring: 1 }) + gear(O2, R2, 20, 2 * P.th + 90) + dot(M, 4);
      s += cplArrow(O1, R1 * 0.75, 1, 'ω_1', 'k', { a1: 160, a2: 215, lp: [O1[0] - 132, O1[1] + 84] }) + cplArrow(O1, R1 * 0.75, -1, 'α_1', 'k', { a1: 20, a2: -35, lp: [O1[0] + 132, O1[1] + 84] });
      s += D.txt(O1[0] + 22, O1[1] + 22, 'O_1') + D.txt(O2[0] - 26, O2[1] + 6, 'O_2') + D.txt(Ac[0] + 12, Ac[1] - 12, 'A') + D.txt(M[0] + 18, M[1] + 4, 'M') + D.note(O1[0] - R1 + 26, O1[1] + 6, 'I') + D.note(O2[0] + R2 - 18, O2[1] + 6, 'II');
      s += D.g(D.af(...Ac, 70, 180, { c: 'r', g: 0, l: 'v_A', lp: [Ac[0] - 84, Ac[1] - 10] }) + cplArrow(O2, R2 * 0.5, 1, 'ω_2', 'r', { lp: [O2[0] - 4, O2[1] - R2 * 0.5 - 8] }), { s: 1 });
      s += D.g(D.af(...M, 50, 180, { c: 'g', g: 0, dash: 1, h: 9, w: 4, l: 'a_{τ}', lp: [M[0] - 64, M[1] + 4] }) + D.af(...M, 60, 90, { c: 'g', g: 0, dash: 1, h: 9, w: 4, l: 'a_n', lp: [M[0] + 22, M[1] - 56] }) + D.arrow(...M, M[0] - 50, M[1] - 60, { c: 'u', l: 'a_2' }), { s: 3 });
      return s;
    },
    steps: [
      ['读图', '齿轮 I（节圆半径 $R_1$）与齿轮 II（$R_2$）内啮合，啮合点 A。已知 $ω_1$、$α_1$，M 为齿轮 II 边缘上的点。'],
      ['角速度', '啮合点无相对滑动，$v_A=R_1ω_1=R_2ω_2$：$$ω_2=#frac{R_1}{R_2}ω_1$$内啮合，两轮转向相同。'],
      ['角加速度', '上式对任意时刻成立，两边对 t 求导：$$α_2=#frac{R_1}{R_2}α_1$$'],
      ['M 点的加速度', '$$a_2^τ=R_2α_2=R_1α_1，a_2^n=R_2ω_2^2=#frac{R_1^2}{R_2}ω_1^2$$$$a_2=#sqrt{(a_2^τ)^2+(a_2^n)^2}=R_1#sqrt{α_1^2+#frac{R_1^2}{R_2^2}ω_1^4}$$$a_2^n$ 由 M 指向 $O_2$。']
    ]
  }],
  write: [['解：（1）啮合点速度相同，$R_1ω_1=R_2ω_2$。'], '$ω_2=#frac{R_1}{R_2}ω_1，α_2=#frac{dω_2}{dt}=#frac{R_1}{R_2}α_1$', ['（2）M 点：'], '$a_2^τ=R_2α_2=R_1α_1，a_2^n=R_2ω_2^2=#frac{R_1^2}{R_2}ω_1^2$'],
  rd: ['啮合点无相对滑动。', '比例关系对时间求导仍成立。', '', '$a_2^n$ 指向 $O_2$，$a_2^τ$ 垂直于 $O_2M$。'],
  ans: '（1）$ω_2=#frac{R_1}{R_2}ω_1$，$α_2=#frac{R_1}{R_2}α_1$；（2）$a_2^τ=R_1α_1$，$a_2^n=#frac{R_1^2}{R_2}ω_1^2$。',
  pit: ['内啮合转向相同，外啮合转向相反。']
});

/* ---------- 第 15 题 塔轮 ---------- */
reg({
  id: 'h22-15', nav: '15', short: '固结双滑轮',
  tag: 'P116 · 第 15 题 · 图 2-2-28', title: '固结在一起的两滑轮，由物体 A 的运动求滑轮转动方程、轮缘点运动和物体 B 的运动方程',
  orig: '如图 2-2-28 所示固结在一起的两滑轮，其半径分别为 r = 5 cm，R = 10 cm，A、B 两物体与滑轮以绳相连。设物体 A 的运动方程为 $s=80t^2$（s 以 cm 计，t 以 s 计）。试求：（1）滑轮的转动方程及 2 s 末时大滑轮轮缘上一点的速度和加速度；（2）物体 B 的运动方程。',
  given: 'r = 5 cm，R = 10 cm；A 挂在大轮上，B 挂在小轮上；$s_A=80t^2$（cm）', ask: '滑轮转动方程；t = 2 s 时大轮轮缘点的 v、a；B 的运动方程',
  kp: ['t22-2', 't22-3', 't22-4', 't22-5', 't22-7'],
  sum: ['双滑轮', 'φ = 8t²；t = 2 s：v = 320 cm/s，$a_τ$ = 160 cm/s²，$a_n$ = 10240 cm/s²（102.4 m/s²）；$s_B=40t^2$'],
  variants: [{
    phn: ['读题', '列转动方程', '求 ω、α', '代入计算'], ph: [0, 1, 2, 3, 3],
    kst: { 1: ['t22-2', 't22-7'], 2: ['t22-3'], 3: ['t22-4', 't22-5'] },
    qz: { 1: ['物体 A 的位移与滑轮转角的关系是？', ['$s_A=Rφ$', '$s_A=rφ$'], 0, 'A 的绳绕在半径为 R 的大轮上。'] },
    params: { t: { label: '时间 t', min: 0, max: 2, step: 0.01, val: 1, fmt: v => v.toFixed(2) + ' s' } },
    anim: { k: 't', speed: 0.4, mode: 'loop' }, tools: [animTool()],
    set: { 3: { t: 2 } },
    readout: P => `φ = 8t² = ${(8 * P.t * P.t).toFixed(2)} rad，ω = 16t = <b>${(16 * P.t).toFixed(1)} rad/s</b>；$s_A$ = ${(80 * P.t * P.t).toFixed(1)} cm，$s_B$ = <b>${(40 * P.t * P.t).toFixed(1)} cm</b>`,
    svg(P) {
      const O = [200, 120], R = 90, r = 45, ph = 8 * P.t * P.t, deg = ph / RAD, yA = 260 + 0.6 * 80 * P.t * P.t, yB = 330 - 0.6 * 40 * P.t * P.t;
      let s = gear(O, R, 0, 90 + deg) + `<circle cx="${O[0]}" cy="${O[1]}" r="${r}" class="body"/>` + D.ln(...O, ...pol(...O, r * 0.85, 90 + deg), 'dsh h') + D.fixed(...O, 0);
      s += D.ln(O[0] - R, O[1], O[0] - R, yA - 18, 'rope') + D.ln(O[0] + r, O[1], O[0] + r, yB - 18, 'rope') + `<rect x="${O[0] - R - 20}" y="${f(yA - 18)}" width="40" height="36" class="body"/><rect x="${O[0] + r - 20}" y="${f(yB - 18)}" width="40" height="36" class="body"/>`;
      s += D.txt(O[0] - R, yA + 6, 'A') + D.txt(O[0] + r, yB + 6, 'B') + D.txt(O[0] - 4, O[1] - 16, 'O') + D.note(...pol(...O, R * 0.7, 140), 'R') + D.note(...pol(...O, r * 0.55, 30), 'r');
      s += cplArrow(O, R + 16, 1, 'ω', 'r', { s: 2, a1: 30, a2: 110, lp: pol(...O, R + 34, 70) });
      const M = [O[0] - R, O[1]];
      s += D.g(D.af(...M, 60, 270, { c: 'r', g: 0, l: 'v', lp: [M[0] - 18, M[1] + 60] }) + D.af(...M, 60, 0, { c: 'u', g: 0, l: 'a_n', lp: [M[0] + 60, M[1] + 22] }) + dot(M, 4), { s: 3 });
      s += D.af(O[0] + r + 30, yB, 40, 90, { c: 'r', s: 4, g: 0, l: 'v_B', lp: [O[0] + r + 52, yB - 30] });
      return s;
    },
    steps: [
      ['读图', '两滑轮固结，绕 O 转动，R = 10 cm，r = 5 cm。物体 A 的绳绕在大轮上，B 的绳绕在小轮上，$s_A=80t^2$（cm）。'],
      ['转动方程', '绳不可伸长且不打滑，A 的位移等于大轮轮缘转过的弧长：$$s_A=Rφ ⇒ φ=#frac{80t^2}{10}=8t^2 #t{rad}$$'],
      ['ω 和 α', '$$ω=#frac{dφ}{dt}=16t，α=#frac{dω}{dt}=16 #t{rad/s²}$$'],
      ['2 s 末大轮轮缘点', 'ω = 32 rad/s：$$v=Rω=10*32=320 #t{cm/s}$$$$a_τ=Rα=160 #t{cm/s²}，a_n=Rω^2=10*32^2=10240 #t{cm/s²}=102.4 #t{m/s²}$$'],
      ['物体 B', 'B 的绳绕在小轮上：$$s_B=rφ=5*8t^2=40t^2 （#t{cm}）$$']
    ]
  }],
  write: [['解：（1）$s_A=Rφ$，滑轮的转动方程'], '$φ=#frac{s_A}{R}=8t^2$', '$ω=16t，α=16 #t{rad/s²}；t=2 #t{s} 时 ω=32 #t{rad/s}$', '$v=Rω=320 #t{cm/s}，a_τ=Rα=160 #t{cm/s²}，a_n=Rω^2=10240 #t{cm/s²}=102.4 #t{m/s²}$', ['（2）物体 B：'], '$s_B=rφ=40t^2 （#t{cm}）$'],
  rd: ['绳与轮之间无相对滑动。', '', '', '$a_n$ 的单位按 cm/s² 算是 10240，换算为 102.4 m/s²。', '', ''],
  ans: '（1）φ = 8t²；t = 2 s 时 v = 320 cm/s，$a_τ$ = 160 cm/s²，$a_n$ = 10240 cm/s² = 102.4 m/s²；（2）$s_B=40t^2$（cm）。',
  pit: ['A 挂在大轮上，用 R 求转角；B 挂在小轮上，用 r 求位移。', '$a_n=Rω^2$ 数值很大，注意单位。']
});
})();
