// Logger: a target decides what it takes, the logger only passes messages on.

const LEVELS = ['debug', 'info', 'warn', 'error'];   // from low to high

class Target {
  constructor(name) {
    this.name = name;
    this.level = null;
    this.messages = [];
  }
  // true when this target takes the message
  offer(level, text) {
    if (LEVELS.indexOf(level) < LEVELS.indexOf(this.level)) return false;
    this.messages.push(`${level} ${text}`);
    return true;
  }
}

class Logger {
  #targets = new Map();   // keeps the order in which they were added

  setTarget(name, level) {
    if (!this.#targets.has(name)) this.#targets.set(name, new Target(name));
    this.#targets.get(name).level = level;
  }
  // the names of the targets that take the message
  log(level, text) {
    return [...this.#targets.values()].filter((target) => target.offer(level, text)).map((target) => target.name);
  }
  // undefined when there is no such target
  messages(name) {
    return this.#targets.get(name)?.messages;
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
