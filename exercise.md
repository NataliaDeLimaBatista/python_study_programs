[English](exercise.md) | [🇧🇷 Português (Brasil)](exercise.pt-BR.md)

# Test 25 minutes in a second

A clock passed as an argument lets us skip the wait and the GUI. With Python 3.10+, open `python3` inside `desktop`. Predict the output.

```python
from pomodoro.timer import Timer, STAGES

timer = Timer()
timer.toggle(0)
timer.advance(26 * 60)
print(STAGES[timer.step], timer.time_left(26 * 60))
```

Expect `('short', 5) 240`. Focus ended at minute 25. One minute of the five-minute break has elapsed. What happens at minute 31?

```python
timer.advance(31 * 60)
assert STAGES[timer.step] == ("focus", 25)
assert timer.time_left(31 * 60) == 24 * 60
```

The break ended at minute 30. The next deadline is added to the old deadline. Resetting from the polling time would silently extend the session. Compare the [clock](desktop/pomodoro/timer.py) and [tests](tests/test_timer.py).

[Back](README.md)
