const path = require('path');
const fs = require('node:fs');
const evalSourceMapMiddleware = require('react-dev-utils/evalSourceMapMiddleware');
const noopServiceWorkerMiddleware = require('react-dev-utils/noopServiceWorkerMiddleware');
const redirectServedPath = require('react-dev-utils/redirectServedPathMiddleware');

const axiosPackageRoot = path.dirname(require.resolve('axios/package.json'));

module.exports = {
  devServer(config) {
    const paths = require('react-scripts/config/paths');
    const {
      https,
      onBeforeSetupMiddleware,
      onAfterSetupMiddleware,
      ...options
    } = config;

    const server = https === true ? 'https' : https || 'http';

    return {
      ...options,
      // CRA defaults to accepting every host when there is no proxy.
      allowedHosts:
        options.allowedHosts === 'all' &&
        process.env.DANGEROUSLY_DISABLE_HOST_CHECK !== 'true'
          ? 'auto'
          : options.allowedHosts,
      server:
        typeof server === 'string'
          ? server
          : { type: 'https', options: server },
      setupMiddlewares(middlewares, server) {
        server.app.use(evalSourceMapMiddleware(server));
        if (fs.existsSync(paths.proxySetup)) {
          require(paths.proxySetup)(server.app);
        }

        // Preserve CRA's position after the built-in proxy and static handlers.
        middlewares.push(
          redirectServedPath(paths.publicUrlOrPath),
          noopServiceWorkerMiddleware(paths.publicUrlOrPath)
        );
        return middlewares;
      },
    };
  },
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  jest: {
    configure: {
      setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^axios$': path.join(axiosPackageRoot, 'dist/node/axios.cjs'),
        // CRA의 jest 27은 package.json "exports"를 읽지 못해 Tiptap 하위 경로(@tiptap/pm/*, @tiptap/core/jsx-runtime)가 ESM·TS 원본으로 잡히므로 빌드된 CommonJS 파일로 연결한다.
        '^@tiptap/pm/(.*)$':
          '<rootDir>/node_modules/@tiptap/pm/dist/$1/index.cjs',
        '^@tiptap/core/jsx-runtime$':
          '<rootDir>/node_modules/@tiptap/core/jsx-runtime/index.cjs',
      },
    },
  },
};
