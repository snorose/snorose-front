const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs');
const { createRequire } = require('node:module');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { test } = require('node:test');
const postcss = require('postcss');

test('all installed PostCSS paths use the patched version', () => {
  const { packages } = require('../package-lock.json');
  const versions = Object.entries(packages)
    .filter(([name]) => name.endsWith('/postcss'))
    .map(([, { version }]) => version);
  assert.ok(versions.length);
  assert.ok(versions.every((version) => version === '8.5.28'));
  for (const name of ['styled-components', 'resolve-url-loader']) {
    const load = createRequire(require.resolve(`${name}/package.json`));
    assert.equal(load('postcss/package.json').version, '8.5.28');
  }
});

test('untrusted external sourcemaps do not disclose out-of-tree content', async () => {
  const root = mkdtempSync(join(tmpdir(), 'snorose-postcss-'));
  const input = join(root, 'styles');
  mkdirSync(input);
  const secret = join(root, 'private.map');
  writeFileSync(
    secret,
    JSON.stringify({
      version: 3,
      sources: ['private.scss'],
      names: [],
      mappings: 'AAAA',
      sourcesContent: ['PRIVATE_MAP_SENTINEL'],
    })
  );
  try {
    for (const from of [undefined, join(input, 'input.css')]) {
      for (const annotation of [secret, '../private.map']) {
        const result = await postcss([]).process(
          `a { color: red }\n/*# sourceMappingURL=${annotation} */`,
          { from, map: { inline: false } }
        );
        assert.ok(
          !JSON.stringify(result.map?.toJSON()).includes('PRIVATE_MAP_SENTINEL')
        );
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('resolve-url-loader preserves source maps and rebases Sass output asset URLs', async () => {
  const loader = require('resolve-url-loader');
  const load = createRequire(
    require.resolve('resolve-url-loader/package.json')
  );
  const { SourceMapGenerator, SourceMapConsumer } = load('source-map');
  const root = mkdtempSync(join(tmpdir(), 'snorose-css-url-'));
  const partial = join(root, 'partials', '_card.scss');
  const resource = join(root, 'main.scss');
  mkdirSync(join(root, 'partials'));
  writeFileSync(join(root, 'partials', 'icon.svg'), '<svg/>');
  const css = '.card { background: url("./icon.svg?theme=dark#icon"); }';
  writeFileSync(partial, css);
  writeFileSync(resource, '@use "partials/card";');
  const map = new SourceMapGenerator({ file: resource });
  map.addMapping({
    generated: { line: 1, column: 0 },
    original: { line: 1, column: 0 },
    source: partial,
  });
  map.setSourceContent(partial, css);
  try {
    for (const sourceMap of [true, false]) {
      const result = await new Promise((accept, reject) => {
        loader.call(
          {
            context: root,
            rootContext: root,
            options: { context: root },
            resourcePath: resource,
            sourceMap,
            fs: require('node:fs'),
            getOptions: () => ({ sourceMap }),
            cacheable() {},
            addDependency() {},
            emitWarning: (warning) => reject(warning),
            emitError: (error) => reject(error),
            async: () => (error, content, outputMap) =>
              error ? reject(error) : accept({ content, outputMap }),
          },
          css,
          map.toJSON()
        );
      });
      assert.match(result.content, /partials\/icon\.svg\?theme=dark#icon/);
      if (sourceMap) {
        assert.equal(result.outputMap.version, 3);
        const consumer = new SourceMapConsumer(result.outputMap);
        const original = consumer.originalPositionFor({ line: 1, column: 0 });
        assert.equal(resolve(root, original.source), partial);
        assert.ok(result.outputMap.sourcesContent.includes(css));
      } else {
        assert.equal(result.outputMap, undefined);
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('styled-components still renders nested calendar-style rules', () => {
  const React = require('react');
  const { renderToString } = require('react-dom/server');
  const { default: styled, ServerStyleSheet } = require('styled-components');
  const Calendar = styled.div`
    .react-calendar__tile {
      color: #ffffff;
    }
    .react-calendar__tile--active {
      background: rgba(255, 255, 255, 0.1);
    }
  `;
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(React.createElement(Calendar))
    );
    assert.match(html, /class=/);
    const styles = sheet.getStyleTags();
    assert.match(styles, /\.react-calendar__tile\{color:#ffffff;/);
    assert.match(
      styles,
      /\.react-calendar__tile--active\{background:rgba\(255, 255, 255, 0.1\)/
    );
  } finally {
    sheet.seal();
  }
});
