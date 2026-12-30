"""把 _src 里的样式和脚本拼成一个单文件 HTML。"""
import base64
import re
from pathlib import Path

src = Path(__file__).parent
out = src.parent / "工程力学作业讲解.html"
# 各任务文件：m<模块><任务>.js，例如 m1t4.js；不存在的跳过
TASKS = ["m1t4", "m1t5", "m1t6", "m2t1", "m2t2", "m2t3", "m2t4", "m3t1", "m3t2", "m3t3", "m3t4", "m3t5", "m3t6",
         "m4t1", "m4t2", "m4t3", "m4t4", "m4t5", "m4t6", "m4t7", "m4t8"]
BASE = ["config.js", "core.js", "track.js", "extra.js", "tasks.js", "kp11.js", "kp12.js", "kpw.js", "p27.js", "p36.js", "t12.js", "t11.js", "t11b.js", "t13.js"]
TAIL = ["cut.js", "bal.js", "guide.js", "unit.js", "exam.js", "ask.js", "pages.js"]


def files(only=None):
    """only 给定时只拼这几个任务文件（检查用）。"""
    ms = [m + ".js" for m in TASKS if (src / (m + ".js")).exists() and (only is None or m in only)]
    return BASE + ms + TAIL


def katex():
    """问答里的公式用 KaTeX 排，字体转成 base64 放进页面。"""
    v = src / "vendor"

    def font(m):
        n = re.search(r"fonts/(KaTeX_[\w-]+)\.woff2", m.group(0)).group(1)
        p = v / "fonts" / (n + ".woff2")
        if not p.exists():
            return ""
        return re.sub(r"src:[^}]*", lambda _: 'src:url(data:font/woff2;base64,' + base64.b64encode(p.read_bytes()).decode() + ') format("woff2")', m.group(0))

    css = re.sub(r"@font-face\{[^}]*\}", font, (v / "katex.min.css").read_text(encoding="utf-8"))
    return css, re.sub(r"</script", r"<\\/script", (v / "katex.min.js").read_text(encoding="utf-8"), flags=re.I)


def page(names):
    css = (src / "style.css").read_text(encoding="utf-8")
    js = "\n".join((src / n).read_text(encoding="utf-8") for n in names)
    kcss, kjs = katex()
    return (src / "shell.html").read_text(encoding="utf-8").replace("/*KCSS*/", kcss).replace("/*KJS*/", kjs).replace("/*CSS*/", css).replace("/*JS*/", js)


if __name__ == "__main__":
    html = page(files())
    out.write_text(html, encoding="utf-8")
    (src.parent / "index.html").write_text(html, encoding="utf-8")  # GitHub Pages 入口
    print(out, len(html))
