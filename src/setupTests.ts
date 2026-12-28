import { randomUUID, webcrypto } from 'crypto';
import { TextDecoder, TextEncoder } from 'util';

import '@testing-library/jest-dom';

// React Router uses the Encoding API, which CRA's jsdom does not expose.
if (!globalThis.TextEncoder) {
  Object.defineProperty(globalThis, 'TextEncoder', {
    configurable: true,
    value: TextEncoder,
  });
}

if (!globalThis.TextDecoder) {
  Object.defineProperty(globalThis, 'TextDecoder', {
    configurable: true,
    value: TextDecoder,
  });
}

// The current jsdom version does not provide all browser Web Crypto APIs.
// Use Node's real implementation so IDs remain unique in integration tests.
if (!globalThis.crypto) {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: webcrypto,
  });
}

if (!globalThis.crypto.randomUUID) {
  Object.defineProperty(globalThis.crypto, 'randomUUID', {
    configurable: true,
    value: randomUUID,
  });
}
