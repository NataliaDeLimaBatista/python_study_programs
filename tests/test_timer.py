import unittest
from dataclasses import asdict

from pomodoro.timer import Timer


class TimerTests(unittest.TestCase):
    def test_restart_running_focus(self):
        timer = Timer()
        timer.toggle(100)
        timer.restart(120)
        self.assertEqual(timer.time_left(120), 1500)
        self.assertEqual(timer.time_left(121), 1499)
        self.assertEqual(timer.step, 0)

    def test_restart_paused_break(self):
        timer = Timer()
        timer.toggle(100)
        timer.toggle(1620)
        self.assertEqual(timer.remaining, 280)
        timer.restart(1650)
        self.assertEqual(timer.step, 1)
        self.assertIsNone(timer.deadline)
        self.assertEqual(timer.time_left(1700), 300)

    def test_expired_deadline_and_completed_cycles(self):
        timer = Timer()
        timer.toggle(100)
        timer.restart(1600)
        self.assertEqual(timer.step, 1)
        self.assertEqual(timer.time_left(1600), 300)
        end = 100 + 130 * 60
        timer.restart(end)
        self.assertEqual(timer.mode, "decision")
        self.assertEqual(timer.completed, 1)
        timer.next_cycle(end + 10)
        timer.restart(end + 20)
        restored = Timer.restore(asdict(timer))
        self.assertEqual(restored.completed, 1)
        self.assertEqual(restored.time_left(end + 20), 1500)


if __name__ == "__main__":
    unittest.main()
