// Keeps the plants in memory. Callers get copies and change a plant with update().
function createStore(initialPlants) {
  const plants = initialPlants.map((plant) => ({ ...plant }));
  // id -> index in `plants`, so that a plant is found without a search
  const positions = new Map(plants.map((plant, index) => [plant.id, index]));
  let nextId = Math.max(0, ...positions.keys()) + 1;

  function all() {
    return plants.map((plant) => ({ ...plant }));
  }

  function find(id) {
    const plant = plants[positions.get(id)];
    return plant ? { ...plant } : null;
  }

  function insert(fields) {
    const plant = { id: nextId, ...fields };
    nextId += 1;
    positions.set(plant.id, plants.length);
    plants.push(plant);
    return { ...plant };
  }

  function update(id, changes) {
    Object.assign(plants[positions.get(id)], changes);
    return find(id);
  }

  function remove(id) {
    plants.splice(positions.get(id), 1);
    positions.delete(id);
  }

  return { all, find, insert, update, remove };
}

module.exports = { createStore };
