"""检查某几个任务文件：语法、数据结构、每题每步渲染、文字重叠、知识点演示。

用法：
  python3 qa.py m1t5 m1t6            # 检查这两个任务文件
  python3 qa.py m1t5 --shot h15-3     # 截图：题目 h15-3 的第 0 个小题最后一步
  python3 qa.py m1t5 --shot h15-3 1 4 # 第 1 个小题（variant）第 4 步
  python3 qa.py m1t5 --shot kp-t15-2  # 知识点页
截图保存在 _qa/ 目录，打印路径。只用无头 Chrome，不碰预览窗口。
"""
import json, re, subprocess, sys, tempfile, html as H
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import build

SRC = Path(__file__).parent
OUT = SRC.parent / "_qa"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

CHECK = r"""
(async () => {
const R = { errs: window.__errs, fail: [], warn: [], probs: 0, steps: 0, kps: 0 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const goto = h => route(h);
const mods = __MODS__;
const tasks = TASKS.filter(t => mods.includes('m' + t.mod + 't' + t.id[2])).map(t => t.id);
const myP = PROBS.filter(p => tasks.includes(taskOf(p.id)));
const myK = KPS.filter(k => tasks.includes(k.task));
const F = (w, m) => R.fail.push(w + '：' + m), W = (w, m) => R.warn.push(w + '：' + m);
const seen = {}; PROBS.forEach(p => { if (seen[p.id]) F(p.id, '题号重复'); seen[p.id] = 1; });
const kseen = {}; KPS.forEach(k => { if (kseen[k.id]) F(k.id, '知识点 id 重复'); kseen[k.id] = 1; });
tasks.forEach(t => { const T0 = TASKS.find(x => x.id === t); if (!T0.desc) W(t, '任务简介 desc 为空（用 taskDesc 设置）');
  if (!myK.some(k => k.task === t)) F(t, '没有知识点'); if (!myP.some(p => p.id.startsWith('e') && taskOf(p.id) === t)) W(t, '没有例题'); if (!myP.some(p => !p.id.startsWith('e') && taskOf(p.id) === t)) F(t, '没有作业题'); });
const BAN = ['值得注意', '不仅', '本质上', '总之', '不用担心', '拖动', '点击', '滑动滑块', '试试', '你会发现', '让我们', '我们来', '首先，', '其次，', '综上'];
const textOf = o => JSON.stringify(o, (k, v) => typeof v === 'function' ? undefined : v);
for (const p of myP) {
  const w = p.id;
  ['nav', 'short', 'title', 'tag', 'ans'].forEach(k => { if (!p[k] && !(p.variants || []).every(v => v[k])) F(w, '缺字段 ' + k); });
  if (!Array.isArray(p.sum) || p.sum.length !== 2) F(w, 'sum 应为 [问题, 答案]');
  if (!taskOf(w)) F(w, '题号前缀不对，例题用 e15-1，作业用 h15-1');
  if (!(p.kp || []).length) F(w, '没有 kp（本题知识点）');
  (p.kp || []).forEach(id => { if (!KP[id]) F(w, 'kp 不存在 ' + id); });
  if (!(p.variants || []).length) { F(w, '没有 variants'); continue; }
  p.variants.forEach((v, vi) => {
    const n = (v.steps || []).length, ww = w + '/' + vi;
    if (!n) F(ww, '没有 steps');
    (v.steps || []).forEach((s, i) => { if (!Array.isArray(s) || s.length !== 2) F(ww, '第 ' + i + ' 步格式应为 [标题, 正文]'); else if (String(s[1]).replace(/\$[^$]*\$/g, '').replace(/<[^>]+>/g, '').length > 170) W(ww, '第 ' + i + ' 步正文偏长'); });
    for (const k in (v.qz || {})) { const q = v.qz[k]; if (+k >= n) F(ww, 'qz 步号越界 ' + k); if (!Array.isArray(q) || q.length !== 4 || !(q[2] >= 0 && q[2] < q[1].length)) F(ww, 'qz 格式应为 [问, [选项], 正确下标, 解释]'); }
    for (const k in (v.kst || {})) { if (+k >= n) F(ww, 'kst 步号越界 ' + k); v.kst[k].forEach(id => { if (!KP[id]) F(ww, 'kst 知识点不存在 ' + id); }); }
    if (v.ph && v.ph.length > n) F(ww, 'ph 比 steps 长');
    for (const k in (v.set || {})) for (const q in v.set[k]) if (!(v.params || {})[q]) F(ww, 'set 用了不存在的参数 ' + q);
  });
  const wr = p.write || [], rd = p.rd || [];
  if (!wr.length && !p.variants.every(v => v.write)) W(w, '没有 write（作业本上这样写）');
  if (rd.length > wr.length) F(w, 'rd 比 write 长');
  if (p.know) W(w, '不要用 know 卡片，改用 kst');
  const tx = textOf(p); BAN.forEach(b => { if (tx.includes(b)) W(w, '用词：' + b); });
}
for (const k of myK) {
  if (!k.sum) F(k.id, '知识点缺 sum'); if (!k.w) F(k.id, '知识点没有演示 w(el)');
  if (!kpUse(k.id).length) W(k.id, '没有题目用到这个知识点');
  const tx = textOf(k); BAN.forEach(b => { if (tx.includes(b)) W(k.id, '用词：' + b); });
}
const ovl = (svg, tag, slack = 1) => {
  if (!svg) return;
  const vb = svg.viewBox.baseVal;
  const vis = e => { while (e && e !== svg) { if (e.hasAttribute && e.hasAttribute('data-s') && !e.classList.contains('on')) return false; if (e.classList && e.classList.contains('dim')) return false; if (e.getAttribute && e.getAttribute('transform') && /translate|scale/.test(e.getAttribute('transform'))) return false; e = e.parentNode; } return true; };
  const bb = [...svg.querySelectorAll('text')].filter(vis).filter(t => t.textContent.trim()).map(t => { const b = t.getBBox(); return { t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height }; });
  for (const b of bb) if (vb && vb.width && (b.x < vb.x - slack || b.y < vb.y - slack || b.x + b.w > vb.x + vb.width + slack || b.y + b.h > vb.y + vb.height + slack)) W(tag, '文字出界 "' + b.t + '"');
  for (let a = 0; a < bb.length; a++) for (let c = a + 1; c < bb.length; c++) { const A = bb[a], C = bb[c]; const ox = Math.min(A.x + A.w, C.x + C.w) - Math.max(A.x, C.x), oy = Math.min(A.y + A.h, C.y + C.h) - Math.max(A.y, C.y); if (ox > 3 && oy > 3) W(tag, '文字重叠 "' + A.t + '" × "' + C.t + '"'); }
};
for (const p of myP) {
  try { goto(p.id); } catch (e) { F(p.id, '打开出错 ' + e.message); continue; }
  R.probs++;
  for (let vi = 0; vi < p.variants.length; vi++) {
    try { S.vi = vi; S.cur = 0; renderVariant(); const v = V(); const n = allSteps(v).length;
      for (let i = 0; i < n; i++) { S.qa.add(qKey(i)); go(i, true); stopTween(); R.steps++;
        if (v.params && v.set && v.set[i]) { for (const k in v.set[i]) S.params[k] = v.set[i][k]; drawSVG(true); }
        const svg = document.querySelector('#svgw svg'); if (svg) { svg.classList.add('instant'); ovl(svg, p.id + '/' + vi + '/' + i); } }
      for (const k in (v.params || {})) { const pm = v.params[k]; for (const x of [pm.min, pm.max]) { S.params[k] = x; drawSVG(true); updReadout(); } }
    } catch (e) { F(p.id + '/' + vi, '渲染出错 ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  }
}
for (const k of myK) {
  try { goto('kp-' + k.id); R.kps++;
    const wg = document.querySelector(`#kc-${CSS.escape(k.id)} .kw`);
    if (k.w && !(wg && wg.querySelector('svg, canvas'))) F(k.id, '演示没有画出图');
    const svg = wg && wg.querySelector('svg'); ovl(svg, k.id, 10);
    for (const inp of (wg ? wg.querySelectorAll('input[type=range]') : [])) for (const x of [inp.min, (+inp.min + +inp.max) / 2, inp.max]) { inp.value = x; inp.dispatchEvent(new Event('input')); ovl(wg.querySelector('svg'), k.id + ' 滑块=' + x, 10); }
    for (const b of (wg ? [...wg.querySelectorAll('button')].filter(b => !b.classList.contains('wplay')) : [])) { b.click(); ovl(wg.querySelector('svg'), k.id + ' 按钮“' + b.textContent + '”', 10); }
    const pb = wg && wg.querySelector('.wplay'); if (pb) { pb.click(); await sleep(400); pb.click(); }
  } catch (e) { F(k.id, '演示出错 ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
}
for (const z of ['k', 'h']) { try { goto('list-' + z); } catch (e) { F('list-' + z, e.message); } }
for (const u of UNITS.filter(u => tasks.includes(u.task))) { try { goto(u.key); if (!document.querySelector('#main .unit')) F(u.key, '合并页没有打开'); if (u.exs.length && !document.querySelector('#ex .prob')) F(u.key, '右栏没有例题'); u.kps.forEach(id => { if (!document.getElementById('kc-' + id)) F(u.key, '缺知识点 ' + id); }); } catch (e) { F(u.key, '合并页出错 ' + e.message); } }
for (const t of tasks) { try { goto(t); } catch (e) { F(t, '任务页出错 ' + e.message); } }
EXAM.forEach(e => { if (tasks.includes(e[1].split('-')[0]) && !KP[e[1]]) F('exam', '提纲条目指向的知识点不存在 ' + e[1]); }); FOCUS.forEach(x => { if (tasks.includes(x[0]) && !PROBS.some(x[2])) F('exam', x[0] + ' 没有重点题'); });
[...KP_OFF].forEach(id => { if (KP[id]) F(id, '应当删掉'); });
try { goto('exam'); goto('sum'); goto('intro'); } catch (e) { F('sum/intro', e.message); }
const o = document.createElement('pre'); o.id = 'qaout'; o.textContent = JSON.stringify(R); document.body.appendChild(o);
})();
"""

SHOT = r"""
(async () => {
const h = __H__, vi = __VI__, st = __ST__;
route(h);
if (S.p) { S.vi = vi; S.cur = 0; renderVariant(); const n = allSteps(V()).length; const i = st < 0 ? n - 1 : Math.min(st, n - 1);
  for (let k = 0; k <= i; k++) S.qa.add(qKey(k)); go(i, true); const v = V(); if (v.set) { for (let k = 0; k <= i; k++) for (const q in (v.set[k] || {})) S.params[q] = v.set[k][q]; drawSVG(true); updReadout(); }
  const svg = document.querySelector('#svgw svg'); if (svg) svg.classList.add('instant'); }
})();
"""


def make(mods, script, tag=''):
    js = "\n".join((SRC / n).read_text(encoding="utf-8") for n in build.files(mods))
    css = (SRC / "style.css").read_text(encoding="utf-8")
    shell = (SRC / "shell.html").read_text(encoding="utf-8").replace("/*CSS*/", css)
    shell = re.sub(r'<link[^>]*fonts[^>]*>', '', shell)
    shell = shell.replace("<head>", "<head><script>window.__errs=[];window.onerror=(m,s,l,c,e)=>{__errs.push(m+' 行'+l)};</script>", 1)
    shell = shell.replace("/*JS*/", js).replace("</body>", "<script>" + script + "</script></body>")
    OUT.mkdir(exist_ok=True)
    p = OUT / f"qa_{'_'.join(mods)}{tag}.html"
    p.write_text(shell, encoding="utf-8")
    return p


def chrome(args, page):
    with tempfile.TemporaryDirectory() as ud:
        cmd = [CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", f"--user-data-dir={ud}",
               "--virtual-time-budget=600000", "--run-all-compositor-stages-before-draw"] + args + [page.as_uri()]
        return subprocess.run(cmd, capture_output=True, text=True, timeout=900).stdout


def syntax(mods):
    bad = []
    for n in build.files(mods):
        r = subprocess.run(["node", "--check", str(SRC / n)], capture_output=True, text=True)
        if r.returncode: bad.append(r.stderr.strip())
    return bad


def main():
    a = sys.argv[1:]
    if "--shot" in a:
        i = a.index("--shot"); mods = a[:i]; rest = a[i + 1:]
        h = rest[0]; vi = int(rest[1]) if len(rest) > 1 else 0; st = int(rest[2]) if len(rest) > 2 else -1
        page = make(mods, SHOT.replace("__H__", json.dumps(h)).replace("__VI__", str(vi)).replace("__ST__", str(st)), f"_{h}_{vi}_{st}")
        png = OUT / f"shot_{h}_{vi}_{st}.png"
        chrome([f"--screenshot={png}", "--window-size=1300,1000", "--hide-scrollbars"], page)
        print(png)
        return
    mods = a
    if not mods:
        print(__doc__); return
    bad = syntax(mods)
    if bad:
        print("语法错误：\n" + "\n".join(bad)); sys.exit(1)
    page = make(mods, CHECK.replace("__MODS__", json.dumps(mods)))
    dom = chrome(["--dump-dom"], page)
    m = re.search(r'<pre id="qaout">(.*?)</pre>', dom, re.S)
    if not m:
        print("检查脚本没跑完（可能页面加载就出错）。页面末尾：\n" + dom[-1500:]); sys.exit(1)
    R = json.loads(H.unescape(m.group(1)))
    print(f"题 {R['probs']} 道，步 {R['steps']}，知识点 {R['kps']} 个")
    for k, t in (("errs", "页面报错"), ("fail", "必须改"), ("warn", "建议改")):
        L = list(dict.fromkeys(R[k]))
        print(f"{t} {len(L)} 条" + (":" if L else ""))
        for x in L[:200]: print("  " + x)
    sys.exit(1 if R["errs"] or R["fail"] else 0)


if __name__ == "__main__":
    main()
