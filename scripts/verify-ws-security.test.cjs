const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createRequire } = require('node:module');
const { test } = require('node:test');

for (const [consumer, version] of [
  ['jsdom', '7.5.14'],
  ['webpack-dev-server', '8.23.0'],
  ['@storybook/core', '8.23.0'],
]) {
  const load = createRequire(require.resolve(consumer));
  const WebSocket = load('ws');
  const Server = WebSocket.WebSocketServer || WebSocket.Server;

  async function setup(t, options = {}) {
    assert.equal(load('ws/package.json').version, version);
    const server = new Server({ host: '127.0.0.1', port: 0, ...options });
    const clients = new Set();
    t.after(async () => {
      for (const client of clients) client.terminate();
      for (const client of server.clients) client.terminate();
      await new Promise((resolve) => server.close(resolve));
    });
    await once(server, 'listening');
    async function connect() {
      const connected = once(server, 'connection');
      const client = new WebSocket(`ws://127.0.0.1:${server.address().port}`);
      clients.add(client);
      await once(client, 'open');
      const [peer] = await connected;
      return { client, peer };
    }
    return { connect };
  }

  test(
    `${consumer}: connection, ping/pong and reconnection`,
    { timeout: 10000 },
    async (t) => {
      const { connect } = await setup(t);
      for (let attempt = 0; attempt < 2; attempt++) {
        const { client, peer } = await connect();
        peer.on('message', (data) => peer.send(data.toString()));
        const message = once(client, 'message');
        client.send(`reload-${attempt}`);
        assert.equal((await message)[0].toString(), `reload-${attempt}`);
        const pong = once(client, 'pong');
        client.ping('heartbeat');
        assert.equal((await pong)[0].toString(), 'heartbeat');
        const closed = once(client, 'close');
        client.close();
        assert.equal((await closed)[0], 1005);
      }
    }
  );

  test(
    `${consumer}: pending automatic pongs are bounded by default`,
    { timeout: 10000 },
    async (t) => {
      const { connect } = await setup(t);
      const { client, peer } = await connect();
      // Hold send callbacks to model a peer that stops reading, without flooding memory.
      const callbacks = [];
      peer.pong = (_data, _mask, callback) => callbacks.push(callback);
      const closed = once(client, 'close');
      for (let i = 0; i < 60; i++)
        peer._receiver.emit('ping', Buffer.from('ping'));
      assert.equal(peer.readyState, WebSocket.OPEN);
      assert.equal(callbacks.length, 60);
      // Completing a write makes room for another automatic response.
      callbacks.shift()();
      peer._receiver.emit('ping', Buffer.from('ping'));
      assert.equal(peer.readyState, WebSocket.OPEN);
      assert.equal(callbacks.length, 60);
      peer._receiver.emit('ping', Buffer.from('overflow'));
      assert.notEqual(peer.readyState, WebSocket.OPEN);
      assert.equal(callbacks.length, 60);
      assert.equal((await closed)[0], 1006);
    }
  );
}
