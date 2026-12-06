// REFERENCE SOLUTION for P2. Don't read until you've finished (or given up on) all 4 levels.
//
// Design notes (say these out loud):
// - Map<key, Map<field, {value, expiresAt}>>. Storing expiresAt (Infinity for no TTL) from Level 1
//   would have made Level 3 a 5-line change. That's the "what would you do differently" answer.
// - One private helper `_live(ts, key, field)` is the ONLY place that knows about expiry.
//   Every public method goes through it, so TTL can't be forgotten in one method.
// - Backups store remaining TTL, not absolute expiry, because restore restarts the clock.
// - Backups are deep copies (new Maps, new objects): sharing references is the classic bug.

class InMemoryDB {
  constructor() {
    this.data = new Map();     // key -> Map(field -> { value, expiresAt })
    this.backups = [];         // [{ ts, snapshot: Map(key -> Map(field -> { value, remaining })) }]
  }

  _live(ts, key, field) {
    const rec = this.data.get(key);
    if (!rec) return null;
    const entry = rec.get(field);
    if (!entry) return null;
    if (ts >= entry.expiresAt) {
      rec.delete(field);   // lazy cleanup
      return null;
    }
    return entry;
  }

  _put(key, field, value, expiresAt) {
    if (!this.data.has(key)) {
      this.data.set(key, new Map());
    }
    this.data.get(key).set(field, { value: value, expiresAt: expiresAt });
  }

  _liveFields(ts, key) {
    const rec = this.data.get(key);
    if (!rec) return [];
    // copy the field names first, because _live may delete from rec while we loop
    const fieldNames = [];
    for (const field of rec.keys()) {
      fieldNames.push(field);
    }
    const out = [];
    for (const field of fieldNames) {
      const e = this._live(ts, key, field);
      if (e) {
        out.push([field, e.value]);
      }
    }
    // sort by field name A-Z
    out.sort((a, b) => {
      if (a[0] < b[0]) return -1;
      if (a[0] > b[0]) return 1;
      return 0;
    });
    return out;
  }

  // Level 1
  set(ts, key, field, value) {
    this._put(key, field, value, Infinity);
  }

  get(ts, key, field) {
    const e = this._live(ts, key, field);
    if (e) {
      return e.value;
    } else {
      return null;
    }
  }

  delete(ts, key, field) {
    if (!this._live(ts, key, field)) return false;
    this.data.get(key).delete(field);
    return true;
  }

  // Level 2
  scan(ts, key) {
    const fields = this._liveFields(ts, key);
    const out = [];
    for (const pair of fields) {
      const f = pair[0];
      const v = pair[1];
      out.push(`${f}(${v})`);
    }
    return out;
  }

  scanByPrefix(ts, key, prefix) {
    const fields = this._liveFields(ts, key);
    const out = [];
    for (const pair of fields) {
      const f = pair[0];
      const v = pair[1];
      if (f.startsWith(prefix)) {
        out.push(`${f}(${v})`);
      }
    }
    return out;
  }

  // Level 3
  setWithTtl(ts, key, field, value, ttl) {
    this._put(key, field, value, ts + ttl);
  }

  // Level 4
  backup(ts) {
    const snapshot = new Map();
    for (const key of this.data.keys()) {
      const fields = this._liveFields(ts, key);
      if (fields.length === 0) continue;
      const rec = new Map();
      for (const pair of fields) {
        const field = pair[0];
        const e = this.data.get(key).get(field);
        rec.set(field, { value: e.value, remaining: e.expiresAt - ts });   // Infinity - ts = Infinity
      }
      snapshot.set(key, rec);
    }
    this.backups.push({ ts: ts, snapshot: snapshot });
    return snapshot.size;
  }

  restore(ts, tsToRestore) {
    let chosen = null;
    for (const b of this.backups) {   // backups are in time order
      if (b.ts <= tsToRestore) {
        chosen = b;
      }
    }
    this.data = new Map();
    if (!chosen) return;
    for (const key of chosen.snapshot.keys()) {
      const rec = chosen.snapshot.get(key);
      for (const field of rec.keys()) {
        const saved = rec.get(field);
        this._put(key, field, saved.value, ts + saved.remaining);
      }
    }
  }
}

module.exports = { InMemoryDB };
