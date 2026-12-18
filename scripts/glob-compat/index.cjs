const { glob, globSync } = require('glob-modern');

function orderMatches(matches, options) {
  if (options.nosort) return matches;
  return matches.sort((left, right) => left.localeCompare(right, 'en'));
}

// CRA's transitive dependencies use only the Glob 7 callback and sync APIs.
function legacyGlob(pattern, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  options ??= {};
  glob(pattern, options).then(
    (matches) => callback(null, orderMatches(matches, options)),
    (error) => callback(error)
  );
}

legacyGlob.sync = (pattern, options = {}) =>
  orderMatches(globSync(pattern, options), options);

module.exports = legacyGlob;
