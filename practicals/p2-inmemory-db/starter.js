// P2: In-memory database. Your solution. See README.md.

class InMemoryDB {
  constructor() {
    // your state here
  }

  // Level 1
  set(timestamp, key, field, value) { throw new Error('not implemented'); }
  get(timestamp, key, field) { throw new Error('not implemented'); }
  delete(timestamp, key, field) { throw new Error('not implemented'); }

  // Level 2
  scan(timestamp, key) { throw new Error('not implemented'); }
  scanByPrefix(timestamp, key, prefix) { throw new Error('not implemented'); }

  // Level 3
  setWithTtl(timestamp, key, field, value, ttl) { throw new Error('not implemented'); }

  // Level 4
  backup(timestamp) { throw new Error('not implemented'); }
  restore(timestamp, timestampToRestore) { throw new Error('not implemented'); }
}

module.exports = { InMemoryDB };
