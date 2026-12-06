# REFERENCE SOLUTION for P2 (Python). Don't read until you've finished (or given up on) all 4 levels.
# Same design as the JS reference: store expires_at from Level 1 (inf = no TTL), route every read
# through one _live() helper, and store REMAINING ttl in backups because restore restarts the clock.
from math import inf


class InMemoryDB:
    def __init__(self):
        self.data = {}      # key -> {field: [value, expires_at]}
        self.backups = []   # [(ts, {key: {field: (value, remaining)}})]

    def _live(self, ts, key, field):
        if key not in self.data:
            return None
        rec = self.data[key]
        if field not in rec:
            return None
        entry = rec[field]
        if ts >= entry[1]:
            del rec[field]          # lazy cleanup
            return None
        return entry

    def _live_fields(self, ts, key):
        if key not in self.data:
            return []
        fields = sorted(self.data[key])   # a sorted copy, so _live may delete while we loop
        out = []
        for f in fields:
            e = self._live(ts, key, f)
            if e is not None:
                out.append((f, e[0]))
        return out

    # Level 1
    def set(self, ts, key, field, value):
        if key not in self.data:
            self.data[key] = {}
        self.data[key][field] = [value, inf]

    def get(self, ts, key, field):
        e = self._live(ts, key, field)
        if e is not None:
            return e[0]
        else:
            return None

    def delete(self, ts, key, field):
        if self._live(ts, key, field) is None:
            return False
        del self.data[key][field]
        return True

    # Level 2
    def scan(self, ts, key):
        fields = self._live_fields(ts, key)
        out = []
        for pair in fields:
            f = pair[0]
            v = pair[1]
            out.append(f"{f}({v})")
        return out

    def scan_by_prefix(self, ts, key, prefix):
        fields = self._live_fields(ts, key)
        out = []
        for pair in fields:
            f = pair[0]
            v = pair[1]
            if f.startswith(prefix):
                out.append(f"{f}({v})")
        return out

    # Level 3
    def set_with_ttl(self, ts, key, field, value, ttl):
        if key not in self.data:
            self.data[key] = {}
        self.data[key][field] = [value, ts + ttl]

    # Level 4
    def backup(self, ts):
        snapshot = {}
        for key in list(self.data):
            live = self._live_fields(ts, key)
            if len(live) == 0:
                continue
            rec = {}
            for pair in live:
                f = pair[0]
                v = pair[1]
                rec[f] = (v, self.data[key][f][1] - ts)   # inf - ts = inf
            snapshot[key] = rec
        self.backups.append((ts, snapshot))
        return len(snapshot)

    def restore(self, ts, ts_to_restore):
        chosen = None
        for b in self.backups:          # backups are in time order
            b_ts = b[0]
            if b_ts <= ts_to_restore:
                chosen = b[1]
        self.data = {}
        if chosen is None:
            return
        for key in chosen:
            fields = chosen[key]
            for f in fields:
                saved = fields[f]
                v = saved[0]
                remaining = saved[1]
                if key not in self.data:
                    self.data[key] = {}
                self.data[key][f] = [v, ts + remaining]   # fresh lists: no shared state
