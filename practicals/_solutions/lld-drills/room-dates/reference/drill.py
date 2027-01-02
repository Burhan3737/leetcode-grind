"""Room dates: a stay knows when it overlaps another one, a room accepts or refuses, and the hotel gives out the numbers."""
from collections import defaultdict
from dataclasses import dataclass


@dataclass(frozen=True)
class Stay:
    """The nights from `start` up to the one before `end`."""
    start: int
    end: int

    def overlaps(self, other):
        # They do not overlap when one ends before the other starts, or on the same day. This is the opposite.
        return self.start < other.end and other.start < self.end


class Room:
    def __init__(self):
        self._stays = []

    def add(self, stay):
        if any(stay.overlaps(other) for other in self._stays):
            return False
        self._stays.append(stay)
        return True

    def remove(self, stay):
        self._stays.remove(stay)

    def stays(self):
        return sorted(self._stays, key=lambda stay: stay.start)


class Hotel:
    def __init__(self):
        self.rooms = defaultdict(Room)
        self._bookings = {}   # number -> how to undo the booking
        self._last_number = 0

    def book(self, room_name, stay):
        """The number of the booking, or None when the room is not free."""
        room = self.rooms[room_name]
        if not room.add(stay):
            return None
        self._last_number += 1
        self._bookings[self._last_number] = (room, stay)
        return self._last_number

    def cancel(self, number):
        if number not in self._bookings:
            return False
        room, stay = self._bookings.pop(number)
        room.remove(stay)
        return True


def run(commands):
    hotel = Hotel()

    def book(room, start, end):
        stay = Stay(int(start), int(end))
        if stay.start >= stay.end:
            return 'invalid'
        number = hotel.book(room, stay)
        return 'not free' if number is None else f'booked {number}'

    # for each command: how many words follow, and what to do with them
    actions = {
        'book': (3, book),
        'cancel': (1, lambda number: 'cancelled' if hotel.cancel(int(number)) else 'no booking'),
        'list': (1, lambda room: ', '.join(f'{stay.start}-{stay.end}' for stay in hotel.rooms[room].stays()) or 'empty'),
    }

    def answer(command):
        name, *words = command.split(' ')
        count, action = actions.get(name, (None, None))
        return action(*words) if len(words) == count else 'invalid'
    return [answer(command) for command in commands]
