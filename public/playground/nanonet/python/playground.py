"""Bridge between the demo scripts and the playground page.

Not part of NanoNet. Call `control()` once per training step: it waits while
the visitor has paused, and returns STOP, CONTINUE, or DRAW when the page is
ready for a new frame. `send()` passes numbers and NumPy arrays to the page.
"""
import numpy as np
from playground_js import add_array, add_value, begin, control as _control, end

STOP, CONTINUE, DRAW = 0, 1, 2


def control():
    return int(_control())


def send(kind, **fields):
    begin(kind)
    for name, value in fields.items():
        if isinstance(value, np.ndarray):
            add_array(name, np.ascontiguousarray(value, dtype=np.float32))
        elif value is not None:
            add_value(name, float(value))
    end()
