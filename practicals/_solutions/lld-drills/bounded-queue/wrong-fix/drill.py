"""Bounded queue: the queue knows who waits. Producers only wait when it is full and consumers only when it is empty, so
never both at the same time."""
from collections import deque


class BoundedQueue:
    def __init__(self, size):
        self._size = size
        self.items = deque()
        self.producers = deque()   # (person, item), the one who waits longest first
        self.consumers = deque()   # names, the one who waits longest first

    def put(self, person, item):
        """(True, consumer) when it goes straight to someone, (True, None) when it is added, (False, None) when it waits."""
        if self.consumers:
            return True, self.consumers.popleft()
        if len(self.items) < self._size:
            self.items.append(item)
            return True, None
        self.producers.append((person, item))
        return False, None

    def take(self, person):
        """(item, producer) where producer is the one who can go on now, or (None, None) when the consumer waits."""
        if not self.items:
            self.consumers.append(person)
            return None, None
        item = self.items.popleft()
        producer = self.producers.pop() if self.producers else None   # naive: the one who came last
        if producer:   # at once, so nobody else can get the free place first
            self.items.append(producer[1])
        return item, producer

    def waiting(self):
        return [person for person, _ in self.producers] + list(self.consumers)


def run(commands):
    queue = None

    def size(n):
        nonlocal queue
        queue = BoundedQueue(int(n))
        return 'ok'

    def put(person, item):
        done, consumer = queue.put(person, item)
        if consumer is not None:
            return f'given to {consumer}'
        return 'added' if done else 'waits'

    def take(person):
        item, producer = queue.take(person)
        if item is None:
            return 'waits'
        return f'got {item}' + (f', {producer[0]} adds {producer[1]}' if producer else '')

    def show():
        return f'items {", ".join(queue.items) or "none"}; waiting {", ".join(queue.waiting()) or "none"}'

    # for each command: how many words follow, and what to do with them
    actions = {'size': (1, size), 'put': (2, put), 'take': (1, take), 'show': (0, show)}

    def answer(command):
        name, *words = command.split(' ')
        count, action = actions.get(name, (None, None))
        return action(*words) if len(words) == count else 'invalid'
    return [answer(command) for command in commands]
