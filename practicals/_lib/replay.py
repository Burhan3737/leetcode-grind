"""The tests of a drill whose one function, run(commands), returns one string for each command. See replay.js."""
import importlib
import json
import os
import re
import unittest

from test_tools import same

__unittest = True   # unittest leaves this file out of the traceback


def readme_example(file):
    with open(file, encoding='utf-8') as f:
        blocks = re.split(r'^```.*$', f.read(), flags=re.M)[1::2]
    example = next(block for block in blocks if ' -> ' in block)
    return [re.split(r' +-> ', line) for line in example.strip().split('\n')]


def check(run, steps):
    commands = [command for command, _ in steps]
    got = run(list(commands))
    same(isinstance(got, list), True, 'run() returns a list')
    for i, (command, expected) in enumerate(steps):
        before = f' (after: {" | ".join(commands[:i])})' if i else ''
        same(got[i] if i < len(got) else None, expected, f'command {i + 1} of {len(steps)}: {command}{before}')
    same(len(got), len(steps), 'the number of strings that run() returns')


def replay_tests(test_file):
    """The test class for one drill: Drill = replay_tests(__file__)"""
    run = importlib.import_module('drill').run
    folder = os.path.dirname(test_file)
    example = readme_example(os.path.join(folder, '..', 'README.md'))
    with open(os.path.join(folder, 'cases.json'), encoding='utf-8') as f:
        cases = json.load(f)
    tests = {'the example in the README': [example], **{title: [steps] for title, steps in cases.items()},
             'every call of run starts with nothing saved': [example, example]}

    def method(title, runs):
        def test(self):
            for steps in runs:
                check(run, steps)
        test.__doc__ = title
        return test
    # unittest sorts tests by name, so the number keeps them in the order of the file
    return type('Drill', (unittest.TestCase,), {f'test_{i:02}': method(title, runs) for i, (title, runs) in enumerate(tests.items(), 1)})
