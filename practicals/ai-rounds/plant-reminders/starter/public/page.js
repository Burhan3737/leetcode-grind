const element = (id) => document.getElementById(id);
let page = 1;

async function request(method, url, data) {
  const res = await fetch(url, { method, body: data && JSON.stringify(data) });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

function row(texts, buttons) {
  const line = document.createElement('tr');
  for (const text of texts) line.insertCell().textContent = text;
  const cell = line.insertCell();
  for (const [text, action] of buttons) {
    const button = document.createElement('button');
    button.textContent = text;
    button.addEventListener('click', () => act(action));
    cell.append(button);
  }
  return line;
}

async function showReminders() {
  const { date, reminders } = await request('GET', `/api/reminders?date=${element('date').value}`);
  element('shown-date').textContent = date;
  element('reminders').replaceChildren(...reminders.map(({ plantId, name, room, dueOn, late }) => row(
    [name, room, late ? `${dueOn} (late)` : dueOn],
    [
      ['Water', async () => {
        await request('POST', `/api/plants/${plantId}/water`);
        return `${name} was watered.`;
      }],
      ['Snooze 2 days', async () => {
        await request('POST', `/api/plants/${plantId}/snooze`, { days: 2 });
        return `${name} was snoozed.`;
      }],
    ],
  )));
}

async function showPlants() {
  const { pages, total, plants } = await request('GET', `/api/plants?page=${page}`);
  // the last page disappears when its only plant is removed
  if (page > Math.max(pages, 1)) {
    page = Math.max(pages, 1);
    await showPlants();
    return;
  }
  element('total').textContent = total;
  element('page').textContent = `${page} of ${pages}`;
  element('back').disabled = page <= 1;
  element('next').disabled = page >= pages;
  element('plants').replaceChildren(...plants.map(({ id, name, room, everyDays }) => row(
    [name, room, `${everyDays} days`],
    [['Remove', async () => {
      await request('DELETE', `/api/plants/${id}`);
      return `${name} was removed.`;
    }]],
  )));
}

// Runs an action, shows what happened and loads both lists again.
async function act(action) {
  try {
    element('message').textContent = await action();
    await Promise.all([showReminders(), showPlants()]);
  } catch (error) {
    element('message').textContent = error.message;
  }
}

element('date').addEventListener('change', () => act(async () => ''));
element('back').addEventListener('click', () => act(async () => { page -= 1; return ''; }));
element('next').addEventListener('click', () => act(async () => { page += 1; return ''; }));
act(async () => '');
