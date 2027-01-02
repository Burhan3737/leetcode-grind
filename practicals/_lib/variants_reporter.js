// Turns the events of node:test into one line of JSON: { id: { passed: [titles], failed: { title: message } } }.
// run_tests.js puts each version in a suite named by its id, and a suite is reported after the tests inside it.
module.exports = async function* (events) {
  const results = {};
  let current = { passed: [], failed: {} };
  for await (const { type, data } of events) {
    if (type !== 'test:pass' && type !== 'test:fail') continue;
    const error = data.details.error;
    if (data.details.type !== 'suite') {
      if (type === 'test:pass') current.passed.push(data.name);
      else current.failed[data.name] = (error.cause && error.cause.message) || error.message;
    }
    if (data.nesting === 0) {
      results[data.name] = current;
      current = { passed: [], failed: {} };
    }
  }
  yield JSON.stringify(results) + '\n';
};
