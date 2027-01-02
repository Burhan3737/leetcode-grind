"""Runs unittest files in this one process. runner.js passes the files as arguments.

variants.js sends a list of { id, work, files } on stdin instead, to try the same tests on several versions of the code.
"""
import importlib.util
import json
import os
import sys
import unittest


def folders(work, files):
    """Where imports are looked up: the code under test first, then the files that the tests share."""
    return list(dict.fromkeys([work, *map(os.path.dirname, files)]))


def load(work, files):
    sys.path[:0] = folders(work, files)
    suite = unittest.TestSuite()
    for i, file in enumerate(files):
        spec = importlib.util.spec_from_file_location(f'test_file_{i}', file)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        suite.addTests(unittest.defaultTestLoader.loadTestsFromModule(module))
    return suite


def unload(work, files):
    """Forget the modules of one version, so that the next version is really imported."""
    used = folders(work, files)
    del sys.path[:len(used)]
    inside = tuple(os.path.abspath(folder) + os.sep for folder in used)
    for name, module in list(sys.modules.items()):
        if os.path.abspath(getattr(module, '__file__', None) or '').startswith(inside):
            del sys.modules[name]


class Collect(unittest.TestResult):
    def __init__(self):
        super().__init__()
        self.passed, self.failed = [], {}

    def addSuccess(self, test):
        self.passed.append(test.shortDescription() or test.id())

    def addFailure(self, test, err):
        self.failed[test.shortDescription() or test.id()] = str(err[1])

    addError = addFailure


def run_variants(jobs):
    results = {}
    for job in jobs:
        os.environ['WORK_DIR'] = job['work']
        result = Collect()
        load(job['work'], job['files']).run(result)
        unload(job['work'], job['files'])
        results[job['id']] = {'passed': result.passed, 'failed': result.failed}
    return results


if __name__ == '__main__':
    if len(sys.argv) > 1:
        result = unittest.TextTestRunner(verbosity=2).run(load(os.environ['WORK_DIR'], sys.argv[1:]))
        sys.exit(0 if result.wasSuccessful() else 1)
    print(json.dumps(run_variants(json.load(sys.stdin))))
