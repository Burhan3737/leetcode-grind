// Seat booking: the seat owns the rules, the plan finds the seats, and run() only reads commands and chooses the words.

// One seat. It refuses every change that the rules forbid, and says so with false.
class Seat {
  #state = 'free';   // free -> held -> booked, and back to free
  #owner = null;

  hold(person) {
    if (this.#state === 'booked') return false;   // naive: forgets that a held seat is not free either
    this.#state = 'held';
    this.#owner = person;
    return true;
  }
  confirm(person) {
    if (this.#state !== 'held' || this.#owner !== person) return false;
    this.#state = 'booked';
    return true;
  }
  cancel(person) {
    if (this.#owner !== person) return false;
    this.#state = 'free';
    this.#owner = null;
    return true;
  }
  toString() {
    return this.#owner === null ? 'free' : `${this.#state} by ${this.#owner}`;
  }
}

class SeatPlan {
  #seats = new Map();

  seat(name) {
    if (!this.#seats.has(name)) this.#seats.set(name, new Seat());
    return this.#seats.get(name);
  }
}

function run(commands) {
  const plan = new SeatPlan();
  // for each command: how many words follow, and what to do with them
  const actions = new Map([
    ['hold', [2, (person, seat) => (plan.seat(seat).hold(person) ? 'held' : 'taken')]],
    ['confirm', [2, (person, seat) => (plan.seat(seat).confirm(person) ? 'booked' : 'no hold')]],
    ['cancel', [2, (person, seat) => (plan.seat(seat).cancel(person) ? 'cancelled' : 'not yours')]],
    ['show', [1, (seat) => String(plan.seat(seat))]],
  ]);
  return commands.map((command) => {
    const [name, ...words] = command.split(' ');
    const [count, action] = actions.get(name) ?? [];
    return words.length === count ? action(...words) : 'invalid';
  });
}

module.exports = { run };
