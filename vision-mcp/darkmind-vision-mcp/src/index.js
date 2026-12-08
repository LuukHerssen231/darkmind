#!/usr/bin/env node
/**
 * DARKMIND Vision MCP Server
 * Connects Claude Code → FCC (127.0.0.1:8082) → NVIDIA Nemotron 3.5 Super VL 120B
 *
 * Tools:
 * - analyze_image: Analyze a single image
 * - compare_images: Compare two images
 * - inspect_ui: Inspect UI elements from screenshot
 * - analyze_clipboard: Analyze image from Windows clipboard (Win+Shift+S)
 *
 * Transport: stdio
 * Image formats: PNG, JPEG, WEBP
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod/v4';
import { readFile, stat, writeFile, mkdtemp } from 'fs/promises';
import { resolve, extname } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';

// ============================================================================
// Configuration & Constants
// ============================================================================

const __dirname = fileURLToPath(new URL('.', import.meta.url));

const FCC_ENDPOINT = 'http://127.0.0.1:8082/v1/chat/completions';
const FCC_MODEL = 'anthropic/nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b';
const MAX_IMAGE_SIZE = 20 * 1024 * 1024; // 20 MB
const SUPPORTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const SUPPORTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

const REQUEST_TIMEOUT = 120000; // 2 minutes for vision model

// Retry and circuit breaker constants
const MAX_RETRIES = 2;
const BASE_RETRY_DELAY = 1000;
const MAX_RETRY_DELAY = 8000;
const MAX_TOTAL_DURATION = 180000;

// Circuit breaker configuration
const CIRCUIT_BREAKER_CONFIG = {
  failureThreshold: 5,
  cooldownMs: 30000,
  halfOpenMaxRequests: 3,
  halfOpenSuccessesRequired: 2,
};

// ============================================================================
// Circuit Breaker State (module-level, process-global)
// ============================================================================

let circuitBreaker = {
  state: 'CLOSED', // 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  failures: 0,
  lastFailure: 0,
  successCount: 0,
  halfOpenRequests: 0,
};

function checkCircuitBreaker() {
  const now = Date.now();

  if (circuitBreaker.state === 'OPEN') {
    if (now - circuitBreaker.lastFailure >= CIRCUIT_BREAKER_CONFIG.cooldownMs) {
      circuitBreaker.state = 'HALF_OPEN';
      circuitBreaker.successCount = 0;
      circuitBreaker.halfOpenRequests = 0;
      console.error('[CircuitBreaker] Transitioning to HALF_OPEN');
      return true;
    }
    throw new McpError(
      ErrorCode.InternalError,
      'Circuit breaker OPEN - FCC unavailable (too many consecutive failures)'
    );
  }

  if (circuitBreaker.state === 'HALF_OPEN') {
    if (circuitBreaker.halfOpenRequests >= CIRCUIT_BREAKER_CONFIG.halfOpenMaxRequests) {
      throw new McpError(
        ErrorCode.InternalError,
        'Circuit breaker HALF_OPEN - probe limit reached, waiting for results'
      );
    }
    circuitBreaker.halfOpenRequests++;
    return true;
  }

  return true; // CLOSED - allow
}

function recordCircuitBreakerSuccess() {
  if (circuitBreaker.state === 'HALF_OPEN') {
    circuitBreaker.successCount++;
    if (circuitBreaker.successCount >= CIRCUIT_BREAKER_CONFIG.halfOpenSuccessesRequired) {
      circuitBreaker.state = 'CLOSED';
      circuitBreaker.failures = 0;
      circuitBreaker.halfOpenRequests = 0;
      console.error('[CircuitBreaker] Transitioning to CLOSED');
    }
  } else if (circuitBreaker.state === 'CLOSED') {
    circuitBreaker.failures = 0;
  }
}

function recordCircuitBreakerFailure() {
  circuitBreaker.lastFailure = Date.now();
  circuitBreaker.failures++;

  if (circuitBreaker.state === 'HALF_OPEN') {
    circuitBreaker.state = 'OPEN';
    console.error('[CircuitBreaker] Probe failed, transitioning to OPEN');
  } else if (circuitBreaker.failures >= CIRCUIT_BREAKER_CONFIG.failureThreshold) {
    circuitBreaker.state = 'OPEN';
    console.error('[CircuitBreaker] Failure threshold reached, transitioning to OPEN');
  }
}

// ============================================================================
// Zod Schemas (v4 syntax)
// ============================================================================

const AnalyzeImageInputSchema = z.object({
  image_path: z.string().min(1, 'Image path is required'),
  prompt: z.string().optional().default('Describe this image in detail.'),
  max_tokens: z.number().int().positive().max(4096).optional().default(2048),
  temperature: z.number().min(0).max(2).optional().default(0.7),
});

const CompareImagesInputSchema = z.object({
  image_path_1: z.string().min(1, 'First image path is required'),
  image_path_2: z.string().min(1, 'Second image path is required'),
  prompt: z.string().optional().default('Compare these two images and describe the differences.'),
  max_tokens: z.number().int().positive().max(4096).optional().default(2048),
  temperature: z.number().min(0).max(2).optional().default(0.7),
});

const InspectUIInputSchema = z.object({
  image_path: z.string().min(1, 'Screenshot path is required'),
  element_description: z.string().optional().default(''),
  max_tokens: z.number().int().positive().max(4096).optional().default(2048),
  temperature: z.number().min(0).max(2).optional().default(0.3),
});

const AnalyzeClipboardInputSchema = z.object({
  prompt: z.string().optional().default('Describe this clipboard image in detail.'),
  max_tokens: z.number().int().positive().max(4096).optional().default(2048),
  temperature: z.number().min(0).max(2).optional().default(0.7),
});

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Validate image file: existence, size, MIME type
 */
async function validateImageFile(filePath) {
  const resolvedPath = resolve(filePath);

  // Check file exists
  let stats;
  try {
    stats = await stat(resolvedPath);
  } catch (error) {
    throw new McpError(ErrorCode.InvalidParams, `Image file not found: ${filePath}`);
  }

  // Check file size
  if (stats.size > MAX_IMAGE_SIZE) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Image file too large: ${(stats.size / 1024 / 1024).toFixed(2)} MB (max 20 MB)`
    );
  }

  if (stats.size === 0) {
    throw new McpError(ErrorCode.InvalidParams, 'Image file is empty');
  }

  // Check extension
  const ext = extname(resolvedPath).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Unsupported image format: ${ext}. Supported: ${SUPPORTED_EXTENSIONS.join(', ')}`
    );
  }

  // Read file and verify MIME type via magic bytes
  const buffer = await readFile(resolvedPath);
  const mimeType = detectMimeType(buffer);

  if (!SUPPORTED_MIME_TYPES.includes(mimeType)) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Unsupported MIME type: ${mimeType}. Supported: ${SUPPORTED_MIME_TYPES.join(', ')}`
    );
  }

  return {
    path: resolvedPath,
    buffer,
    mimeType,
    size: stats.size,
    base64: buffer.toString('base64'),
  };
}

/**
 * Detect MIME type from file magic bytes
 */
function detectMimeType(buffer) {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buffer.length >= 8 &&
      buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47 &&
      buffer[4] === 0x0D && buffer[5] === 0x0A && buffer[6] === 0x1A && buffer[7] === 0x0A) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buffer.length >= 3 &&
      buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return 'image/jpeg';
  }

  // WEBP: RIFF....WEBP
  if (buffer.length >= 12 &&
      buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
      buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50) {
    return 'image/webp';
  }

  return 'application/octet-stream';
}

/**
 * Build Anthropic Messages API format payload for vision
 */
function buildVisionPayload(model, messages, maxTokens, temperature) {
  return {
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
    stream: false,
  };
}

/**
 * Create message content with image for Anthropic API format
 */
function createImageMessage(text, base64Image, mimeType) {
  return {
    role: 'user',
    content: [
      { type: 'text', text },
      {
        type: 'image_url',
        image_url: {
          url: `data:${mimeType};base64,${base64Image}`,
        },
      },
    ],
  };
}

/**
 * Create message content with two images for comparison
 */
function createCompareMessage(text, base64Image1, mimeType1, base64Image2, mimeType2) {
  return {
    role: 'user',
    content: [
      { type: 'text', text },
      {
        type: 'image_url',
        image_url: {
          url: `data:${mimeType1};base64,${base64Image1}`,
        },
      },
      {
        type: 'image_url',
        image_url: {
          url: `data:${mimeType2};base64,${base64Image2}`,
        },
      },
    ],
  };
}

/**
 * Sleep utility
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Call FCC endpoint with retry logic, truncation detection, and circuit breaker
 * Returns structured result with content, finishReason, isTruncated, isFiltered, usage, model
 */
async function callFCC(payload) {
  // Check circuit breaker before attempting
  checkCircuitBreaker();

  const startTime = Date.now();
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    // Enforce total duration bound
    if (Date.now() - startTime > MAX_TOTAL_DURATION) {
      recordCircuitBreakerFailure();
      throw new McpError(ErrorCode.InternalError, `Total request duration exceeded ${MAX_TOTAL_DURATION / 1000}s`);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const response = await fetch(FCC_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle HTTP errors with Retry-After support
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        const retryAfter = response.headers.get('retry-after');
        const retryAfterMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : null;

        const isRetryableStatus = response.status === 429 || response.status >= 500;

        if (isRetryableStatus && attempt < MAX_RETRIES) {
          const delay = retryAfterMs ?? BASE_RETRY_DELAY * Math.pow(2, attempt);
          console.error(`[FCC] HTTP ${response.status}, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})`);
          await sleep(Math.min(delay, MAX_RETRY_DELAY));
          continue;
        }

        recordCircuitBreakerFailure();
        throw new McpError(
          ErrorCode.InternalError,
          `FCC HTTP ${response.status}: ${errorText}${retryAfterMs ? ` (Retry-After: ${retryAfter}s)` : ''}`
        );
      }

      const data = await response.json();

      // Validate response structure (OpenAI-compatible)
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        recordCircuitBreakerFailure();
        throw new McpError(ErrorCode.InternalError, 'Invalid FCC response: missing choices');
      }

      const choice = data.choices[0];
      const finishReason = choice.finish_reason ?? 'unknown';
      const message = choice.message;

      // Extract content: prefer content, fallback to reasoning_content when truncated
      let content = message.content;
      let usedReasoningFallback = false;

      if (content === null || content === undefined || content === '') {
        if (message.reasoning_content && message.reasoning_content.trim()) {
          content = message.reasoning_content.trim();
          usedReasoningFallback = true;
          console.error(`[FCC] Used reasoning_content fallback (finish_reason=${finishReason})`);
        } else {
          content = '';
        }
      }

      // Detect truncation and filtering
      const isTruncated = finishReason === 'length';
      const isFiltered = finishReason === 'content_filter';

      if (isTruncated) {
        console.error(`[FCC] Response truncated (finish_reason=length), completion_tokens: ${data.usage?.completion_tokens}`);
      }
      if (isFiltered) {
        console.error(`[FCC] Response filtered (finish_reason=content_filter)`);
      }

      // Retry on truncation with increased max_tokens (only if max_tokens can be increased and not using fallback)
      if (isTruncated && attempt < MAX_RETRIES && !usedReasoningFallback) {
        const currentMaxTokens = payload.max_tokens || 1024;
        const newMaxTokens = Math.min(currentMaxTokens * 2, 4096);
        // Don't retry if max_tokens is already at maximum (no point in retrying with same limit)
        if (newMaxTokens === currentMaxTokens) {
          console.error(`[FCC] Truncated but max_tokens already at maximum (${currentMaxTokens}), not retrying`);
        } else {
          payload.max_tokens = newMaxTokens;
          console.error(`[FCC] Retrying with increased max_tokens=${payload.max_tokens} (attempt ${attempt + 2}/${MAX_RETRIES + 1})`);
          await sleep(BASE_RETRY_DELAY * Math.pow(2, attempt));
          continue;
        }
      }

      // Success - record circuit breaker
      recordCircuitBreakerSuccess();

      // Return structured result
      return {
        content,
        finishReason,
        isTruncated,
        isFiltered,
        usedReasoningFallback,
        retryCount: attempt,
        usage: data.usage,
        model: data.model,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      lastError = error;

      if (error instanceof McpError) {
        recordCircuitBreakerFailure();
        throw error;
      }

      // Determine if error is retryable
      const isRetryable =
        error.name === 'AbortError' ||
        error.code === 'ECONNREFUSED' ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'ECONNRESET' ||
        (error.cause && (error.cause.code === 'ECONNREFUSED' || error.cause.code === 'ETIMEDOUT'));

      if (!isRetryable || attempt === MAX_RETRIES) {
        recordCircuitBreakerFailure();
        throw new McpError(ErrorCode.InternalError, `FCC error after ${attempt + 1} attempt(s): ${error.message}`);
      }

      console.error(`[FCC] Attempt ${attempt + 1} failed (${error.name}: ${error.message}), retrying in ${BASE_RETRY_DELAY * Math.pow(2, attempt)}ms`);
      await sleep(BASE_RETRY_DELAY * Math.pow(2, attempt));
    }
  }

  recordCircuitBreakerFailure();
  throw lastError;
}

// ============================================================================
// Tool Implementations
// ============================================================================

function buildResultText(title, metadata, result) {
  const lines = [
    `**${title}**`,
    ``,
    `**File:** ${metadata.file}`,
    `**Size:** ${(metadata.size / 1024).toFixed(1)} KB`,
    `**Format:** ${metadata.mimeType}`,
    `**Model:** ${result.model || FCC_MODEL}`,
    `**Tokens:** ${result.usage?.total_tokens ?? 'unknown'}`,
    `**Retries:** ${result.retryCount ?? 0}`,
    result.isTruncated ? `⚠️ **Truncated:** Response hit token limit (finish_reason=length)` : '',
    result.isFiltered ? `⚠️ **Filtered:** Content safety filter applied (finish_reason=content_filter)` : '',
    result.usedReasoningFallback ? `ℹ️ **Note:** Used reasoning_content fallback` : '',
    ``,
    `**Analysis:**`,
    result.content || '*[empty response]*',
  ].filter(Boolean);
  return lines.join('\n');
}

async function handleAnalyzeImage(args) {
  const { image_path, prompt, max_tokens, temperature } = AnalyzeImageInputSchema.parse(args);

  const image = await validateImageFile(image_path);

  const message = createImageMessage(prompt, image.base64, image.mimeType);
  const payload = buildVisionPayload(FCC_MODEL, [message], max_tokens, temperature);

  const result = await callFCC(payload);

  const metadata = {
    file: image_path,
    size: image.size,
    mimeType: image.mimeType,
  };

  return {
    content: [{ type: 'text', text: buildResultText('Image Analysis Result', metadata, result) }],
    _meta: {
      ...metadata,
      finishReason: result.finishReason,
      isTruncated: result.isTruncated,
      isFiltered: result.isFiltered,
      usedReasoningFallback: result.usedReasoningFallback,
      retryCount: result.retryCount,
      tokens: result.usage,
      model: result.model,
    },
  };
}

async function handleCompareImages(args) {
  const { image_path_1, image_path_2, prompt, max_tokens, temperature } = CompareImagesInputSchema.parse(args);

  const image1 = await validateImageFile(image_path_1);
  const image2 = await validateImageFile(image_path_2);

  const message = createCompareMessage(prompt, image1.base64, image1.mimeType, image2.base64, image2.mimeType);
  const payload = buildVisionPayload(FCC_MODEL, [message], max_tokens, temperature);

  const result = await callFCC(payload);

  const text = [
    `**Image Comparison Result**`,
    ``,
    `**Image 1:** ${image_path_1} (${(image1.size / 1024).toFixed(1)} KB, ${image1.mimeType})`,
    `**Image 2:** ${image_path_2} (${(image2.size / 1024).toFixed(1)} KB, ${image2.mimeType})`,
    `**Model:** ${result.model || FCC_MODEL}`,
    `**Tokens:** ${result.usage?.total_tokens ?? 'unknown'}`,
    `**Retries:** ${result.retryCount ?? 0}`,
    result.isTruncated ? `⚠️ **Truncated:** Response hit token limit (finish_reason=length)` : '',
    result.isFiltered ? `⚠️ **Filtered:** Content safety filter applied (finish_reason=content_filter)` : '',
    result.usedReasoningFallback ? `ℹ️ **Note:** Used reasoning_content fallback` : '',
    ``,
    `**Comparison:**`,
    result.content || '*[empty response]*',
  ].filter(Boolean).join('\n');

  return {
    content: [{ type: 'text', text }],
    _meta: {
      file1: image_path_1,
      file2: image_path_2,
      size1: image1.size,
      size2: image2.size,
      mimeType1: image1.mimeType,
      mimeType2: image2.mimeType,
      finishReason: result.finishReason,
      isTruncated: result.isTruncated,
      isFiltered: result.isFiltered,
      usedReasoningFallback: result.usedReasoningFallback,
      retryCount: result.retryCount,
      tokens: result.usage,
      model: result.model,
    },
  };
}

async function handleInspectUI(args) {
  const { image_path, element_description, max_tokens, temperature } = InspectUIInputSchema.parse(args);

  const image = await validateImageFile(image_path);

  const prompt = element_description
    ? `Inspect this UI screenshot. Focus on: ${element_description}. Describe the UI elements, layout, text, colors, and any interactive components you can identify.`
    : 'Inspect this UI screenshot. Describe all visible UI elements, layout structure, text content, colors, buttons, forms, navigation, and any interactive components. Provide a structured analysis suitable for UI development or testing.';

  const message = createImageMessage(prompt, image.base64, image.mimeType);
  const payload = buildVisionPayload(FCC_MODEL, [message], max_tokens, temperature);

  const result = await callFCC(payload);

  const metadata = {
    file: image_path,
    size: image.size,
    mimeType: image.mimeType,
  };

  const text = buildResultText('UI Inspection Result', metadata, result).replace(
    '**Analysis:**',
    `${element_description ? `**Focus:** ${element_description}\n` : ''}**Inspection:**`
  );

  return {
    content: [{ type: 'text', text }],
    _meta: {
      ...metadata,
      elementDescription: element_description || null,
      finishReason: result.finishReason,
      isTruncated: result.isTruncated,
      isFiltered: result.isFiltered,
      usedReasoningFallback: result.usedReasoningFallback,
      retryCount: result.retryCount,
      tokens: result.usage,
      model: result.model,
    },
  };
}

/**
 * Read image from system clipboard
 * Returns { buffer, mimeType } or throws if no image/clipboardy not available
 */
async function readClipboardImage() {
  // Try clipboardy first (cross-platform npm package)
  try {
    const clipboardy = await import('clipboardy');
    const imageBuffer = await clipboardy.default.readImage();
    if (imageBuffer && imageBuffer.length > 0) {
      const mimeType = detectMimeType(imageBuffer);
      if (SUPPORTED_MIME_TYPES.includes(mimeType)) {
        return { buffer: imageBuffer, mimeType };
      }
      throw new McpError(ErrorCode.InvalidParams, `Clipboard image format not supported: ${mimeType}`);
    }
  } catch (e) {
    if (e instanceof McpError) throw e;
    // clipboardy not available or failed, try PowerShell fallback
  }

  // PowerShell fallback for Windows
  if (process.platform === 'win32') {
    try {
      const { spawn } = await import('child_process');
      const tmpDir = await mkdtemp(resolve(tmpdir(), 'clipboard-'));
      const tmpFile = resolve(tmpDir, 'clipboard.png');

      const psScript = `
        Add-Type -AssemblyName System.Windows.Forms
        Add-Type -AssemblyName System.Drawing
        $img = [System.Windows.Forms.Clipboard]::GetImage()
        if ($img) {
          $img.Save("${tmpFile.replace(/\\/g, '\\\\')}", [System.Drawing.Imaging.ImageFormat]::Png)
          Write-Output "SUCCESS"
        } else {
          Write-Output "EMPTY"
        }
      `;

      const result = await new Promise((resolve, reject) => {
        const proc = spawn('powershell', ['-NoProfile', '-Command', psScript], { stdio: 'pipe' });
        let stdout = '';
        proc.stdout.on('data', d => stdout += d.toString());
        proc.stderr.on('data', d => console.error('[PS]', d.toString()));
        proc.on('close', code => {
          if (code === 0) resolve(stdout.trim());
          else reject(new Error(`PowerShell exited with code ${code}`));
        });
      });

      if (result === 'SUCCESS') {
        const buffer = await readFile(tmpFile);
        const mimeType = detectMimeType(buffer);
        return { buffer, mimeType };
      } else if (result === 'EMPTY') {
        throw new McpError(ErrorCode.InvalidParams, 'No image in clipboard (clipboard is empty or contains non-image data)');
      }
    } catch (e) {
      if (e instanceof McpError) throw e;
      console.error('[Clipboard] PowerShell fallback failed:', e.message);
    }
  }

  throw new McpError(
    ErrorCode.InternalError,
    'Cannot read clipboard image. Ensure clipboardy is installed (npm install clipboardy) or run on Windows with PowerShell access.'
  );
}

async function handleAnalyzeClipboard(args) {
  const { prompt, max_tokens, temperature } = AnalyzeClipboardInputSchema.parse(args);

  const { buffer, mimeType } = await readClipboardImage();

  // Validate size
  if (buffer.length > MAX_IMAGE_SIZE) {
    throw new McpError(ErrorCode.InvalidParams, `Clipboard image too large: ${(buffer.length / 1024 / 1024).toFixed(2)} MB (max 20 MB)`);
  }

  const base64 = buffer.toString('base64');
  const message = createImageMessage(prompt, base64, mimeType);
  const payload = buildVisionPayload(FCC_MODEL, [message], max_tokens, temperature);

  const result = await callFCC(payload);

  const text = [
    `**Clipboard Image Analysis Result**`,
    ``,
    `**Source:** Windows Clipboard (Win+Shift+S)`,
    `**Size:** ${(buffer.length / 1024).toFixed(1)} KB`,
    `**Format:** ${mimeType}`,
    `**Model:** ${result.model || FCC_MODEL}`,
    `**Tokens:** ${result.usage?.total_tokens ?? 'unknown'}`,
    `**Retries:** ${result.retryCount ?? 0}`,
    result.isTruncated ? `⚠️ **Truncated:** Response hit token limit (finish_reason=length)` : '',
    result.isFiltered ? `⚠️ **Filtered:** Content safety filter applied (finish_reason=content_filter)` : '',
    result.usedReasoningFallback ? `ℹ️ **Note:** Used reasoning_content fallback` : '',
    ``,
    `**Analysis:**`,
    result.content || '*[empty response]*',
  ].filter(Boolean).join('\n');

  return {
    content: [{ type: 'text', text }],
    _meta: {
      source: 'clipboard',
      size: buffer.length,
      mimeType,
      finishReason: result.finishReason,
      isTruncated: result.isTruncated,
      isFiltered: result.isFiltered,
      usedReasoningFallback: result.usedReasoningFallback,
      retryCount: result.retryCount,
      tokens: result.usage,
      model: result.model,
    },
  };
}

// ============================================================================
// MCP Server Setup
// ============================================================================

const server = new Server(
  {
    name: 'darkmind-vision-mcp',
    version: '0.2.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'analyze_image',
        description: 'Analyze a single image using NVIDIA Nemotron 3.5 Super VL 120B via FCC. Supports PNG, JPEG, WEBP up to 20MB.',
        inputSchema: {
          type: 'object',
          properties: {
            image_path: {
              type: 'string',
              description: 'Path to the image file (local absolute or relative path)',
            },
            prompt: {
              type: 'string',
              description: 'Analysis prompt/instruction for the vision model',
              default: 'Describe this image in detail.',
            },
            max_tokens: {
              type: 'number',
              description: 'Maximum tokens in response (increase for detailed analysis). Reasoning tokens count toward this limit.',
              minimum: 1,
              maximum: 4096,
              default: 2048,
            },
            temperature: {
              type: 'number',
              description: 'Sampling temperature (0-2)',
              minimum: 0,
              maximum: 2,
              default: 0.7,
            },
          },
          required: ['image_path'],
          additionalProperties: false,
        },
      },
      {
        name: 'compare_images',
        description: 'Compare two images using NVIDIA Nemotron 3.5 Super VL 120B via FCC. Identifies differences, similarities, and changes.',
        inputSchema: {
          type: 'object',
          properties: {
            image_path_1: {
              type: 'string',
              description: 'Path to the first image file',
            },
            image_path_2: {
              type: 'string',
              description: 'Path to the second image file',
            },
            prompt: {
              type: 'string',
              description: 'Comparison prompt/instruction for the vision model',
              default: 'Compare these two images and describe the differences.',
            },
            max_tokens: {
              type: 'number',
              description: 'Maximum tokens in response (increase for detailed analysis). Reasoning tokens count toward this limit.',
              minimum: 1,
              maximum: 4096,
              default: 2048,
            },
            temperature: {
              type: 'number',
              description: 'Sampling temperature (0-2)',
              minimum: 0,
              maximum: 2,
              default: 0.7,
            },
          },
          required: ['image_path_1', 'image_path_2'],
          additionalProperties: false,
        },
      },
      {
        name: 'inspect_ui',
        description: 'Inspect UI elements from a screenshot using NVIDIA Nemotron 3.5 Super VL 120B via FCC. Analyzes layout, components, text, and interactive elements.',
        inputSchema: {
          type: 'object',
          properties: {
            image_path: {
              type: 'string',
              description: 'Path to the UI screenshot file',
            },
            element_description: {
              type: 'string',
              description: 'Optional specific element or area to focus on',
              default: '',
            },
            max_tokens: {
              type: 'number',
              description: 'Maximum tokens in response (increase for detailed analysis). Reasoning tokens count toward this limit.',
              minimum: 1,
              maximum: 4096,
              default: 2048,
            },
            temperature: {
              type: 'number',
              description: 'Sampling temperature (0-2), lower for more precise UI analysis',
              minimum: 0,
              maximum: 2,
              default: 0.3,
            },
          },
          required: ['image_path'],
          additionalProperties: false,
        },
      },
      {
        name: 'analyze_clipboard',
        description: 'Analyze image currently in Windows clipboard (from Win+Shift+S). Uses clipboardy or PowerShell fallback.',
        inputSchema: {
          type: 'object',
          properties: {
            prompt: {
              type: 'string',
              description: 'Analysis prompt/instruction for the vision model',
              default: 'Describe this clipboard image in detail.',
            },
            max_tokens: {
              type: 'number',
              description: 'Maximum tokens in response (increase for detailed analysis). Reasoning tokens count toward this limit.',
              minimum: 1,
              maximum: 4096,
              default: 2048,
            },
            temperature: {
              type: 'number',
              description: 'Sampling temperature (0-2)',
              minimum: 0,
              maximum: 2,
              default: 0.7,
            },
          },
          required: [],
          additionalProperties: false,
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'analyze_image':
        return await handleAnalyzeImage(args);
      case 'compare_images':
        return await handleCompareImages(args);
      case 'inspect_ui':
        return await handleInspectUI(args);
      case 'analyze_clipboard':
        return await handleAnalyzeClipboard(args);
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new McpError(
        ErrorCode.InvalidParams,
        `Invalid arguments: ${error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ')}`
      );
    }
    if (error instanceof McpError) throw error;
    throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${error.message}`);
  }
});

// ============================================================================
// Main Entry Point
// ============================================================================

async function main() {
  console.error('Starting server...');
  const transport = new StdioServerTransport();

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    await server.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await server.close();
    process.exit(0);
  });

  try {
    await server.connect(transport);
    console.error('DARKMIND Vision MCP Server started (stdio transport)');
    console.error('Tools available: analyze_image, compare_images, inspect_ui, analyze_clipboard');
    console.error('FCC endpoint: http://127.0.0.1:8082/v1/chat/completions');
    console.error('Model: anthropic/nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b');
    console.error('Version: 0.2.0 (retry, circuit breaker, reasoning_content fallback)');
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

// Only start server when run directly, not when imported for tests
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

// ============================================================================
// Exports for testing
// ============================================================================

export {
  detectMimeType,
  validateImageFile,
  AnalyzeImageInputSchema,
  CompareImagesInputSchema,
  InspectUIInputSchema,
  AnalyzeClipboardInputSchema,
  createImageMessage,
  createCompareMessage,
  buildVisionPayload,
  callFCC,
  sleep,
  circuitBreaker,
  CIRCUIT_BREAKER_CONFIG,
  checkCircuitBreaker,
  recordCircuitBreakerSuccess,
  recordCircuitBreakerFailure,
  SUPPORTED_MIME_TYPES,
  SUPPORTED_EXTENSIONS,
  MAX_IMAGE_SIZE,
  FCC_ENDPOINT,
  FCC_MODEL,
  REQUEST_TIMEOUT,
  MAX_RETRIES,
  BASE_RETRY_DELAY,
  MAX_RETRY_DELAY,
  MAX_TOTAL_DURATION,
};

// ============================================================================
// For Node.js compatibility
// ============================================================================

if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}