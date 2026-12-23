"""Bridge between the demo scripts and the playground page.

Not part of NanoNet. Call `tick(draw)` once per training step: it calls
`draw()` when the page is ready for a new frame, waits while the visitor has
paused, and returns False when they stop training. `send()` passes numbers and
NumPy arrays to the page.
"""
import numpy as np
from playground_js import add_array, add_value, after_draw, begin, control, end

STOP, CONTINUE, DRAW = 0, 1, 2


def tick(draw):
    action = int(control())
    if action == DRAW:
        draw()
        action = int(after_draw())  # waits here while paused, so the frame shows this exact step
    return action != STOP


def send(kind, **fields):
    begin(kind)
    for name, value in fields.items():
        if isinstance(value, np.ndarray):
            add_array(name, np.ascontiguousarray(value, dtype=np.float32))
        elif value is not None:
            add_value(name, float(value))
    end()
