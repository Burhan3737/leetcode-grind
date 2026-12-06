# P2: In-memory database. Your solution (Python). See README.md.
# Run the tests: python practicals/p2-inmemory-db/test.py [maxLevel]


class InMemoryDB:
    def __init__(self):
        pass  # your state here

    # Level 1
    def set(self, timestamp, key, field, value): raise NotImplementedError
    def get(self, timestamp, key, field): raise NotImplementedError
    def delete(self, timestamp, key, field): raise NotImplementedError

    # Level 2
    def scan(self, timestamp, key): raise NotImplementedError
    def scan_by_prefix(self, timestamp, key, prefix): raise NotImplementedError

    # Level 3
    def set_with_ttl(self, timestamp, key, field, value, ttl): raise NotImplementedError

    # Level 4
    def backup(self, timestamp): raise NotImplementedError
    def restore(self, timestamp, timestamp_to_restore): raise NotImplementedError
