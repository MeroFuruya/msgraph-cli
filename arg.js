function mergeValues(values, newValue) {
  if (values === undefined) return newValue;
  if (!Array.isArray(values)) return [values, newValue];
  return [...values, newValue];
}

/**
 * @param {string[]} argsArray
 * @return {{ namedArguments: Record<string, any>, positionalArguments: string[] }}
 */
function parseArguments(argsArray) {
  /** @type {string[]} */
  const positionalArguments = [];
  /** @type {Record<string, string | boolean | string[]>} */
  const namedArguments = {}

  /** @type {string | undefined} */
  let currentName = undefined;
  for (const [index, argument] of argsArray.entries()) {
    if (argument === '--') {
      const remainingArguments = argsArray.slice(index + 1);
      positionalArguments.push(remainingArguments.join(' '));
      break;
    }

    if (argument.startsWith('--') && argument.length > 2) {
      // store the previous name if there is one
      if (currentName !== undefined)
        namedArguments[currentName] = mergeValues(namedArguments[currentName], true);

      currentName = argument.slice(2);
      continue;
    }

    if (argument.startsWith('-') && argument.length >= 2) {
      // store the previous name if there is one
      if (currentName !== undefined) 
        namedArguments[currentName] = mergeValues(namedArguments[currentName], true);
      for (const name of argument.slice(1, -1)) {
        namedArguments[name] = mergeValues(namedArguments[name], true);
      }
      currentName = argument.slice(-1);
      continue;
    }

    if (currentName !== undefined) {
      namedArguments[currentName] = mergeValues(namedArguments[currentName], argument);
      currentName = undefined;
      continue;
    }

    positionalArguments.push(argument);
  }

  if (currentName !== undefined)
    namedArguments[currentName] = mergeValues(namedArguments[currentName], true);

  return { namedArguments, positionalArguments };
}

/**
 * @param {Record<string, any>} namedArguments
 * @param {string | string[]} names
 */
function getNamedArgumentValue(namedArguments, names) {
  if (typeof names === 'string')
    names = [names];

  for (const name of names) {
    if (name in namedArguments)
      return namedArguments[name];
  }

  return undefined;
}

module.exports = {
  parseArguments,
  getNamedArgumentValue,
}
