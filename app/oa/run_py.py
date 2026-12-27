# Runs Python for the OA simulator, in a child process started by app/oa/runner.js (which also enforces the time limit
# and gives it a bare environment with none of your variables).
#
# Before your code runs, an audit hook (PEP 578) refuses what a solution never needs: starting programs, network
# access, writing, deleting or listing files, reading files outside Python's own install, and loading C libraries
# (ctypes). Audit hooks cannot be removed once added. This is a strong guard for a local practice tool, not a
# security boundary against a determined attacker: only run code you would run yourself.
#
# stdin: one JSON object
#   { mode: "run", io, code, fn, tests: [json, ...], limitMs } -> one JSON line per test: { i, out?, error?, ms, logs }
#        io "function": each test is the argument list; out is the return value
#        io "class":    each test is a list of calls [[method, ...args], ...] on one new object; out is the list of returns
#        io "stdin":    each test is [text]; the whole program runs with that text as stdin; out is what it printed
#   { mode: "check", code } -> one JSON line: { errors: [{ line, col, message }] }
import contextlib
import io
import json
import os
import sys
import time
import traceback

_stdout = sys.__stdout__


def emit(obj):
    _stdout.write(json.dumps(obj) + "\n")
    _stdout.flush()


_READ_ROOTS = []
for _p in [sys.prefix, sys.base_prefix, sys.exec_prefix] + [p for p in sys.path if p]:
    try:
        _READ_ROOTS.append(os.path.normcase(os.path.realpath(_p)))
    except Exception:
        pass
_WRITE_FLAGS = os.O_WRONLY | os.O_RDWR | os.O_APPEND | os.O_CREAT | os.O_TRUNC
_BLOCKED_EVENTS = (
    "subprocess.", "os.system", "os.exec", "os.spawn", "os.posix_spawn", "os.startfile", "os.fork", "os.forkpty",
    "os.kill", "os.killpg", "os.remove", "os.unlink", "os.rename", "os.replace", "os.rmdir", "os.mkdir",
    "os.chmod", "os.chown", "os.truncate", "os.symlink", "os.link", "os.listdir", "os.scandir", "os.walk",
    "os.putenv", "os.unsetenv", "os.chdir", "shutil.", "glob.", "socket.", "urllib.", "http.", "ftplib.",
    "smtplib.", "poplib.", "imaplib.", "nntplib.", "telnetlib.", "webbrowser.", "ctypes.", "_winapi.", "winreg.",
    "msvcrt.", "mmap.", "sqlite3.", "_posixsubprocess.", "pty.", "resource.setrlimit",
)
_BLOCKED_IMPORTS = {
    "ctypes", "_ctypes", "subprocess", "_posixsubprocess", "socket", "_socket", "ssl", "_ssl", "select",
    "multiprocessing", "_multiprocessing", "_winapi", "winreg", "_winreg", "msvcrt", "mmap", "_overlapped",
    "asyncio", "urllib.request", "http.client", "ftplib", "smtplib", "webbrowser", "sqlite3", "pty",
}


def _readable(path):
    try:
        if isinstance(path, int):
            return True
        if isinstance(path, bytes):
            path = os.fsdecode(path)
        full = os.path.normcase(os.path.realpath(str(path)))
    except Exception:
        return False
    return any(full == root or full.startswith(root.rstrip("\\/") + os.sep) for root in _READ_ROOTS)


def _guard(event, args):
    if event == "open":
        path, mode, flags = (list(args) + [None, None, None])[:3]
        writing = (isinstance(mode, str) and any(c in mode for c in "wax+")) or (isinstance(flags, int) and flags & _WRITE_FLAGS)
        if writing or not _readable(path):
            raise PermissionError("File access is not allowed in an assessment.")
    elif event == "import":
        name = str(args[0]) if args else ""
        if name in _BLOCKED_IMPORTS or name.split(".")[0] in {"ctypes", "multiprocessing", "asyncio"}:
            raise ImportError(f"import {name} is not allowed in an assessment.")
    elif event.startswith(_BLOCKED_EVENTS):
        raise PermissionError(f"{event} is not allowed in an assessment.")


def _error_text(e):
    lines = traceback.format_exception(type(e), e, e.__traceback__)
    short = [l for l in lines if "run_py.py" not in l]   # keep your own frames only
    text = "".join(short).strip()
    return text[-500:] if len(text) > 500 else text


def _run_file(code, ns):
    exec(compile(code, "solution.py", "exec"), ns)


def _load_error(e):
    return ("Your code does not run: " + "".join(traceback.format_exception_only(type(e), e)).strip())[:500]


def _check(code):
    try:
        compile(code, "solution.py", "exec")
    except SyntaxError as e:                        # IndentationError and TabError included
        emit({"errors": [{"line": e.lineno or 1, "col": e.offset or 1, "message": f"{type(e).__name__}: {e.msg}"}]})
    except ValueError as e:
        emit({"errors": [{"line": 1, "col": 1, "message": str(e)}]})
    else:
        emit({"errors": []})


def _run_stdin(code, tests, limit_ms):
    try:
        program = compile(code, "solution.py", "exec")
    except BaseException as e:
        for i in range(len(tests)):
            emit({"i": i, "error": _load_error(e), "ms": 0, "logs": []})
        return
    real_open = open
    for i, test in enumerate(tests):
        text = str(json.loads(test)[0])
        raw_out = io.BytesIO()
        out = io.TextIOWrapper(raw_out, encoding="utf-8", newline="\n", write_through=True)
        sys.stdin = io.TextIOWrapper(io.BytesIO(text.encode("utf-8")), encoding="utf-8")
        err = io.StringIO()

        def _open(file, *a, **k):                   # open(0) is a common way to read all of stdin
            return sys.stdin if file == 0 else real_open(file, *a, **k)

        t0 = time.perf_counter()
        error = None
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
                exec(program, {"__name__": "__main__", "open": _open})
        except SystemExit as e:
            if e.code not in (None, 0):
                error = f"The program exited with code {e.code}."
        except BaseException as e:
            error = _error_text(e)
        ms = round((time.perf_counter() - t0) * 1000)
        logs = err.getvalue().splitlines()[:50]
        if error:
            emit({"i": i, "error": error, "ms": ms, "logs": logs})
        else:
            emit({"i": i, "out": json.dumps(raw_out.getvalue().decode("utf-8", "replace")), "ms": ms, "logs": logs})


def _call(target, io_kind, name, test):
    if io_kind != "class":
        return target(*test)
    obj = target()
    out = []
    for method, *args in test:
        f = getattr(obj, method, None)
        if not callable(f):
            raise AttributeError(f"{name} has no method named {method}.")
        out.append(f(*args))
    return out


def main():
    job = json.loads(sys.stdin.buffer.read().decode("utf-8"))
    tests = job.get("tests") or []
    code = job.get("code") or ""
    kind = job.get("io") or "function"
    if job.get("mode") == "check":
        _check(code)
        return
    name = job.get("fn") or "solution"
    if not name.isidentifier():
        name = "solution"
    sys.addaudithook(_guard)                        # from here on, the guard applies to everything
    if kind == "stdin":
        _run_stdin(code, tests, job.get("limitMs"))
        return
    ns = {"__name__": "solution"}
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            _run_file(code, ns)
    except BaseException as e:                      # the file itself does not run (SystemExit included)
        for i in range(len(tests)):
            emit({"i": i, "error": _load_error(e), "ms": 0, "logs": []})
        return
    target = ns.get(name)
    if not callable(target):
        for i in range(len(tests)):
            emit({"i": i, "error": f"No {'class' if kind == 'class' else 'function'} named {name} was found.", "ms": 0, "logs": []})
        return
    for i, test in enumerate(tests):
        buf = io.StringIO()
        t0 = time.perf_counter()
        try:
            with contextlib.redirect_stdout(buf):
                result = _call(target, kind, name, json.loads(test))
            ms = (time.perf_counter() - t0) * 1000
            try:
                out = json.dumps(result, allow_nan=False)
            except (TypeError, ValueError):
                emit({"i": i, "error": f"The return value is not plain data (got {type(result).__name__}).", "ms": round(ms),
                      "logs": buf.getvalue().splitlines()[:50]})
                continue
            emit({"i": i, "out": out, "ms": round(ms), "logs": buf.getvalue().splitlines()[:50]})
        except BaseException as e:                  # SystemExit / KeyboardInterrupt in your code count as errors
            ms = (time.perf_counter() - t0) * 1000
            emit({"i": i, "error": _error_text(e), "ms": round(ms), "logs": buf.getvalue().splitlines()[:50]})


main()
