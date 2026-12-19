import readline from 'node:readline';
import { appTool, appResource } from './mcp-app.js';

export function createServer({ tools, resources = [], serverInfo = { name: 'teacher-sab', version: '0.10.1' } }) {
  const descriptors = Object.entries(tools).map(([name, tool]) => appTool({ name, description: tool.description, inputSchema: tool.inputSchema }, name.replaceAll('_', '-')));
  const docs = resources.map(({ uri, html, kind }) => appResource(uri, html, kind));
  function handleLine(line) {
    let message;
    try { message = JSON.parse(line); } catch { return { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }; }
    if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return message?.id === undefined ? null : { jsonrpc: '2.0', id: message.id, error: { code: -32600, message: 'Invalid Request' } };
    if (message.id === undefined) return null;
    const id = message.id, params = message.params ?? {};
    try {
      if (message.method === 'initialize') return { jsonrpc: '2.0', id, result: { protocolVersion: '2025-06-18', capabilities: { tools: {}, resources: {} }, serverInfo } };
      if (message.method === 'ping') return { jsonrpc: '2.0', id, result: {} };
      if (message.method === 'tools/list') return { jsonrpc: '2.0', id, result: { tools: descriptors } };
      if (message.method === 'resources/list') return { jsonrpc: '2.0', id, result: { resources: docs.map(({ uri, mimeType, _meta }) => ({ uri, name: uri.slice('ui://teacher-sab/'.length), mimeType, _meta })) } };
      if (message.method === 'resources/read') {
        const resource = docs.find(item => item.uri === params.uri);
        if (!resource) return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown resource URI' } };
        return { jsonrpc: '2.0', id, result: { contents: [{ uri: resource.uri, mimeType: resource.mimeType, text: resource.text, _meta: resource._meta }] } };
      }
      if (message.method === 'tools/call') {
        const tool = tools[params.name];
        if (!tool) return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${params.name}` } };
        if (Buffer.byteLength(JSON.stringify(params.arguments ?? {}), 'utf8') > 100 * 1024) {
          return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'tool arguments exceed the 100 KB limit' }], isError: true } };
        }
        return Promise.resolve(tool.run(params.arguments ?? {}))
          .then(result => ({ jsonrpc: '2.0', id, result }))
          .catch(error => ({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: error.message }], isError: true } }));
      }
      return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } };
    } catch (error) { return { jsonrpc: '2.0', id, error: { code: -32602, message: error.message } }; }
  }
  return { handleLine };
}
export function readStdioLoop(server) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async line => {
    const response = await server.handleLine(line);
    if (response !== null && response !== undefined) process.stdout.write(`${JSON.stringify(response)}\n`);
  });
}
