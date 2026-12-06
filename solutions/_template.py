# LC {{LC}}: {{SLUG}}
# {{URL}}
#
# ---- BEFORE CODING (write these lines first, out loud) -----------------------
# Restate:      (the problem in one sentence, in your own words)
# Inputs/edge:  (empty? one element? negatives? duplicates? sorted? size limits?)
# Brute force:  (idea)                                  Time O(?)  Space O(?)
# Better:       (pattern + the key insight)             Time O(?)  Space O(?)
# ------------------------------------------------------------------------------
from collections import deque
import heapq
from math import inf


def solve(inp):
    pass  # your code


# ---- TESTS: write the examples + at least 2 edge cases BEFORE you submit ----
if __name__ == "__main__":
    cases = [
        # (input, expected),
    ]
    for c in cases:
        inp = c[0]
        expected = c[1]
        got = solve(inp)
        assert got == expected, f"failed on {inp!r}: got {got!r}, expected {expected!r}"
    print(f"{len(cases)} cases passed")
