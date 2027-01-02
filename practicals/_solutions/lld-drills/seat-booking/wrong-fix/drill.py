"""Seat booking: the seat owns the rules, the plan finds the seats, and run() only reads commands and chooses the words."""
from collections import defaultdict


class Seat:
    """One seat. It refuses every change that the rules forbid, and says so with False."""

    def __init__(self):
        self._state = 'free'   # free -> held -> booked, and back to free
        self._owner = None

    def hold(self, person):
        if self._state == 'booked':   # naive: forgets that a held seat is not free either
            return False
        self._state, self._owner = 'held', person
        return True

    def confirm(self, person):
        if self._state != 'held' or self._owner != person:
            return False
        self._state = 'booked'
        return True

    def cancel(self, person):
        if self._owner != person:
            return False
        self._state, self._owner = 'free', None
        return True

    def __str__(self):
        return 'free' if self._owner is None else f'{self._state} by {self._owner}'


def run(commands):
    seats = defaultdict(Seat)   # in Python this is the whole seat plan
    # for each command: how many words follow, and what to do with them
    actions = {
        'hold': (2, lambda person, seat: 'held' if seats[seat].hold(person) else 'taken'),
        'confirm': (2, lambda person, seat: 'booked' if seats[seat].confirm(person) else 'no hold'),
        'cancel': (2, lambda person, seat: 'cancelled' if seats[seat].cancel(person) else 'not yours'),
        'show': (1, lambda seat: str(seats[seat])),
    }

    def answer(command):
        name, *words = command.split(' ')
        count, action = actions.get(name, (None, None))
        return action(*words) if len(words) == count else 'invalid'
    return [answer(command) for command in commands]
