# REFERENCE SOLUTION for P3 (Python). Don't read until you've finished (or given up on) all 4 levels.
# Same design as the JS reference: one _tick(ts) at the top of every public method runs due payments,
# every balance change appends (ts, balance) to the account history (so get_balance is a binary search), and
# merged accounts are marked closed_at instead of deleted.


class Account:
    def __init__(self, created_at):
        self.created_at = created_at
        self.balance = 0
        self.outgoing = 0
        self.closed_at = None   # set to the merge time when this account is merged away
        self.times = []         # history, split into two lists: times[i] goes with balances[i]
        self.balances = []


class Payment:
    def __init__(self, account_id, amount, due_at, seq):
        self.account_id = account_id
        self.amount = amount
        self.due_at = due_at
        self.seq = seq
        self.status = "pending"


class Bank:
    def __init__(self):
        self.accounts = {}   # account_id -> Account
        self.payments = {}   # payment_id -> Payment
        self.count = 0

    def _open(self, account_id):
        a = self.accounts.get(account_id)
        if a is not None and a.closed_at is None:
            return a
        return None

    def _set(self, a, ts, balance):
        a.balance = balance
        a.times.append(ts)
        a.balances.append(balance)

    def _tick(self, ts):
        due = []
        for p in self.payments.values():
            if p.status == "pending" and p.due_at <= ts:
                due.append(p)
        # earliest due time first; ties in the order they were scheduled
        due.sort(key=lambda p: (p.due_at, p.seq))
        for p in due:
            a = self._open(p.account_id)
            if a and a.balance >= p.amount:
                self._set(a, p.due_at, a.balance - p.amount)
                a.outgoing += p.amount
                p.status = "done"
            else:
                p.status = "skipped"

    # Level 1
    def create_account(self, ts, account_id):
        self._tick(ts)
        if self._open(account_id):
            return False
        a = Account(ts)
        self._set(a, ts, 0)
        self.accounts[account_id] = a
        return True

    def deposit(self, ts, account_id, amount):
        self._tick(ts)
        a = self._open(account_id)
        if not a:
            return None
        self._set(a, ts, a.balance + amount)
        return a.balance

    def transfer(self, ts, source_id, target_id, amount):
        self._tick(ts)
        a = self._open(source_id)
        b = self._open(target_id)
        if not a or not b or source_id == target_id or a.balance < amount:
            return None
        self._set(a, ts, a.balance - amount)
        self._set(b, ts, b.balance + amount)
        a.outgoing += amount
        return a.balance

    # Level 2
    def top_spenders(self, ts, n):
        self._tick(ts)
        live = []
        for account_id in self.accounts:
            a = self.accounts[account_id]
            if a.closed_at is None:
                live.append((account_id, a))
        # biggest outgoing first; ties broken by id A-Z
        live.sort(key=lambda pair: (-pair[1].outgoing, pair[0]))
        top = live[:n]
        out = []
        for pair in top:
            account_id = pair[0]
            a = pair[1]
            out.append(f"{account_id}({a.outgoing})")
        return out

    # Level 3
    def schedule_payment(self, ts, account_id, amount, delay):
        self._tick(ts)
        if not self._open(account_id):
            return None
        self.count += 1
        pid = f"payment{self.count}"
        self.payments[pid] = Payment(account_id, amount, ts + delay, self.count)
        return pid

    def cancel_payment(self, ts, account_id, payment_id):
        self._tick(ts)
        p = self.payments.get(payment_id)
        if not p or p.status != "pending" or p.account_id != account_id:
            return False
        p.status = "cancelled"
        return True

    # Level 4
    def merge_accounts(self, ts, id1, id2):
        self._tick(ts)
        a = self._open(id1)
        b = self._open(id2)
        if id1 == id2 or not a or not b:
            return False
        self._set(a, ts, a.balance + b.balance)
        a.outgoing += b.outgoing
        for p in self.payments.values():
            if p.status == "pending" and p.account_id == id2:
                p.account_id = id1
        b.closed_at = ts
        return True

    def get_balance(self, ts, account_id, time_at):
        self._tick(ts)
        a = self.accounts.get(account_id)
        if not a or time_at < a.created_at or (a.closed_at is not None and time_at >= a.closed_at):
            return None
        # last history entry with time <= time_at (binary search)
        lo = 0
        hi = len(a.times) - 1
        ans = None
        while lo <= hi:
            mid = (lo + hi) // 2
            if a.times[mid] <= time_at:
                ans = a.balances[mid]
                lo = mid + 1
            else:
                hi = mid - 1
        return ans
