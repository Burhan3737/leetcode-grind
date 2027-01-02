// REFERENCE SOLUTION: service.js is the only file that changes. Do not read it before you have finished the tickets.
const { HttpError } = require('./errors');

// An item as it is shown: with the finder's phone number hidden.
function toView(item) {
  return { ...item, finderPhone: `*** ${item.finderPhone.slice(-2)}` };
}

function requireText(body, field) {
  const text = typeof body[field] === 'string' ? body[field].trim() : '';
  if (!text) throw new HttpError(400, `Please fill in: ${field}`);
  return text;
}

function newestFirst(a, b) {
  if (a.foundOn !== b.foundOn) return a.foundOn < b.foundOn ? 1 : -1;
  return b.id - a.id;
}

function createService(store, now) {
  function today() {
    return now().toISOString().slice(0, 10);
  }

  function findItem(id) {
    const item = store.find(id);
    if (!item) throw new HttpError(404, `There is no item ${id}`);
    return item;
  }

  function getItem(id) {
    return toView(findItem(id));
  }

  function getContact(id) {
    return { id, finderPhone: findItem(id).finderPhone };
  }

  function listItems({ category = '', status = '' }) {
    const wanted = category.trim().toLowerCase();
    const items = store.all()
      .filter((item) => !wanted || item.category.toLowerCase() === wanted)
      .filter((item) => !status || item.status === status)
      .sort(newestFirst)
      .map(toView);
    return { total: items.length, items };
  }

  function addItem(body) {
    const item = store.insert({
      title: requireText(body, 'title'),
      category: requireText(body, 'category'),
      place: requireText(body, 'place'),
      foundOn: today(),
      finderPhone: requireText(body, 'finderPhone'),
      status: 'open',
      claimedBy: null,
      claimedOn: null,
    });
    return toView(item);
  }

  function moveItem(id, body) {
    findItem(id);
    store.update({ id }, { place: requireText(body, 'place') });
    return getItem(id);
  }

  function claimItem(id, body) {
    const item = getItem(id);
    const name = requireText(body, 'name');
    if (item.status === 'claimed') throw new HttpError(409, `${item.title} was already claimed`);
    // only the three new fields: `item` is a view, and its phone number is hidden
    store.update({ id }, { status: 'claimed', claimedBy: name, claimedOn: today() });
    return getItem(id);
  }

  function reopenItem(id) {
    const item = getItem(id);
    if (item.status !== 'claimed') throw new HttpError(409, `${item.title} is not claimed`);
    store.update({ id }, { status: 'open', claimedBy: null, claimedOn: null });
    return getItem(id);
  }

  return { getItem, getContact, listItems, addItem, moveItem, claimItem, reopenItem };
}

module.exports = { createService };
