# Level-by-level tests for P1. Usage: python test.py [maxLevel]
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


def ev(id, type, time, dasher="alice"):
    return {"id": id, "dasher": dasher, "type": type, "time": time}


payout, leaderboard = sol.payout, sol.leaderboard


def level1():
    eq(payout([]), 0, "no events -> 0")
    eq(payout([ev("d1", "ACCEPTED", "08:00"), ev("d1", "DELIVERED", "08:20")]), 600, "20 min x 30")
    eq(payout([ev("d1", "ACCEPTED", "08:00"), ev("d1", "PICKED_UP", "08:05"), ev("d1", "DELIVERED", "08:10")]), 300, "PICKED_UP ignored")
    eq(payout([ev("d1", "ACCEPTED", "09:00"), ev("d1", "CANCELLED", "09:30")]), 0, "cancelled pays 0")
    eq(payout([ev("d1", "ACCEPTED", "14:00"), ev("d2", "ACCEPTED", "14:10"),
               ev("d1", "DELIVERED", "14:30"), ev("d2", "DELIVERED", "14:40")]), 1800, "two overlapping deliveries")
    eq(payout([ev("a", "ACCEPTED", "20:00"), ev("b", "ACCEPTED", "20:05"), ev("b", "CANCELLED", "20:06"),
               ev("a", "DELIVERED", "21:00")]), 1800, "one delivered (60 min), one cancelled")
    eq(payout([ev("z", "ACCEPTED", "22:15"), ev("z", "DELIVERED", "22:15")]), 0, "zero-length delivery")


def level2():
    eq(payout([ev("d1", "ACCEPTED", "10:50"), ev("d1", "DELIVERED", "11:10")]), 750, "README example")
    eq(payout([ev("d1", "ACCEPTED", "11:00"), ev("d1", "DELIVERED", "12:00")]), 2700, "fully inside lunch peak")
    eq(payout([ev("d1", "ACCEPTED", "13:59"), ev("d1", "DELIVERED", "14:01")]), 75, "peak end is exclusive")
    eq(payout([ev("d1", "ACCEPTED", "10:00"), ev("d1", "DELIVERED", "21:00")]),
       (60 + 180 + 60) * 30 + (180 + 180) * 45, "spans both peaks")
    eq(payout([ev("x", "ACCEPTED", "16:30"), ev("x", "DELIVERED", "17:30")]), 30 * 30 + 30 * 45, "enters dinner peak")


def level3():
    eq(payout([ev("d1", "DELIVERED", "08:20"), ev("d1", "ACCEPTED", "08:00")]), 600, "unsorted")
    eq(payout([ev("d1", "ACCEPTED", "9:05"), ev("d1", "DELIVERED", "9:15")]), 300, "one-digit hour")
    eq(payout([ev("d1", "ACCEPTED", "08:10"), ev("d1", "ACCEPTED", "08:00"), ev("d1", "DELIVERED", "08:30"),
               ev("d1", "DELIVERED", "08:40")]), 900, "duplicates: earliest time per type")
    eq(payout([ev("d1", "DELIVERED", "08:30")]), 0, "missing ACCEPTED")
    eq(payout([ev("d1", "ACCEPTED", "08:30")]), 0, "missing DELIVERED")
    eq(payout([ev("d1", "ACCEPTED", "08:00"), ev("d1", "CANCELLED", "08:10"), ev("d1", "DELIVERED", "08:20")]), 0, "cancel before deliver")
    eq(payout([ev("d1", "ACCEPTED", "08:00"), ev("d1", "DELIVERED", "08:10"), ev("d1", "CANCELLED", "08:20")]), 300, "deliver before cancel")
    eq(payout([ev("d1", "ACCEPTED", "08:00"), ev("d1", "DELIVERED", "08:10"), ev("d1", "CANCELLED", "08:10")]), 0, "same time: cancel wins")
    eq(payout([ev("d1", "ACCEPTED", "09:00"), ev("d1", "DELIVERED", "08:00")]), 0, "delivered before accepted")
    eq(payout([ev("good", "DELIVERED", "12:30"), ev("bad", "DELIVERED", "12:00"), ev("good", "ACCEPTED", "12:00"),
               ev("good", "ACCEPTED", "12:00")]), 30 * 45, "mixed valid + invalid")


def level4():
    events = [
        ev("a1", "ACCEPTED", "08:00", "alice"), ev("a1", "DELIVERED", "08:10", "alice"),
        ev("b1", "ACCEPTED", "08:00", "bob"), ev("b1", "DELIVERED", "08:20", "bob"),
        ev("c1", "ACCEPTED", "08:00", "carol"), ev("c1", "DELIVERED", "08:10", "carol"),
        ev("d1", "ACCEPTED", "08:00", "dan"), ev("d1", "CANCELLED", "08:10", "dan"),
    ]
    eq([tuple(x) for x in leaderboard(events, 2)], [("bob", 600), ("alice", 300)], "top 2, tie by name")
    eq([tuple(x) for x in leaderboard(events, 10)], [("bob", 600), ("alice", 300), ("carol", 300), ("dan", 0)],
       "k > count, zero earners included")
    eq(list(leaderboard([], 3)), [], "empty")
    eq([tuple(x) for x in leaderboard([
        ev("x", "DELIVERED", "11:30", "zed"), ev("x", "ACCEPTED", "11:00", "zed"),
        ev("y", "ACCEPTED", "10:00", "amy"), ev("y", "DELIVERED", "10:45", "amy"),
    ], 2)], [("amy", 1350), ("zed", 1350)], "messy input + peak, tie by name")


run({1: level1, 2: level2, 3: level3, 4: level4})
