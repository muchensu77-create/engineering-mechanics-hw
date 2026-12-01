/* ================= 模块、任务、知识点登记 ================= */
const MODS = { 1: '模块一 静力学', 2: '模块二 运动学', 3: '模块三 动力学', 4: '模块四 材料力学' };
const TASKS = [
  { id: 't11', mod: 1, no: '任务一', name: '静力学基础', page: 'P5–20',
    desc: '静力学的基本概念、五个公理和常见约束，以及物体的受力分析与受力图。' },
  { id: 't12', mod: 1, no: '任务二', name: '平面汇交力系', page: 'P21–28',
    desc: '各力作用线位于同一平面内且汇交于一点。几何法作力多边形，解析法列两个投影方程，可解两个未知量。' },
  { id: 't13', mod: 1, no: '任务三', name: '平面力偶系', page: 'P29–37',
    desc: '物体只受力偶作用。力偶只能与力偶平衡，平衡方程为 $ΣM=0$。' },
  { id: 't14', mod: 1, no: '任务四', name: '平面任意力系', page: 'P38–56', desc: '' },
  { id: 't15', mod: 1, no: '任务五', name: '空间力系', page: 'P57–75', desc: '' },
  { id: 't16', mod: 1, no: '任务六', name: '摩擦', page: 'P76–87', desc: '' },
  { id: 't21', mod: 2, no: '任务一', name: '点的运动学', page: 'P92–105', desc: '' },
  { id: 't22', mod: 2, no: '任务二', name: '刚体的基本运动', page: 'P106–116', desc: '' },
  { id: 't23', mod: 2, no: '任务三', name: '点的合成运动', page: 'P117–128', desc: '' },
  { id: 't24', mod: 2, no: '任务四', name: '刚体的平面运动', page: 'P129–144', desc: '' },
  { id: 't31', mod: 3, no: '任务一', name: '质点动力学的基本方程', page: 'P145–152', desc: '' },
  { id: 't32', mod: 3, no: '任务二', name: '动量定理', page: 'P153–162', desc: '' },
  { id: 't33', mod: 3, no: '任务三', name: '动量矩定理', page: 'P163–176', desc: '' },
  { id: 't34', mod: 3, no: '任务四', name: '动能定理', page: 'P177–195', desc: '' },
  { id: 't35', mod: 3, no: '任务五', name: '达朗贝尔原理', page: 'P196–205', desc: '' },
  { id: 't36', mod: 3, no: '任务六', name: '虚位移原理', page: 'P206–220', desc: '' },
  { id: 't41', mod: 4, no: '任务一', name: '轴向拉伸与压缩', page: 'P221–242', desc: '' },
  { id: 't42', mod: 4, no: '任务二', name: '剪切与挤压', page: 'P243–251', desc: '' },
  { id: 't43', mod: 4, no: '任务三', name: '圆轴扭转', page: 'P252–267', desc: '' },
  { id: 't44', mod: 4, no: '任务四', name: '弯曲', page: 'P268–311', desc: '' },
  { id: 't45', mod: 4, no: '任务五', name: '应力状态与强度理论', page: 'P312–329', desc: '' },
  { id: 't46', mod: 4, no: '任务六', name: '组合变形', page: 'P330–342', desc: '' },
  { id: 't47', mod: 4, no: '任务七', name: '压杆稳定', page: 'P343–354', desc: '' },
  { id: 't48', mod: 4, no: '任务八', name: '动载荷与交变应力', page: 'P355–371', desc: '' }
];
// 题号前缀 → 任务
const TASK_OF = { p18: 't11', e11: 't11', p27: 't12', e12: 't12', p36: 't13', e13: 't13', p14: 't14', p21: 't21' };
// 新任务的题号：例题 e15-1，作业 h15-1 → 任务 t15
const taskOf = id => { const pre = id.split('-')[0]; return TASK_OF[pre] || (/^[eh]\d\d$/.test(pre) ? 't' + pre.slice(1) : undefined); };
const taskDesc = (id, d) => { TASKS.find(t => t.id === id).desc = d; };
// 受力平衡图数据，各任务文件往里加，bal.js 合并
const BALX = {};
const kN = v => v + ' kN';
const isEx = p => p.id.startsWith('e');
const ZONES = { k: '知识点', e: '例题', h: '作业' };

/* 知识点：{ id, task, title, sum, body, w(el) 可选的交互图 } */
const KPS = [];
const KP = {};
function kp(o) { KPS.push(o); KP[o.id] = o; }

// 第三、四章、力偶的知识点（文字版，交互图还没做）
[
  ['t13', '力偶和力偶矩', '大小相等、方向相反、作用线平行而不重合的两个力。力偶只使物体转动，力偶矩 $M=±F·d$，逆时针为正。'],
  ['t13', '力偶只能由力偶平衡', '构件上只作用一个力偶和两个约束力时，两约束力必等值、反向、平行，组成与之平衡的力偶。'],
  ['t13', '力偶臂', '力偶两力作用线之间的垂直距离 d。'],
  ['t14', '力对点之矩', '$M_O(F)=±F·d$，d 为矩心 O 到力作用线的垂直距离，逆时针为正。矩心取在未知力作用线的交点，方程中未知量最少。'],
].forEach(([t, title, sum], i, arr) => {
  const n = arr.slice(0, i).filter(a => a[0] === t).length + 1;
  kp({ id: `${t}-${n}`, task: t, title, sum });
});
