"""Build portable HTML with inline assets so the timer also opens offline."""

import argparse
from base64 import b64encode
import json
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
WEB = PROJECT / "web"
STRINGS = PROJECT / "desktop/pomodoro/strings.json"
CHINESE_HELP = """
<h2>在电脑上打开</h2>
<p>将 ZIP 文件解压到一个文件夹，再双击 <strong>Pomodoro.html</strong>。
可以使用 Edge、Chrome 或 Safari 离线打开。</p>
<h2>为什么学习时要休息</h2>
<p>短休息可以帮助缓解疲劳。休息时可以走一走、喝点水或伸展身体。
回来后继续刚才的小目标。</p>
<p><a href="https://doi.org/10.1371/journal.pone.0272460">研究参考：短休息与疲劳（PLOS ONE，2022）</a></p>
"""
PICKER = """<select id="language" data-label="language">
<option value="en-US">English (US)</option><option value="pt-BR">Português (Brasil)</option>
<option value="fr-FR">Français (France)</option><option value="zh-CN">简体中文</option>
</select>"""


def package(output: Path, locale: str, android: bool = False) -> None:
    output.mkdir(parents=True, exist_ok=True)
    strings = json.loads(STRINGS.read_text(encoding="utf-8"))
    locale_js = f"const translations = {json.dumps(strings, ensure_ascii=False)};\n"
    locale_js += (WEB / "locale.js").read_text(encoding="utf-8")
    script = locale_js + (WEB / "core.js").read_text(encoding="utf-8")
    script += (WEB / "timer.js").read_text(encoding="utf-8")
    chinese_help = CHINESE_HELP if locale == "zh-CN" else ""
    if chinese_help and android:
        chinese_help = "<h2>在安卓设备上安装</h2><p>打开收到的 APK，安装后点击桌面上的番茄钟图标。</p>" + chinese_help
    if chinese_help:
        chinese_help = f'<section data-language="zh-CN">{chinese_help}</section>'
    icon = b64encode((PROJECT / "android/res/drawable/tomato.png").read_bytes()).decode("ascii")
    values = {
        "@@LANG@@": locale,
        "@@PICKER@@": PICKER,
        "@@ICON@@": f"data:image/png;base64,{icon}",
        "@@STYLE@@": (WEB / "style.css").read_text(encoding="utf-8"),
        "@@SCRIPT@@": script,
        "@@LOCALE_SCRIPT@@": locale_js,
        "@@CHINESE_HELP@@": chinese_help,
    }
    for name in ("Pomodoro", "Guide"):
        content = (WEB / f"{name}.template").read_text(encoding="utf-8")
        for key, value in values.items():
            content = content.replace(key, value)
        (output / f"{name}.html").write_text(content, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--lang", choices=("en-US", "pt-BR", "fr-FR", "zh-CN"), default="en-US")
    parser.add_argument("--android", action="store_true")
    args = parser.parse_args()
    package(args.output, args.lang, args.android)
