const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { transformSync } = require('@babel/core');

test('all SVGO installations meet their release-line patch threshold', () => {
  const { packages } = require('../package-lock.json');
  const versions = Object.entries(packages)
    .filter(([name]) => name.endsWith('/svgo'))
    .map(([, { version }]) => version);
  assert.ok(versions.length);
  assert.ok(versions.every((version) => ['2.8.4', '3.3.5'].includes(version)));
  const cra = createRequire(require.resolve('react-scripts/package.json'));
  assert.equal(cra.resolve('@svgr/webpack'), require.resolve('@svgr/webpack'));
});

for (const consumer of ['@svgr/plugin-svgo', 'postcss-svgo']) {
  test(`${consumer}: opt-in script removal rejects executable SVG content`, () => {
    const load = createRequire(require.resolve(consumer));
    const { optimize } = load('svgo');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:s="http://www.w3.org/2000/svg" viewBox="0 0 10 10">
      <script>alert(1)</script>
      <rect width="10" height="10" onclick="alert(1)"/>
      <s:a href="java&#9;script:alert(1)"><text>link</text></s:a>
      <foreignObject width="10" height="10"><div xmlns="http://www.w3.org/1999/xhtml"><script>alert(1)</script><img src="x" onerror="alert(1)"/><a href="javascript:alert(1)">html</a></div></foreignObject>
    </svg>`;
    const { data } = optimize(svg, { plugins: ['removeScriptElement'] });
    assert.doesNotMatch(
      data,
      /<script|onclick|onerror|alert\(1\)|java(?:script|&#9;script):/i
    );
    assert.match(data, /viewBox="0 0 10 10"/);
    assert.match(data, /<rect/);
  });
}

test('CRA SVG loader preserves file URLs, ReactComponent, viewBox and title props', async () => {
  // Read the real CRA rule rather than duplicating its loader options.
  process.env.NODE_ENV = 'production';
  const config = require('react-scripts/config/webpack.config')('production');
  const oneOf = config.module.rules.find((rule) => rule.oneOf).oneOf;
  const rule = oneOf.find(
    (rule) => rule.test instanceof RegExp && rule.test.test('fixture.svg')
  );
  const entry = rule.use.find((entry) => entry.loader.includes('@svgr'));
  const loader = require(entry.loader);
  assert.equal(entry.options.svgo, false);
  const files = [
    'src/assets/images/bannerError.svg',
    'src/assets/images/ic-multi-cloud-logo-reindeer.svg',
    'src/feature/my/component/CircleProfile/assets/il-profile-santa.svg',
  ];
  for (const file of files) {
    const resourcePath = path.resolve(file);
    const code = await new Promise((resolve, reject) => {
      loader.call(
        {
          resourcePath,
          fs,
          cacheable() {},
          getOptions: () => entry.options,
          async: () => (error, result) =>
            error ? reject(error) : resolve(result),
        },
        'export default "static/media/fixture.svg";'
      );
    });
    const compiled = transformSync(code, {
      babelrc: false,
      configFile: false,
      plugins: ['@babel/plugin-transform-modules-commonjs'],
    }).code;
    const module = { exports: {} };
    vm.runInNewContext(compiled, { module, exports: module.exports, require });
    assert.equal(module.exports.default, 'static/media/fixture.svg');
    const html = renderToStaticMarkup(
      React.createElement(module.exports.ReactComponent, {
        title: 'SVG fixture',
        titleId: 'fixture-title',
        'data-testid': 'fixture',
      })
    );
    assert.match(html, /<svg/);
    assert.match(html, /<title id="fixture-title">SVG fixture<\/title>/);
    assert.match(html, /data-testid="fixture"/);
    const viewBox = fs
      .readFileSync(resourcePath, 'utf8')
      .match(/viewBox="([^"]+)"/);
    if (viewBox) assert.ok(html.includes(`viewBox="${viewBox[1]}"`));
    assert.match(html, /<path|<rect|<circle/);
  }
});
