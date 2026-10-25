// Source of truth: SCRIPTS/githubactions. Generated copies are overwritten.
// GitHub Actions only: protocol and catalog checks without external data requests.
import assert from 'node:assert/strict';
const sdk = '/usr/local/lib/node_modules/supergateway/node_modules/@modelcontextprotocol/sdk/dist/esm';
const { Client } = await import(`${sdk}/client/index.js`);
const { StreamableHTTPClientTransport } = await import(`${sdk}/client/streamableHttp.js`);
for (let attempt = 0; attempt < 2; attempt++) {
  const client = new Client({ name: 'fin-data-http-smoke', version: '1' });
  const transport = new StreamableHTTPClientTransport(new URL('http://127.0.0.1:8000/mcp'));
  try {
    await client.connect(transport);
    assert(transport.sessionId, 'Stateful MCP session ID is required');
    const { tools } = await client.listTools();
    assert(tools.length >= 80, 'Public providers must be available without keys');
    assert.equal(new Set(tools.map(t => t.name)).size, tools.length);
    for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true);
    assert(tools.some(t => t.name === 'yahoo_quote'));
    assert(tools.some(t => t.name === 'fx_latest_rates'));
    assert(!tools.some(t => t.name === 'fred_series_observations'));
    const { contents } = await client.readResource({ uri: 'fin-data://catalog' });
    const catalog = JSON.parse(contents[0].text);
    assert.equal(catalog.registeredToolCount, tools.length);
    assert.equal(catalog.providers.find(p => p.keyEnv === 'FRED_API_KEY').enabled, false);
    console.log(`${tools.length} read-only tools; ${catalog.enabledProviderCount} enabled providers`);
    await transport.terminateSession();
  } finally {
    await client.close();
  }
}
