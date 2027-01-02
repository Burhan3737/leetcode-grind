"""Who is waiting for which book. The rules are in README.md."""


def is_active(hold, today):
    """Does this hold count on this day?"""
    return hold['placed'] <= today <= hold['until']


def active_holds(holds, book, today):
    """The active holds for one book, in the same order as in the list."""
    return [hold for hold in holds if hold['book'] == book and is_active(hold, today)]


def line_key(hold):
    return hold['placed'], hold['id']


def next_in_line(holds, book, today):
    """The hold that is first in line for a book, or None."""
    return min(active_holds(holds, book, today), key=line_key, default=None)


def place_in_line(holds, hold_id, today):
    """The place of a hold in the line for its book: 1 is first. None when the hold is not in line."""
    hold = next((h for h in holds if h['id'] == hold_id), None)
    if hold is None or not is_active(hold, today):
        return None
    return sum(line_key(h) <= line_key(hold) for h in active_holds(holds, hold['book'], today))


def next_for_branch(holds, book, branch, today):
    """The hold that gets a copy of a book that came back at this branch, or None."""
    here = [hold for hold in holds if hold['branch'] == branch]
    # a sent copy arrives tomorrow
    there = [hold for hold in holds if hold['branch'] != branch and is_active(hold, today + 1)]
    return next_in_line(here, book, today) or next_in_line(there, book, today)


OTHER = {'North': 'South', 'South': 'North'}


def hand_out(holds, returns):
    """For every returned copy { day, book, branch }, the id of the hold that gets it, or None."""
    # One line per book and branch. 'here' and 'sent' are how far we are in it, for a copy that came back at this branch and
    # for a copy that is sent to it. They only move forward: a hold that is too late today is also too late tomorrow.
    lines = {}
    for hold in sorted(holds, key=line_key):
        line = lines.setdefault((hold['branch'], hold['book']), {'holds': [], 'here': 0, 'sent': 0})
        line['holds'].append(hold)

    served = set()

    def take(key, position, today, pickup_day):
        line = lines.get(key)
        while line and line[position] < len(line['holds']):
            hold = line['holds'][line[position]]
            if hold['placed'] > today:   # and so are all the holds after it
                return None
            line[position] += 1
            if hold['until'] >= pickup_day and hold['id'] not in served:
                served.add(hold['id'])
                return hold['id']
        return None

    result = []
    for returned in returns:
        day, book, branch = returned['day'], returned['book'], returned['branch']
        hold_id = take((branch, book), 'here', day, day)
        if hold_id is None:
            hold_id = take((OTHER[branch], book), 'sent', day, day + 1)
        result.append(hold_id)
    return result
