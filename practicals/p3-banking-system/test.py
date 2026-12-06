# Level-by-level tests for P3. Usage: python test.py [maxLevel]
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


Bank = sol.Bank


def level1():
    b = Bank()
    eq(b.create_account(1, "a"), True, "create")
    eq(b.create_account(2, "a"), False, "duplicate account")
    eq(b.create_account(3, "b"), True, "create b")
    eq(b.deposit(4, "a", 100), 100, "deposit")
    eq(b.deposit(5, "a", 50), 150, "deposits accumulate")
    eq(b.deposit(6, "zzz", 10), None, "deposit to missing account")
    eq(b.transfer(7, "a", "b", 40), 110, "returns source balance")
    eq(b.transfer(8, "b", "a", 41), None, "insufficient funds")
    eq(b.transfer(9, "a", "a", 1), None, "same account")
    eq(b.transfer(10, "a", "nope", 1), None, "missing target")
    eq(b.transfer(11, "nope", "a", 1), None, "missing source")
    eq(b.transfer(12, "b", "a", 40), 0, "exact balance transfer allowed")
    eq(b.deposit(13, "a", 1), 151, "deposit after transfers")


def level2():
    b = Bank()
    for i, acct in enumerate(["c", "a", "b", "d"]):
        b.create_account(i + 1, acct)
    b.deposit(10, "a", 100); b.deposit(11, "b", 100); b.deposit(12, "c", 100)
    b.transfer(13, "a", "b", 30)
    b.transfer(14, "b", "c", 30)
    b.transfer(15, "c", "a", 10)
    b.transfer(16, "c", "a", 500)                       # fails, not counted
    eq(b.top_spenders(17, 2), ["a(30)", "b(30)"], "tie broken by id")
    eq(b.top_spenders(18, 10), ["a(30)", "b(30)", "c(10)", "d(0)"], "n > count, zeros included")
    eq(Bank().top_spenders(1, 3), [], "no accounts")


def level3():
    b = Bank()
    b.create_account(1, "a"); b.create_account(2, "b")
    b.deposit(3, "a", 100)
    eq(b.schedule_payment(4, "a", 30, 6), "payment1", "schedule")              # due 10
    eq(b.schedule_payment(5, "nope", 1, 1), None, "missing account")
    eq(b.schedule_payment(6, "a", 500, 4), "payment2", "schedule big")         # due 10, skipped
    eq(b.schedule_payment(7, "b", 5, 100), "payment3", "schedule b")           # due 107
    eq(b.deposit(9, "a", 1), 101, "not executed before due time")
    eq(b.deposit(10, "a", 1), 72, "payment1 runs at the start of the call at its due time")
    eq(b.top_spenders(11, 2), ["a(30)", "b(0)"], "executed payment counts; skipped one does not")
    eq(b.cancel_payment(12, "a", "payment1"), False, "already executed")
    eq(b.cancel_payment(13, "a", "payment2"), False, "already skipped")
    eq(b.cancel_payment(14, "a", "payment3"), False, "belongs to another account")
    eq(b.cancel_payment(15, "b", "payment3"), True, "cancel")
    eq(b.cancel_payment(16, "b", "payment3"), False, "already cancelled")
    eq(b.cancel_payment(17, "b", "payment99"), False, "unknown payment")
    eq(b.schedule_payment(18, "a", 10, 2), "payment4", "global counter keeps counting")
    eq(b.schedule_payment(19, "a", 70, 1), "payment5", "same due time")
    eq(b.deposit(25, "a", 1), 63, "due-time tie: scheduled-first runs first")


def level4():
    b = Bank()
    b.create_account(1, "a"); b.create_account(2, "b")
    b.deposit(3, "a", 100); b.deposit(4, "b", 50)
    b.transfer(5, "b", "a", 20)
    b.schedule_payment(6, "b", 10, 10)                  # payment1 due 16
    eq(b.merge_accounts(7, "a", "a"), False, "same id")
    eq(b.merge_accounts(8, "a", "nope"), False, "missing account")
    eq(b.merge_accounts(9, "a", "b"), True, "merge")
    eq(b.deposit(10, "b", 5), None, "merged account is gone")
    eq(b.top_spenders(11, 5), ["a(20)"], "merged outgoing carried over, b gone")
    eq(b.cancel_payment(12, "b", "payment1"), False, "payment no longer belongs to b")
    eq(b.deposit(17, "a", 1), 141, "moved payment executed from a at t=16")
    eq(b.top_spenders(18, 1), ["a(30)"], "after moved payment")
    eq(b.get_balance(19, "a", 0), None, "before creation")
    eq(b.get_balance(20, "a", 3), 100, "at deposit")
    eq(b.get_balance(21, "a", 5), 120, "after transfer at same time")
    eq(b.get_balance(22, "a", 8), 120, "between operations")
    eq(b.get_balance(23, "a", 9), 150, "after merge")
    eq(b.get_balance(24, "a", 16), 140, "after scheduled payment")
    eq(b.get_balance(25, "b", 5), 30, "merged account: history before merge still visible")
    eq(b.get_balance(26, "b", 9), None, "merged account at/after merge time")
    eq(b.get_balance(27, "ghost", 1), None, "never existed")
    eq(b.create_account(28, "b"), True, "id can be reused after merge")
    eq(b.get_balance(29, "b", 28), 0, "reused id: new account")


run({1: level1, 2: level2, 3: level3, 4: level4})
