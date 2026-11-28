"""Copy the shared timer rules and translations into the Mini Program root."""

from pathlib import Path
from shutil import copyfile

WECHAT = Path(__file__).resolve().parent
PROJECT = WECHAT.parent

copyfile(PROJECT / "web/core.js", WECHAT / "core.js")
strings = (PROJECT / "desktop/pomodoro/strings.json").read_text(encoding="utf-8")
(WECHAT / "strings.js").write_text(f"module.exports = {strings.strip()};\n", encoding="utf-8")
