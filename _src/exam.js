/* ================= 复习提纲：老师给的概念条目和计算题重点 ================= */
const EXAM = [
  ['二力平衡公理的内容及适用条件', 't11-k', '刚体上只作用两个力时，保持平衡的充要条件是：两力大小相等、方向相反、作用在同一直线上。适用条件：刚体。对变形体只是必要条件。'],
  ['平面汇交力系平衡的几何条件', 't12-e', '力多边形自行封闭：各力首尾相接，最后一个力的终点与第一个力的起点重合，合力为零。这是充要条件。'],
  ['力偶等效条件', 't13-6', '同一平面内的两个力偶，力偶矩的大小相等、转向相同，则彼此等效。'],
  ['切向加速度和法向加速度及特点', 't21-6', '切向加速度 $a_τ=#frac{dv}{dt}$，沿轨迹切线，反映速度大小的变化；匀速运动时为零。<br>法向加速度 $a_n=#frac{v^2}{ρ}$，沿法线指向曲率中心，反映速度方向的变化；直线运动时为零。<br>全加速度 $a=#sqrt{a_τ^2+a_n^2}$。'],
  ['牵连运动的定义', 't23-2', '动系相对定系的运动称为牵连运动。它是动系所固连的刚体的运动，形式有平移、定轴转动等。'],
  ['构件强度、刚度的定义', 't41-14', '强度：构件抵抗破坏的能力。刚度：构件抵抗变形的能力。'],
  ['轴力的定义', 't41-2', '拉（压）杆横截面上的内力，作用线与杆的轴线重合，称为轴力，记作 $F_N$。背离截面的轴力（拉力）为正，指向截面的轴力（压力）为负。'],
  ['胡克定律的适用范围', 't41-7', '应力不超过材料的比例极限 $σ_p$ 时成立：$σ=Eε$。用 $Δl=#frac{F_Nl}{EA}$ 时，l 段内的 $F_N$、E、A 都要是常量，否则分段计算。'],
  ['扭矩的定义', 't43-3', '圆轴扭转时横截面上的内力偶矩称为扭矩，记作 T。按右手螺旋法则，拇指指向截面外法线时扭矩为正，反之为负。'],
  ['圆轴扭转时横截面上切应力的特点', 't43-6', '横截面上只有切应力，没有正应力。<br>方向：垂直于半径，指向与扭矩的转向一致。<br>大小：与该点到圆心的距离成正比，圆心处为零，外边缘最大，$τ_{max}=#frac{T}{W_p}$。'],
  ['提高圆轴抗扭强度和刚度的主要措施', 't43-11', '降低最大扭矩：提高轴的转速，把主动轮放在从动轮之间。<br>增大 $I_p$、$W_p$：采用空心截面。<br>合理选材。各种钢的 G 相差不大，不宜靠换钢种提高刚度。']
];
const FOCUS = [
  ['t14', ['选研究对象：物体系先看整体，整体求不出再拆开。', '画受力图：主动力、约束力都画上，固定端有约束力偶。', '列方程：$ΣF_x=0$、$ΣF_y=0$、$ΣM_O=0$，矩心取在未知力的交点。', '求解：结果为负，说明实际指向与假设相反。'], p => /^e14-/.test(p.id) || (/^p14-/.test(p.id) && pNum(p) >= 10)],
  ['t23', ['选动点和动系，二者不在同一构件上。', '写明绝对运动、相对运动、牵连运动各是什么运动。', '写出 $v_a=v_e+v_r$，标出三个速度的方向和已知的大小。', '画速度平行四边形，$v_a$ 是对角线，由几何关系求解，写明方向。'], p => /^e23-/.test(p.id) || (/^h23-/.test(p.id) && pNum(p) >= 5)],
  ['t41', ['由平衡方程求约束力或各杆受力。', '分段用截面法求轴力，拉为正，压为负，画轴力图。', '$σ=#frac{F_N}{A}$，$Δl=#frac{F_Nl}{EA}$，力用 N，长度用 mm，应力得 MPa。', '代入强度条件 $σ_{max}≤[σ]$，写出结论。'], p => /^e41-/.test(p.id) || (/^h41-/.test(p.id) && pNum(p) >= 9)]
];
function examHTML() {
  const qs = EXAM.filter(e => KP[e[1]]).map((e, i) => `<details class="exq" data-x="${i}"><summary><span class="no">${i + 1}</span>${e[0]}</summary><div class="exa">${T(e[2])}<p><a class="ulink" href="#kp-${e[1]}">${TX(KP[e[1]].title)}</a></p></div></details>`).join('');
  const fs = FOCUS.map(([t, st, pick]) => {
    const T0 = TASKS.find(x => x.id === t), ps = probsIn(t, 'e').concat(probsIn(t, 'h')).filter(pick);
    if (!ps.length) return '';
    return `<section class="blk"><h3><a href="#${t}">${MODS[T0.mod].slice(0, 3)} ${T0.no} ${T0.name}</a></h3><ol class="exs">${st.map(s => `<li>${T(s)}</li>`).join('')}</ol><table class="sum"><tr><th>题号</th><th>内容</th><th>要求</th></tr>${ps.map(rowP).join('')}</table></section>`;
  }).join('');
  return `<article class="exam"><div class="tag">期末复习</div><div class="ph"><h2>复习提纲</h2></div>
    <section class="blk"><h3>概念 <button class="btn" id="exAll">全部展开</button></h3><div class="exl">${qs}</div></section>
    <div class="ph" style="margin-top:34px"><h2>计算题</h2></div>${fs}</article>`;
}
function bindExam() {
  const b = $('#exAll'), ds = [...document.querySelectorAll('.exq')]; if (!b) return;
  const upd = () => { b.textContent = ds.every(d => d.open) ? '全部收起' : '全部展开'; };
  b.onclick = () => { const o = !ds.every(d => d.open); ds.forEach(d => { d.open = o; }); upd(); };
  ds.forEach(d => d.addEventListener('toggle', upd));
  markSy($('#main'));
}
