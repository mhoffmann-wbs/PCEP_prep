# Finds every order of an ordering item's lines that behaves exactly like the
# key. Loaded once per Pyodide instance by verify.ts; one call tries all the
# permutations, which is far faster than one runPython() per order.
import contextlib
import io
import itertools
import json
import os
import random
import shutil
import sys

WORK = "/home/pyodide/orders"
LINE_LIMIT = 5000
# random is reseeded before every run, so an order that forgets random.seed()
# gives fixed (but different) output instead of matching the key by chance.
SEEDS = (11, 22, 33)


class _Stop(BaseException):
    """Stops an order that runs too many lines (e.g. a loop whose update moved out of it)."""


def _run(code, files, seed):
    os.chdir("/")  # the in-memory FS can't remove the current directory
    if os.path.isdir(WORK):
        shutil.rmtree(WORK)
    os.makedirs(WORK)
    os.chdir(WORK)
    for name, text in files.items():
        with open(name, "w", encoding="utf-8", newline="") as f:
            f.write(text)
    random.seed(seed)
    left = [LINE_LIMIT]

    def tracer(frame, event, arg):
        if event == "line":
            left[0] -= 1
            if left[0] < 0:
                raise _Stop
        return tracer

    out = io.StringIO()
    error = None
    with contextlib.redirect_stdout(out):
        sys.settrace(tracer)
        try:
            exec(code, {"__name__": "__main__"})
        except _Stop:
            error = "Timeout"
        except BaseException as e:
            error = type(e).__name__
        finally:
            sys.settrace(None)
    return out.getvalue(), error


def pcep_equivalent_orders(lines_json, files_json):
    """JSON list of the orders (index lists) whose program behaves like the lines in key order."""
    lines = json.loads(lines_json)
    files = json.loads(files_json)
    outcomes = {}

    def outcome(order):
        src = "\n".join(lines[i] for i in order)
        if src not in outcomes:
            try:
                code = compile(src, "main.py", "exec")
            except SyntaxError:
                outcomes[src] = None
            else:
                outcomes[src] = [_run(code, files, seed) for seed in SEEDS]
        return outcomes[src]

    key = outcome(range(len(lines)))
    found = [list(p) for p in itertools.permutations(range(len(lines))) if outcome(p) == key]
    os.chdir("/")
    return json.dumps(found)
