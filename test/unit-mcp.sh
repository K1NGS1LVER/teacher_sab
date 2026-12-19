#!/usr/bin/env bash
set -euo pipefail
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { createServer } from './lib/mcp-protocol.js';
import { createTools } from './lib/tools.js';
const server=createServer({tools:createTools()});
const call=(method,params={})=>server.handleLine(JSON.stringify({jsonrpc:'2.0',id:1,method,params}));
assert.equal((await call('initialize')).result.protocolVersion,'2025-06-18');
assert.deepEqual(await server.handleLine('{bad'),{jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});
assert.equal(server.handleLine(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})),null);
const list=(await call('tools/list')).result.tools.map(x=>x.name);
assert.deepEqual(list,['render_chart','render_diagram','render_formula','quiz_card']);
assert.ok((await call('tools/list')).result.tools[0]._meta.ui.resourceUri.startsWith('ui://'));
const bad=await call('tools/call',{name:'quiz_card',arguments:{question:'q',options:['a']}});
assert.equal(bad.result.isError,true);
console.log('unit-mcp: ok');
NODE
