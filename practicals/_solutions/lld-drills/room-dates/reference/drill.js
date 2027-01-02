// Room dates: a stay knows when it overlaps another one, a room accepts or refuses, and the hotel gives out the numbers.

// The nights from `from` up to the one before `to`.
class Stay {
  constructor(from, to) {
    this.from = from;
    this.to = to;
  }
  // They do not overlap when one ends before the other starts, or on the same day. This is the opposite.
  overlaps(other) {
    return this.from < other.to && other.from < this.to;
  }
}

class Room {
  #stays = new Set();

  add(stay) {
    if ([...this.#stays].some((other) => stay.overlaps(other))) return false;
    this.#stays.add(stay);
    return true;
  }
  remove(stay) {
    this.#stays.delete(stay);
  }
  get stays() {
    return [...this.#stays].sort((a, b) => a.from - b.from);
  }
}

class Hotel {
  #rooms = new Map();
  #bookings = new Map();   // number -> how to undo the booking
  #lastNumber = 0;

  room(name) {
    if (!this.#rooms.has(name)) this.#rooms.set(name, new Room());
    return this.#rooms.get(name);
  }
  // the number of the booking, or null when the room is not free
  book(roomName, stay) {
    const room = this.room(roomName);
    if (!room.add(stay)) return null;
    this.#lastNumber += 1;
    this.#bookings.set(this.#lastNumber, { room, stay });
    return this.#lastNumber;
  }
  cancel(number) {
    const booking = this.#bookings.get(number);
    if (!booking) return false;
    booking.room.remove(booking.stay);
    return this.#bookings.delete(number);
  }
}

function run(commands) {
  const hotel = new Hotel();
  // for each command: how many words follow, and what to do with them
  const actions = new Map([
    ['book', [3, (room, from, to) => {
      const stay = new Stay(Number(from), Number(to));
      if (stay.from >= stay.to) return 'invalid';
      const number = hotel.book(room, stay);
      return number === null ? 'not free' : `booked ${number}`;
    }]],
    ['cancel', [1, (number) => (hotel.cancel(Number(number)) ? 'cancelled' : 'no booking')]],
    ['list', [1, (room) => hotel.room(room).stays.map((stay) => `${stay.from}-${stay.to}`).join(', ') || 'empty']],
  ]);
  return commands.map((command) => {
    const [name, ...words] = command.split(' ');
    const [count, action] = actions.get(name) ?? [];
    return words.length === count ? action(...words) : 'invalid';
  });
}

module.exports = { run };
