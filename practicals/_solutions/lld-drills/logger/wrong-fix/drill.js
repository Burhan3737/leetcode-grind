// Logger: a target decides what it takes, the logger only passes messages on.

const LEVELS = ['debug', 'info', 'warn', 'error'];   // from low to high

class Target {
  constructor(name) {
    this.name = name;
    this.level = null;
  }
  takes(level) {
    return LEVELS.indexOf(level) >= LEVELS.indexOf(this.level);
  }
}

class Logger {
  #targets = new Map();   // keeps the order in which they were added
  #all = [];              // naive: one list for everyone, filtered when it is shown

  setTarget(name, level) {
    if (!this.#targets.has(name)) this.#targets.set(name, new Target(name));
    this.#targets.get(name).level = level;
  }
  // the names of the targets that take the message
  log(level, text) {
    this.#all.push({ level, text });
    return [...this.#targets.values()].filter((target) => target.takes(level)).map((target) => target.name);
  }
  // undefined when there is no such target
  messages(name) {
    const target = this.#targets.get(name);
    return target && this.#all.filter(({ level }) => target.takes(level)).map(({ level, text }) => `${level} ${text}`);
  }
}

function run(commands) {
  const logger = new Logger();
  const actions = {
    target(words) {
      const [name, level] = words;
      if (words.length !== 2 || !LEVELS.includes(level)) return 'invalid';
      logger.setTarget(name, level);
      return 'ok';
    },
    log([level, ...text]) {
      if (!text.length || !LEVELS.includes(level)) return 'invalid';
      return `sent to ${logger.log(level, text.join(' ')).join(', ') || 'nobody'}`;
    },
    show(words) {
      if (words.length !== 1) return 'invalid';
      const messages = logger.messages(words[0]);
      return messages ? messages.join('; ') || 'empty' : 'no target';
    },
  };
  return commands.map((command) => {
    const [name, ...words] = command.split(' ');
    return Object.hasOwn(actions, name) ? actions[name](words) : 'invalid';
  });
}

module.exports = { run };
