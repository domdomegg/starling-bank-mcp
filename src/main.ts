#!/usr/bin/env node
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import type {Transport} from '@modelcontextprotocol/sdk/shared/transport.js';
import {createServer} from './index.js';

function setupSignalHandlers(cleanup: () => Promise<void>): void {
	process.on('SIGINT', async () => {
		await cleanup();
		process.exit(0);
	});
	process.on('SIGTERM', async () => {
		await cleanup();
		process.exit(0);
	});
}

function getAccessToken(): string {
	const accessToken = process.env.STARLING_BANK_ACCESS_TOKEN;
	if (!accessToken) {
		throw new Error('starling-bank-mcp: No access token provided. Set it in the `STARLING_BANK_ACCESS_TOKEN` environment variable');
	}

	return accessToken;
}

const transport = process.env.MCP_TRANSPORT || 'stdio';

if (transport !== 'stdio') {
	console.error(`Unsupported transport: ${transport}. starling-bank-mcp only supports stdio. HTTP transport was removed because it exposed control of the configured bank account without authentication; to serve it over HTTP, put a stdio-to-HTTP proxy with authentication in front of it.`);
	process.exit(1);
}

(async () => {
	const server = createServer({accessToken: getAccessToken()});
	setupSignalHandlers(async () => server.close());

	const stdioTransport = new StdioServerTransport();
	await server.connect(stdioTransport as Transport);
	console.error('Starling Bank MCP server running on stdio');
})();
