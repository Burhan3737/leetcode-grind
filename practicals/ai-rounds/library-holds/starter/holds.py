"""Who is waiting for which book. The rules are in README.md."""


def is_active(hold, today):
    """Does this hold count on this day?"""
    return hold['placed'] <= today and hold['until'] > today


def active_holds(holds, book, today):
    """The active holds for one book, in the same order as in the list."""
    return [hold for hold in holds if hold['book'] == book and is_active(hold, today)]


def next_in_line(holds, book, today):
    """The hold that is first in line for a book, or None."""
    raise NotImplementedError('next_in_line is not written yet')


def place_in_line(holds, hold_id, today):
    """The place of a hold in the line for its book: 1 is first. None when the hold is not in line."""
    raise NotImplementedError('place_in_line is not written yet')


def next_for_branch(holds, book, branch, today):
    """The hold that gets a copy of a book that came back at this branch, or None."""
    raise NotImplementedError('next_for_branch is not written yet')


def hand_out(holds, returns):
    """For every returned copy { day, book, branch }, the id of the hold that gets it, or None."""
    raise NotImplementedError('hand_out is not written yet')
