"""Timer rules, kept separate from Tk so you can test them using a fake clock."""

from dataclasses import dataclass
import math

STAGES = (("focus", 25), ("short", 5)) * 3 + (("focus", 25), ("long", 15))


@dataclass
class Timer:
    step: int = 0
    completed: int = 0
    remaining: float = 25 * 60
    deadline: float | None = None
    mode: str = "timer"

    @property
    def duration(self) -> int:
        return STAGES[self.step][1] * 60

    def time_left(self, now: float) -> float:
        if self.deadline is None:
            return self.remaining
        return min(self.duration, max(0, self.deadline - now))

    def advance(self, now: float) -> bool:
        # An absolute deadline stays accurate when Tk skips updates, such as
        # during sleep. Add each new duration to the old deadline to catch up.
        changed = False
        while self.deadline is not None and now >= self.deadline:
            changed = True
            if self.step == len(STAGES) - 1:
                self.completed += 1
                self.mode = "decision"
                self.remaining = 0
                self.deadline = None
                break
            self.step += 1
            self.remaining = self.duration
            self.deadline += self.duration
        return changed

    def toggle(self, now: float) -> None:
        self.advance(now)
        if self.mode != "timer":
            return
        if self.deadline is None:
            self.deadline = now + self.remaining
        else:
            self.remaining = self.time_left(now)
            self.deadline = None

    def restart(self, now: float) -> None:
        self.advance(now)
        if self.mode == "timer":
            self.remaining = self.duration
            if self.deadline is not None:
                self.deadline = now + self.remaining

    def next_cycle(self, now: float) -> None:
        if self.mode == "decision":
            self.mode = "timer"
            self.step = 0
            self.remaining = self.duration
            self.deadline = now + self.remaining

    def finish(self, now: float) -> None:
        if self.mode == "decision":
            self.mode = "finished"

    @classmethod
    def restore(cls, data: object) -> "Timer":
        # A damaged or obsolete state file should leave a usable fresh timer.
        try:
            timer = cls(**data)
            if type(timer.step) is not int or not 0 <= timer.step < len(STAGES):
                return cls()
            if type(timer.completed) is not int or timer.completed < 0:
                return cls()
            if not math.isfinite(timer.remaining) or not 0 <= timer.remaining <= timer.duration:
                return cls()
            if timer.deadline is not None and not math.isfinite(timer.deadline):
                return cls()
            if timer.mode == "timer":
                return timer
            if (timer.mode in {"decision", "finished"} and timer.step == len(STAGES) - 1
                    and timer.completed > 0 and timer.deadline is None and timer.remaining == 0):
                return timer
        except (TypeError, ValueError, OverflowError):
            pass
        return cls()
