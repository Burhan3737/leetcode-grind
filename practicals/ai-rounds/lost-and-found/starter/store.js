// Keeps the items in memory. Everything that goes in or out is a copy.
function createStore(initialItems) {
  const items = initialItems.map((item) => ({ ...item }));
  let nextId = Math.max(0, ...items.map((item) => item.id)) + 1;

  return {
    all() {
      return items.map((item) => ({ ...item }));
    },

    find(id) {
      const item = items.find((candidate) => candidate.id === id);
      return item ? { ...item } : null;
    },

    insert(fields) {
      const item = { id: nextId, ...fields };
      nextId += 1;
      items.push(item);
      return { ...item };
    },

    // Writes `changes` into every item whose fields equal the ones in `where`.
    update(where, changes) {
      const wanted = Object.entries(where);
      for (const item of items) {
        if (wanted.every(([field, value]) => item[field] === value)) Object.assign(item, changes);
      }
    },
  };
}

module.exports = { createStore };
