"""Tkinter interface. Run via python desktop/run_pomodoro.py."""

from dataclasses import asdict
import json
import locale as system_locale
from math import ceil
from pathlib import Path
from tempfile import NamedTemporaryFile
from time import strftime, time
import tkinter as tk
from tkinter import ttk

from .timer import STAGES, Timer

STRINGS = json.loads(Path(__file__).with_name("strings.json").read_text(encoding="utf-8"))
LANGUAGES = {
    "en-US": "English (US)", "pt-BR": "Português (Brasil)",
    "fr-FR": "Français (France)", "zh-CN": "简体中文",
}
STATE_PATH = Path.home() / ".pomodoro-study.json"


class PomodoroApp:
    def __init__(self, root: tk.Tk):
        self.root = root
        try:
            stored = json.loads(STATE_PATH.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            stored = {}
        if not isinstance(stored, dict):
            stored = {}
        device_language = (system_locale.getlocale()[0] or "").replace("_", "-")
        default_language = device_language if device_language in LANGUAGES else "en-US"
        self.language = stored.get("language")
        if not isinstance(self.language, str) or self.language not in LANGUAGES:
            self.language = default_language
        self.timer = Timer.restore(stored.get("timer"))
        self.displayed_mode = None
        root.minsize(360, 320)

        self.panel = ttk.Frame(root, padding=22)
        self.panel.pack(fill="both", expand=True)
        self.language_label = ttk.Label(self.panel)
        self.language_label.pack(anchor="w")
        self.picker = ttk.Combobox(self.panel, values=list(LANGUAGES.values()), state="readonly")
        self.picker.set(LANGUAGES[self.language])
        self.picker.pack(anchor="w")
        self.picker.bind("<<ComboboxSelected>>", self.choose_language)

        self.local_time = ttk.Label(self.panel)
        self.local_time.pack(anchor="e", pady=(10, 0))
        self.header = ttk.Label(self.panel, font=("TkDefaultFont", 17, "bold"))
        self.header.pack(pady=(8, 4))
        self.countdown = ttk.Label(self.panel, font=("TkDefaultFont", 44))
        self.countdown.pack()
        self.detail = ttk.Label(self.panel, wraplength=310, justify="center")
        self.detail.pack()
        self.progress = ttk.Progressbar(self.panel, maximum=1)
        self.progress.pack(fill="x", pady=12)
        self.total = ttk.Label(self.panel)
        self.total.pack(pady=(0, 8))

        self.actions = ttk.Frame(self.panel)
        self.actions.pack(fill="x")
        self.actions.columnconfigure((0, 1), weight=1)
        self.restart = ttk.Button(self.actions, command=lambda: self.act(self.timer.restart))
        self.toggle = ttk.Button(self.actions, command=lambda: self.act(self.timer.toggle))
        self.finish = ttk.Button(self.actions, command=lambda: self.act(self.timer.finish))
        self.next = ttk.Button(self.actions, command=lambda: self.act(self.timer.next_cycle))
        self.new = ttk.Button(self.actions, command=self.new_session)
        self.tick(play_sound=False)

    def text(self, key: str, **values: int) -> str:
        return STRINGS[self.language][key].format(**values)

    def choose_language(self, _event: tk.Event) -> None:
        self.language = list(LANGUAGES)[self.picker.current()]
        self.save()
        self.render(time())

    def save(self) -> None:
        # Replace the previous JSON only after the new file has been written.
        temporary = None
        try:
            with NamedTemporaryFile(mode="w", encoding="utf-8", dir=STATE_PATH.parent, delete=False) as file:
                temporary = Path(file.name)
                json.dump({"timer": asdict(self.timer), "language": self.language}, file)
            temporary.replace(STATE_PATH)
        except OSError:
            if temporary is not None:
                temporary.unlink(missing_ok=True)

    def new_session(self) -> None:
        self.timer = Timer()
        self.save()
        self.render(time())

    def act(self, operation) -> None:
        now = time()
        operation(now)
        self.save()
        self.render(now)

    def tick(self, play_sound: bool = True) -> None:
        # Schedule the next redraw instead of sleeping inside the UI thread.
        now = time()
        if self.timer.advance(now):
            self.save()
            if play_sound:
                self.root.bell()
        self.render(now)
        self.root.after(250, self.tick)

    def render(self, now: float) -> None:
        state = self.timer
        self.root.title(self.text("name"))
        self.language_label.configure(text=self.text("language"))
        clock_pattern = "%I:%M:%S %p" if self.language == "en-US" else "%H:%M:%S"
        self.local_time.configure(text=f"{self.text('local')}  {strftime(clock_pattern)}")
        self.total.configure(text=self.text("total", n=state.completed))
        if state.mode != self.displayed_mode:
            for button in (self.restart, self.toggle, self.finish, self.next, self.new):
                button.grid_remove()
            if state.mode == "timer":
                self.restart.grid(row=0, column=0, padx=(0, 4), sticky="ew")
                self.toggle.grid(row=0, column=1, padx=(4, 0), sticky="ew")
                self.progress.pack(before=self.total, fill="x", pady=12)
            elif state.mode == "decision":
                self.finish.grid(row=0, column=0, padx=(0, 4), sticky="ew")
                self.next.grid(row=0, column=1, padx=(4, 0), sticky="ew")
                self.progress.pack_forget()
            else:
                self.new.grid(row=0, column=0, columnspan=2, sticky="ew")
                self.progress.pack_forget()
            self.displayed_mode = state.mode
        if state.mode == "timer":
            phase = self.text(STAGES[state.step][0])
            self.header.configure(text=f"{self.text('round', n=state.completed + 1)} · {phase}")
            minutes, seconds = divmod(ceil(state.time_left(now)), 60)
            self.countdown.configure(text=f"{minutes:02d}:{seconds:02d}")
            detail = "afterAll" if state.step == 7 else "after" if state.step % 2 else "block"
            self.detail.configure(text=self.text(detail, n=state.step // 2 + 1))
            self.progress.configure(value=state.time_left(now) / state.duration)
            action = "pause" if state.deadline is not None else "start" if state.remaining == state.duration else "resume"
            self.toggle.configure(text=self.text(action))
            self.restart.configure(text=self.text("restart"))
        else:
            self.header.configure(text=self.text("report" if state.mode == "decision" else "final"))
            self.countdown.configure(text="")
            self.detail.configure(text=self.text("reportTime", n=state.completed * 4, minutes=state.completed * 100))
            self.finish.configure(text=self.text("finish"))
            self.next.configure(text=self.text("next", n=state.completed + 1))
            self.new.configure(text=self.text("new"))


def main() -> None:
    root = tk.Tk()
    PomodoroApp(root)
    root.mainloop()
