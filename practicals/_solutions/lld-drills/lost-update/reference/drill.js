// Lost update: a record is the only place that compares versions, so no change can go around the check.

class Conflict extends Error {}

class VersionedRecord {
  version = 0;
  value = null;   // null: no value, so never written or deleted

  // Checks the version and changes the value in one step. With threads, this method is what needs the lock.
  change(basedOn, value) {
    if (basedOn !== this.version) throw new Conflict();
    this.value = value;
    this.version += 1;
  }
}

class Store {
  #records = new Map();   // a deleted record stays here, because its version goes on

  record(key) {
    if (!this.#records.has(key)) this.#records.set(key, new VersionedRecord());
    return this.#records.get(key);
  }
}

function run(commands) {
  const store = new Store();
  // for each command: how many words follow, and what to do with them
  const actions = new Map([
    ['read', [1, (record) => `${record.value ?? 'none'} v${record.version}`]],
    ['write', [3, (record, version, value) => {
      record.change(Number(version), value);
      return `saved v${record.version}`;
    }]],
    ['delete', [2, (record, version) => {
      if (Number(version) === record.version && record.value === null) return `none v${record.version}`;
      record.change(Number(version), null);
      return `deleted v${record.version}`;
    }]],
  ]);
  return commands.map((command) => {
    const [name, key, ...words] = command.split(' ');
    const [count, action] = actions.get(name) ?? [];
    if (key === undefined || words.length + 1 !== count) return 'invalid';
    const record = store.record(key);
    try {
      return action(record, ...words);
    } catch (error) {
      if (error instanceof Conflict) return `conflict v${record.version}`;
      throw error;
    }
  });
}

module.exports = { run };
