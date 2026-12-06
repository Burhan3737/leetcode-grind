# Level-by-level tests for P2. Usage: python test.py [maxLevel]
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
# solution.py is your own work and stays out of git. The first run creates it from starter.py.
MINE = os.path.join(HERE, "solution.py")
if not os.environ.get("SOL") and not os.path.exists(MINE):
    import shutil
    shutil.copyfile(os.path.join(HERE, "starter.py"), MINE)
    print("Created solution.py from starter.py. Write your code there.")
if os.environ.get("SOL"):
    TARGET = os.path.abspath(os.environ["SOL"])
else:
    TARGET = MINE
_spec = importlib.util.spec_from_file_location("solution", TARGET)
sol = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sol)


def eq(got, expected, msg=""):
    assert got == expected, f"{msg}: got {got!r}, expected {expected!r}"


def run(levels):
    max_level = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    for lvl in range(1, max_level + 1):
        try:
            levels[lvl]()
            print(f"Level {lvl}: PASS")
        except Exception as e:  # noqa: BLE001 - show any failure, including NotImplementedError
            print(f"Level {lvl}: FAIL -> {type(e).__name__}: {e}")
            sys.exit(1)
    print("All requested levels pass.")


DB = sol.InMemoryDB


def level1():
    db = DB()
    eq(db.get(1, "u1", "name"), None, "missing key -> None")
    db.set(2, "u1", "name", "Ada")
    db.set(3, "u1", "city", "Waterloo")
    eq(db.get(4, "u1", "name"), "Ada", "get")
    eq(db.get(5, "u1", "email"), None, "missing field -> None")
    db.set(6, "u1", "name", "Grace")
    eq(db.get(7, "u1", "name"), "Grace", "overwrite")
    eq(db.delete(8, "u1", "name"), True, "delete")
    eq(db.delete(9, "u1", "name"), False, "double delete")
    eq(db.delete(10, "nope", "x"), False, "delete on missing key")
    eq(db.get(11, "u1", "name"), None, "deleted")
    eq(db.get(12, "u1", "city"), "Waterloo", "other field untouched")


def level2():
    db = DB()
    eq(db.scan(1, "k"), [], "scan missing key")
    db.set(2, "k", "zeta", "1")
    db.set(3, "k", "alpha", "2")
    db.set(4, "k", "alpine", "3")
    db.set(5, "other", "alpha", "x")
    eq(db.scan(6, "k"), ["alpha(2)", "alpine(3)", "zeta(1)"], "sorted by field")
    eq(db.scan_by_prefix(7, "k", "alp"), ["alpha(2)", "alpine(3)"], "prefix")
    eq(db.scan_by_prefix(8, "k", "q"), [], "no prefix match")
    db.delete(9, "k", "alpha")
    eq(db.scan(10, "k"), ["alpine(3)", "zeta(1)"], "deleted field gone from scan")
    db.delete(11, "k", "alpine")
    db.delete(12, "k", "zeta")
    eq(db.scan(13, "k"), [], "all fields deleted")


def level3():
    db = DB()
    db.set_with_ttl(10, "k", "a", "v1", 5)              # alive for t in [10, 15)
    eq(db.get(14, "k", "a"), "v1", "alive at 14")
    eq(db.get(15, "k", "a"), None, "expired at 15 (end exclusive)")
    eq(db.delete(16, "k", "a"), False, "delete expired -> False")
    db.set_with_ttl(20, "k", "b", "v2", 10)             # [20, 30)
    db.set(21, "k", "c", "v3")
    eq(db.scan(25, "k"), ["b(v2)", "c(v3)"], "scan with ttl field")
    eq(db.scan(30, "k"), ["c(v3)"], "scan skips expired")
    eq(db.scan_by_prefix(31, "k", "b"), [], "prefix scan skips expired")
    db.set_with_ttl(40, "k", "d", "v4", 5)
    db.set(41, "k", "d", "v5")
    eq(db.get(100, "k", "d"), "v5", "plain set clears TTL")
    db.set(50, "k", "e", "v6")
    db.set_with_ttl(51, "k", "e", "v7", 3)
    eq(db.get(53, "k", "e"), "v7", "ttl over plain field")
    eq(db.get(54, "k", "e"), None, "ttl overwrite expires")
    eq(db.delete(60, "k", "c"), True, "live field delete still works")


def level4():
    db = DB()
    db.set(1, "a", "f", "1")
    db.set_with_ttl(2, "b", "f", "2", 10)               # [2, 12)
    db.set_with_ttl(3, "c", "f", "3", 2)                # [3, 5)
    eq(db.backup(6), 2, "c expired before backup -> 2 keys")
    db.set(7, "a", "f", "changed")
    db.delete(8, "b", "f")
    db.set(9, "d", "g", "new")
    eq(db.backup(10), 2, "a and d live at 10")
    db.set(11, "z", "z", "z")
    db.restore(20, 7)
    eq(db.get(21, "a", "f"), "1", "a restored to backup value")
    eq(db.get(21, "d", "g"), None, "d did not exist at backup 6")
    eq(db.get(21, "z", "z"), None, "z did not exist at backup 6")
    eq(db.get(25, "b", "f"), "2", "b restored with remaining ttl 6 -> alive until 26")
    eq(db.get(26, "b", "f"), None, "b expires at restore time + remaining")
    eq(db.scan(27, "c"), [], "expired-at-backup field not restored")
    db.set(30, "a", "f", "after-restore")
    db.restore(40, 10)
    eq(db.get(41, "a", "f"), "changed", "restore of second backup")
    eq(db.get(41, "d", "g"), "new", "d restored")
    eq(db.get(41, "b", "f"), None, "b was deleted before backup 10")
    db.set(42, "a", "f", "mutated")
    db.restore(50, 10)
    eq(db.get(51, "a", "f"), "changed", "backup must be a deep copy")


run({1: level1, 2: level2, 3: level3, 4: level4})
