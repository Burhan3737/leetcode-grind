"""Lost update: a record is the only place that compares versions, so no change can go around the check."""
from collections import defaultdict


class Conflict(Exception):
    pass


class VersionedRecord:
    def __init__(self):
        self.version = 0
        self.value = None   # None: no value, so never written or deleted

    def change(self, based_on, value):
        """Checks the version and changes the value in one step. With threads, this method is what needs the lock."""
        if based_on != self.version:
            raise Conflict
        self.value = value
        self.version += 1


def read(record):
    return f'{"none" if record.value is None else record.value} v{record.version}'


def write(record, version, value):
    record.change(int(version), value)
    return f'saved v{record.version}'


def delete(record, version):
    if int(version) == record.version and record.value is None:
        return f'none v{record.version}'
    record.change(int(version), None)
    return f'deleted v{record.version}'


# for each command: how many words follow, and what to do with them (the first word, the key, becomes its record)
ACTIONS = {'read': (1, read), 'write': (3, write), 'delete': (2, delete)}


def run(commands):
    store = defaultdict(VersionedRecord)   # a deleted record stays here, because its version goes on

    def answer(command):
        name, *words = command.split(' ')
        count, action = ACTIONS.get(name, (None, None))
        if len(words) != count:
            return 'invalid'
        record = store[words[0]]
        try:
            return action(record, *words[1:])
        except Conflict:
            return f'conflict v{record.version}'
    return [answer(command) for command in commands]
