// Bounded queue: the queue knows who waits. Producers only wait when it is full and consumers only when it is empty, so
// never both at the same time.

class BoundedQueue {
  #size;
  #items = [];
  #producers = [];   // { person, item }, the one who waits longest first
  #consumers = [];   // names, the one who waits longest first

  constructor(size) {
    this.#size = size;
  }
  // { consumer } when it goes straight to someone, { added } when it is in the queue, {} when the producer waits
  put(person, item) {
    if (this.#consumers.length) return { consumer: this.#consumers.shift() };
    if (this.#items.length < this.#size) return { added: this.#items.push(item) };
    this.#producers.push({ person, item });
    return {};
  }
  // { item, producer } where producer is the one who can go on now, or {} when the consumer waits
  take(person) {
    if (!this.#items.length) {
      this.#consumers.push(person);
      return {};
    }
    const item = this.#items.shift();
    const producer = this.#producers.pop();   // naive: the one who came last
    // at once, so nobody else can get the free place first
    if (producer) this.#items.push(producer.item);
    return { item, producer };
  }
  get items() { return [...this.#items]; }
  get waiting() { return [...this.#producers.map((producer) => producer.person), ...this.#consumers]; }
}

function run(commands) {
  let queue;
  const names = (list) => list.join(', ') || 'none';
  // for each command: how many words follow, and what to do with them
  const actions = new Map([
    ['size', [1, (size) => {
      queue = new BoundedQueue(Number(size));
      return 'ok';
    }]],
    ['put', [2, (person, item) => {
      const { consumer, added } = queue.put(person, item);
      if (consumer !== undefined) return `given to ${consumer}`;
      return added ? 'added' : 'waits';
    }]],
    ['take', [1, (person) => {
      const { item, producer } = queue.take(person);
      if (item === undefined) return 'waits';
      return `got ${item}${producer ? `, ${producer.person} adds ${producer.item}` : ''}`;
    }]],
    ['show', [0, () => `items ${names(queue.items)}; waiting ${names(queue.waiting)}`]],
  ]);
  return commands.map((command) => {
    const [name, ...words] = command.split(' ');
    const [count, action] = actions.get(name) ?? [];
    return words.length === count ? action(...words) : 'invalid';
  });
}

module.exports = { run };
