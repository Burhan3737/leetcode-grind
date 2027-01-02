// What is left when ticket 1 is fixed only where the date gets lost. NOTES.md explains why it breaks a rule of the README.
// The tests must catch it.
const { addDays, isDay, toDay } = require('./dates');
const { HttpError } = require('./http');

const PAGE_SIZE = 5;

function requireText(value, field) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new HttpError(400, `Please fill in: ${field}`);
  return text;
}

function requireNumber(value, field, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new HttpError(400, `${field} must be a whole number from ${min} to ${max}`);
  }
  return value;
}

function dueDay(plant) {
  const planned = addDays(plant.lastWatered, plant.everyDays);
  return plant.snoozedUntil && plant.snoozedUntil > planned ? plant.snoozedUntil : planned;
}

function toView(plant) {
  return { ...plant, dueOn: dueDay(plant) };
}

function compare(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function createService(store, now) {
  function today() {
    return toDay(now());
  }

  function findPlant(id) {
    const plant = store.find(id);
    if (!plant) throw new HttpError(404, `There is no plant ${id}`);
    return plant;
  }

  function listReminders({ date }) {
    if (date && !isDay(date)) throw new HttpError(400, 'date must be a date such as 2026-03-05');
    const lastDay = date || today();
    const reminders = store.all().map(toView)
      .filter((plant) => plant.dueOn <= lastDay)
      .sort((a, b) => compare(a.dueOn, b.dueOn) || compare(a.name, b.name))
      .map(({ id, name, room, dueOn }) => ({ plantId: id, name, room, dueOn, late: dueOn < lastDay }));
    return { date: lastDay, reminders };
  }

  function listPlants({ page: text = '1' }) {
    const page = Number(text);
    if (!Number.isInteger(page) || page < 1) throw new HttpError(400, 'page must be a whole number from 1');
    const plants = store.all().map(toView).sort((a, b) => compare(a.name, b.name));
    const start = (page - 1) * PAGE_SIZE;
    return {
      page,
      pages: Math.ceil(plants.length / PAGE_SIZE),
      total: plants.length,
      plants: plants.slice(start, start + PAGE_SIZE),
    };
  }

  function addPlant({ name, room, everyDays }) {
    return toView(store.insert({
      name: requireText(name, 'name'),
      room: requireText(room, 'room'),
      everyDays: requireNumber(everyDays, 'everyDays', 1, 60),
      lastWatered: today(),
      snoozedUntil: null,
    }));
  }

  function removePlant(id) {
    const plant = findPlant(id);
    store.remove(id);
    return toView(plant);
  }

  function waterPlant(id) {
    findPlant(id);
    return toView(store.update(id, { lastWatered: today(), snoozedUntil: null }));
  }

  function snoozePlant(id, { days }) {
    findPlant(id);
    const snoozedUntil = addDays(today(), requireNumber(days, 'days', 1, 14));
    return toView(store.update(id, { snoozedUntil }));
  }

  return { listReminders, listPlants, addPlant, removePlant, waterPlant, snoozePlant };
}

module.exports = { createService };
