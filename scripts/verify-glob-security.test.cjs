const assert = require('node:assert/strict');
const {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  existsSync,
} = require('node:fs');
const { createRequire } = require('node:module');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');

const from = (name) => createRequire(require.resolve(`${name}/package.json`));

for (const consumer of ['rimraf', 'sucrase']) {
  test(`${consumer}: patched glob handles braces, ignore and cancellation`, async () => {
    const load = from(consumer);
    assert.equal(load('glob/package.json').version, '14.0.9');
    const { glob, globSync } = load('glob');
    const parent = mkdtempSync(join(tmpdir(), 'snorose-glob-'));
    const cwd = join(parent, 'root{7,8}');
    mkdirSync(cwd);
    writeFileSync(join(cwd, 'keep.txt'), 'keep');
    writeFileSync(join(cwd, 'skip.log'), 'skip');
    try {
      for (const windowsPathsNoEscape of [false, true]) {
        const options = {
          cwd,
          root: cwd,
          ignore: ['/skip.log'],
          windowsPathsNoEscape,
        };
        assert.deepEqual(globSync('*', options), ['keep.txt']);
        assert.deepEqual(await glob('*', options), ['keep.txt']);
      }
      assert.deepEqual((await glob('*.{txt,log}', { cwd })).sort(), [
        'keep.txt',
        'skip.log',
      ]);
      assert.throws(() =>
        globSync('*', {
          cwd,
          ignore: ['{a,b}'.repeat(14)],
          braceExpandMax: 10000,
        })
      );
      const controller = new AbortController();
      const reason = new Error('cancelled');
      controller.abort(reason);
      await assert.rejects(
        glob('**/*', { cwd, signal: controller.signal }),
        (error) => error === reason
      );
    } finally {
      rmSync(parent, { recursive: true, force: true });
    }
  });
}

test('rimraf removes only matching source maps with its patched glob', async () => {
  const { rimraf } = require('rimraf');
  const cwd = mkdtempSync(join(tmpdir(), 'snorose-rimraf-'));
  writeFileSync(join(cwd, 'app.js'), 'keep');
  writeFileSync(join(cwd, 'app.js.map'), 'remove');
  try {
    await rimraf('*.map', { glob: { cwd } });
    assert.equal(existsSync(join(cwd, 'app.js')), true);
    assert.equal(existsSync(join(cwd, 'app.js.map')), false);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test('Workbox still excludes source maps from its precache manifest', async () => {
  const { getManifest } = require('workbox-build');
  const glob = from('workbox-build')('glob');
  assert.equal(typeof glob, 'function');
  const cwd = mkdtempSync(join(tmpdir(), 'snorose-workbox-'));
  writeFileSync(join(cwd, 'app.js'), 'keep');
  writeFileSync(join(cwd, 'app.js.map'), 'exclude');
  try {
    const { manifestEntries, warnings } = await getManifest({
      globDirectory: cwd,
      globPatterns: ['**/*'],
      globIgnores: ['**/*.map'],
    });
    assert.deepEqual(warnings, []);
    assert.deepEqual(
      manifestEntries.map(({ url }) => url),
      ['app.js']
    );
    const files = await new Promise((resolve, reject) => {
      glob('**/*', { cwd, ignore: ['**/*.map'] }, (error, matches) =>
        error ? reject(error) : resolve(matches)
      );
    });
    assert.deepEqual(files, ['app.js']);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
