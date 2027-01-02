"""Logger: a target decides what it takes, the logger only passes messages on."""

LEVELS = ['debug', 'info', 'warn', 'error']   # from low to high


class Target:
    def __init__(self, name):
        self.name = name
        self.level = None
        self.messages = []

    def offer(self, level, text):
        """True when this target takes the message."""
        if LEVELS.index(level) < LEVELS.index(self.level):
            return False
        self.messages.append(f'{level} {text}')
        return True


class Logger:
    def __init__(self):
        self._targets = {}   # keeps the order in which they were added

    def set_target(self, name, level):
        self._targets.setdefault(name, Target(name)).level = level

    def log(self, level, text):
        """The names of the targets that take the message."""
        return [target.name for target in self._targets.values() if target.offer(level, text)]

    def messages(self, name):
        """None when there is no such target."""
        target = self._targets.get(name)
        return target.messages if target else None


def run(commands):
    logger = Logger()

    def target(words):
        if len(words) != 2 or words[1] not in LEVELS:
            return 'invalid'
        logger.set_target(*words)
        return 'ok'

    def log(words):
        if len(words) < 2 or words[0] not in LEVELS:
            return 'invalid'
        names = logger.log(words[0], ' '.join(words[1:]))
        return 'sent to ' + (', '.join(names) or 'nobody')

    def show(words):
        if len(words) != 1:
            return 'invalid'
        messages = logger.messages(words[0])
        return 'no target' if messages is None else '; '.join(messages) or 'empty'

    actions = {'target': target, 'log': log, 'show': show}

    def answer(command):
        name, *words = command.split(' ')
        return actions[name](words) if name in actions else 'invalid'
    return [answer(command) for command in commands]
