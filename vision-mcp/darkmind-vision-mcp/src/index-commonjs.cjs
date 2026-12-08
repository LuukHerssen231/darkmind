#!/usr/bin/env node
const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} = require('@modelcontextprotocol/sdk/types.js');
const { z } = require('zod');
const { readFile, stat, writeFile, mkdtemp } = require('fs/promises');
const { resolve, extname } = require('path');
const { fileURLToPath } = require('url');
const { tmpdir } = require('os');

// Rest of the code would go here...
console.log('CommonJS file loaded successfully');