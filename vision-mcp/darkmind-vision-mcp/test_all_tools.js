#!/usr/bin/env node
/**
 * Test all MCP tools via MCP protocol
 */

import { spawn } from 'child_process';

const server = spawn('node', ['src/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  cwd: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp'
});

let output = '';

server.stdout.on('data', (data) => {
  output += data.toString();
});

server.stderr.on('data', (data) => {
  console.error('[STDERR]', data.toString());
});

const tests = [
  {
    id: 1,
    name: 'analyze_image',
    method: 'tools/call',
    params: {
      name: 'analyze_image',
      arguments: {
        image_path: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp\\test_image.png',
        prompt: 'Describe this image briefly.'
      }
    }
  },
  {
    id: 2,
    name: 'compare_images',
    method: 'tools/call',
    params: {
      name: 'compare_images',
      arguments: {
        image_path_1: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp\\test_image.png',
        image_path_2: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp\\test_image.png',
        prompt: 'Are these images identical?'
      }
    }
  },
  {
    id: 3,
    name: 'inspect_ui',
    method: 'tools/call',
    params: {
      name: 'inspect_ui',
      arguments: {
        image_path: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp\\test_image.png',
        element_description: 'the blue square'
      }
    }
  },
  {
    id: 4,
    name: 'analyze_clipboard',
    method: 'tools/call',
    params: {
      name: 'analyze_clipboard',
      arguments: {
        prompt: 'What text is in the clipboard image?'
      }
    }
  },
  {
    id: 5,
    name: 'missing_file_test',
    method: 'tools/call',
    params: {
      name: 'analyze_image',
      arguments: {
        image_path: 'D:\\AI_Projects\\DARKMIND\\DARKMIND_MAIN\\vision-mcp\\darkmind-vision-mcp\\nonexistent.png'
      }
    }
  }
];

let testIndex = 0;

function sendInitialize() {
  const initRequest = {
    jsonrpc: '2.0',
    id: 0,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' }
    }
  };
  server.stdin.write(JSON.stringify(initRequest) + '\n');
}

function sendNextTest() {
  if (testIndex >= tests.length) {
    setTimeout(() => {
      server.kill();
      process.exit(0);
    }, 1000);
    return;
  }

  const test = tests[testIndex];
  const request = {
    jsonrpc: '2.0',
    id: test.id,
    method: test.method,
    params: test.params
  };
  console.log(`\n=== Running test: ${test.name} ===`);
  server.stdin.write(JSON.stringify(request) + '\n');
  testIndex++;
}

// Parse responses
let buffer = '';
server.stdout.on('data', (data) => {
  buffer += data.toString();
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';

  for (const line of lines) {
    if (line.trim().startsWith('{')) {
      try {
        const resp = JSON.parse(line);
        if (resp.id !== undefined && resp.id !== 0) {
          const test = tests.find(t => t.id === resp.id);
          console.log(`\n--- Result for ${test?.name || 'unknown'} (id: ${resp.id}) ---`);
          if (resp.result) {
            console.log(JSON.stringify(resp.result, null, 2).substring(0, 2000));
          } else if (resp.error) {
            console.log('ERROR:', JSON.stringify(resp.error, null, 2));
          }
        }
      } catch (e) {
        // Not JSON, ignore
      }
    }
  }
});

// Start
setTimeout(sendInitialize, 100);
setTimeout(sendNextTest, 500);
setInterval(sendNextTest, 15000); // 15 sec between tests

// Overall timeout
setTimeout(() => {
  console.log('\n=== TIMEOUT ===');
  server.kill();
  process.exit(1);
}, 180000);