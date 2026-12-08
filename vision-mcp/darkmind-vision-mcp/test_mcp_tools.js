#!/usr/bin/env node
/**
 * Test MCP tool registration by starting server and calling list_tools
 */

import { spawn } from 'child_process';

const server = spawn('node', ['src/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  cwd: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp'
});

let output = '';
let errorOutput = '';

server.stdout.on('data', (data) => {
  output += data.toString();
});

server.stderr.on('data', (data) => {
  errorOutput += data.toString();
  console.error('[STDERR]', data.toString());
});

// Send initialize request
const initRequest = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test-client', version: '1.0.0' }
  }
};

server.stdin.write(JSON.stringify(initRequest) + '\n');

// Wait a bit then send list_tools
setTimeout(() => {
  const listToolsRequest = {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
    params: {}
  };
  server.stdin.write(JSON.stringify(listToolsRequest) + '\n');
}, 500);

// Wait for response then exit
setTimeout(() => {
  console.log('\n=== TOOLS LIST RESPONSE ===');
  try {
    const lines = output.trim().split('\n');
    for (const line of lines) {
      if (line.startsWith('{')) {
        const resp = JSON.parse(line);
        if (resp.id === 2 && resp.result) {
          console.log(JSON.stringify(resp.result, null, 2));
        }
      }
    }
  } catch (e) {
    console.log('Raw output:', output);
  }
  server.kill();
  process.exit(0);
}, 2000);