// REFERENCE SOLUTION. Do not read it before you have finished the tickets. NOTES.md explains every change.
// Keeps the plants in memory. Callers get copies and change a plant with update().
function createStore(initialPlants) {
  const plants = initialPlants.map((plant) => ({ ...plant }));
  let nextId = Math.max(0, ...plants.map((plant) => plant.id)) + 1;

  // searched every time: an index that was remembered is out of date after a removal
  function indexOf(id) {
    return plants.findIndex((plant) => plant.id === id);
  }

  function all() {
    return plants.map((plant) => ({ ...plant }));
  }

  function find(id) {
    const plant = plants[indexOf(id)];
    return plant ? { ...plant } : null;
  }

  function insert(fields) {
    const plant = { id: nextId, ...fields };
    nextId += 1;
    plants.push(plant);
    return { ...plant };
  }

  function update(id, changes) {
    Object.assign(plants[indexOf(id)], changes);
    return find(id);
  }

  function remove(id) {
    plants.splice(indexOf(id), 1);
  }

  return { all, find, insert, update, remove };
}

module.exports = { createStore };
