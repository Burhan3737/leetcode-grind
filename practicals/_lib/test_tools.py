"""Helper for the Python tests of the exercises: from test_tools import same"""

__unittest = True   # unittest leaves this file out of the traceback, so it ends at the line of the test


def difference(got, expected, where=''):
    """The first place where two values differ, as lines to print. A long list is unreadable next to another long list."""
    short = len(repr(got)) + len(repr(expected)) < 200
    both = type(got) if type(got) is type(expected) else None
    size = ''
    if both in (list, tuple) and len(got) != len(expected):
        size = f' ({len(got)} instead of {len(expected)})'
    elif both in (list, tuple, dict) and not short:
        keys = list(dict.fromkeys([*expected, *got])) if both is dict else range(len(got))
        for key in keys:
            if both is dict and (key not in got or key not in expected):
                return (f'  at {where}[{key!r}]\n'
                        f'  expected: {repr(expected[key]) if key in expected else "nothing"}\n'
                        f'  got: {repr(got[key]) if key in got else "nothing"}')
            if got[key] != expected[key]:
                return difference(got[key], expected[key], f'{where}[{key!r}]')
    twins = '\n  They look the same, but == says that they differ.' if repr(got) == repr(expected) else ''
    return (f'  at {where}\n' if where else '') + f'  expected: {expected!r}\n  got{size}: {got!r}{twins}'


def same(got, expected, what):
    """Fails with what was checked, what was expected and what came back. Compares with ==."""
    if got != expected:
        raise AssertionError(f'{what}\n{difference(got, expected)}')
