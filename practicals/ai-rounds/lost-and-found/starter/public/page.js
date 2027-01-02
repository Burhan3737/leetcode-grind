const filterForm = document.getElementById('filter');
const addForm = document.getElementById('add');
const message = document.getElementById('message');
const fields = (form) => Object.fromEntries(new FormData(form));

async function request(method, url, data) {
  const res = await fetch(url, { method, body: data && JSON.stringify(data) });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

async function showItems() {
  const { items } = await request('GET', `/api/items?${new URLSearchParams(fields(filterForm))}`);
  document.getElementById('items').replaceChildren(...items.map(itemRow));
}

// Runs an action, shows what happened and loads the list again.
async function act(action) {
  try {
    message.textContent = await action();
    await showItems();
  } catch (error) {
    message.textContent = error.message;
  }
}

function button(text, action) {
  const element = document.createElement('button');
  element.textContent = text;
  element.addEventListener('click', () => act(action));
  return element;
}

function itemRow(item) {
  const row = document.createElement('tr');
  const status = item.status === 'claimed' ? `claimed by ${item.claimedBy}` : 'open';
  for (const text of [item.title, item.category, item.place, item.foundOn, status]) row.insertCell().textContent = text;
  const actions = row.insertCell();
  if (item.status === 'claimed') {
    actions.append(button('Reopen', async () => {
      const { title } = await request('POST', `/api/items/${item.id}/reopen`);
      return `${title} is open again.`;
    }));
  } else {
    const name = document.createElement('input');
    name.placeholder = 'Name';
    name.setAttribute('aria-label', `Who claims ${item.title}`);
    actions.append(name, button('Claim', async () => {
      const claimed = await request('POST', `/api/items/${item.id}/claim`, { name: name.value });
      return `${claimed.title} was claimed by ${claimed.claimedBy}.`;
    }));
  }
  actions.append(button('Contact', async () => {
    const { finderPhone } = await request('GET', `/api/items/${item.id}/contact`);
    return `${item.title} was handed in by ${finderPhone}.`;
  }));
  return row;
}

filterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  act(async () => '');
});

addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  act(async () => {
    const { title } = await request('POST', '/api/items', fields(addForm));
    addForm.reset();
    return `${title} was added.`;
  });
});

act(async () => '');
