# Financial Data MCP over HTTP

Private deployment packaging for [CohenD/fin-data-mcp](https://github.com/CohenD/fin-data-mcp), built on the original `supercorp/supergateway:4.1.0` image. Supergateway translates the upstream stdio protocol to stateful MCP Streamable HTTP on **port 8000**, path **`/mcp`**. Node.js is updated to **26.12.1**.

The server provides read-only financial data: equities, options, foreign exchange, cryptocurrency, macroeconomic indicators, SEC filings, prediction markets and other public datasets. Upstream documents 83 tools without API keys. Optional provider keys enable additional tools; their availability and limits depend on the data provider.

## Runtime

- MCP: `http://fin-data-mcp:8000/mcp` inside the container network.
- Health: `http://fin-data-mcp:8000/health`.
- No database, persistent volume, account store or saved market-data files.
- The upstream cache and MCP sessions live in memory and are recreated after restart.
- A read-only filesystem is supported with a temporary `/tmp`.
- The internal listener has no authentication. Keep it on a private container network; LiteLLM controls access through its own virtual keys.

## Configuration

Run `./setup.sh` for the shared configuration wizard. `config.sh` uses the standard optional/default and Additional Line conventions. Generated configuration and credentials are excluded from Git.

`env.example` contains optional API keys for FRED, Finnhub, Alpha Vantage, EIA, Quiver, Tiingo and Ember, optional OpenSky credentials, and HTTP timeout/cache settings. For SEC requests, set `SEC_USER_AGENT` to an application name and your contact email. No provider credentials are baked into the image.

`container.example` leaves host publication blank by default. Add the appropriate `Network=` setting to connect directly from LiteLLM. Its internal port remains fixed at 8000.

## Baremetal

Use Node.js 26 and install the pinned upstream source:

```sh
git clone https://github.com/CohenD/fin-data-mcp.git fin-data-upstream
cd fin-data-upstream
git checkout --detach b4060af854e8ea4292156c675a1de9718893d5cb
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm prune --omit=dev --ignore-scripts
node --env-file=/path/to/fin-data-mcp.env dist/index.js
```

This last command speaks stdio for a local MCP client. To serve HTTP, install Supergateway 4.1.0 and run it with the same environment:

```sh
supergateway --stdio 'node --env-file=/path/to/fin-data-mcp.env /path/to/fin-data-upstream/dist/index.js' \
  --outputTransport streamableHttp --stateful --sessionTimeout 1800000 \
  --port 8000 --streamableHttpPath /mcp --healthEndpoint /health
```

## Builds

Containerfile and workflow sources are maintained in `SCRIPTS/githubactions/fin-data-mcp-safrano9999` and synchronized to this repository. Builds and container checks run exclusively on GitHub-hosted runners. Each successful release publishes private GHCR tags `YYYY.M.N` and `latest`; local deployment uses Smart1.

Upstream source is pinned to `b4060af854e8ea4292156c675a1de9718893d5cb` and verified by archive checksum. Its MIT license is preserved in `LICENSE` and in the image.
