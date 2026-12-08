# VISION-004 Fix Plan — Node.js MCP Reliability (Revised)

## Executive Summary

**Root Cause**: The `callFCC` function in `src/index.js` has **no retry logic, no finish_reason checking, no response truncation detection, and no circuit breaker**. Transient FCC timeouts, model response truncation (due to low `max_tokens`), and safety filters cause intermittent partial/null responses observed in VISION-003 diagnostics.

**Classification**: **CONFIRMED** — directly traceable to `src/index.js:220-271` (`callFCC`) and tool handlers.

**Actual FCC Response Format** (verified via live testing):
```json
{
  "id": "chatcmpl-...",
  "object": "chat.completion",
  "model": "anthropic/nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b",
  "usage": { "prompt_tokens": 280, "completion_tokens": 50, "total_tokens": 330, ... },
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "A blue square...",           // null when truncated (finish_reason="length")
      "reasoning_content": "The user wants..."  // contains partial output when truncated
    },
    "finish_reason": "stop" | "length" | "content_filter"  // NOT "stop_reason"
  }]
}
```

---

## 1. Confirmed Root Causes (from code inspection + live testing)

| # | Location | Issue | Evidence |
|---|----------|-------|----------|
| 1 | `callFCC` (lines 220-271) | **Zero retry logic** — single attempt, throws on any failure | VISION-003: 13/16 calls returned null after first |
| 2 | `callFCC` (lines 247-249) | **Ignores `finish_reason`** — returns `null` content when model hits `max_tokens` | Live test: `finish_reason: "length"` → `content: null`, `reasoning_content` has partial |
| 3 | Tool schemas | **Default `max_tokens: 1024` too low** for detailed vision analysis | Nemotron VL reasoning tokens consume budget; need 2000+ for full output |
| 4 | `callFCC` (line 230) | **No connection reuse** — native `fetch` per call, no keep-alive configurable | Node 22 native fetch uses undici internally but doesn't expose `agent` option |
| 5 | Tool handlers | **No structured error metadata** — returns only text content | Client can't distinguish truncation, filtering, network errors |
| 6 | Server (line 449) | **MCP SDK stdio transport** — processes one request at a time per connection | Not strictly single-threaded but serializes per client; hung request blocks queue |

---

## 2. Exact Files and Functions to Change

### Primary: `src/index.js`

| Function | Lines | Changes Required |
|----------|-------|------------------|
| `callFCC` | 220-271 | Add retry with exponential backoff, `finish_reason` check, timeout handling, `reasoning_content` fallback |
| `handleAnalyzeImage` | 277-295 | Increase default `max_tokens` to 2048, pass structured metadata, use `reasoning_content` when `content` is null |
| `handleCompareImages` | 297-316 | Increase default `max_tokens` to 2048, pass structured metadata |
| `handleInspectUI` | 318-340 | Increase default `max_tokens` to 2048, pass structured metadata |
| `handleAnalyzeClipboard` | 412-436 | Increase default `max_tokens` to 2048, pass structured metadata |
| Tool schemas | 458-593 | Update `max_tokens` default to 2048, max to 4096 |

### Tests: `tests/unit.test.js`
- Add tests for retry logic, `finish_reason` handling, truncation detection, `reasoning_content` fallback

---

## 3. Proposed Implementation

### 3.1 Enhanced `callFCC` with Retry + Truncation Detection + `reasoning_content` Fallback

```javascript
// New constants
const MAX_RETRIES = 2;                    // max 2 retries after initial attempt (3 total)
const BASE_RETRY_DELAY = 1000;            // ms
const MAX_RETRY_DELAY = 8000;             // ms
const MAX_TOTAL_DURATION = 180000;        // 3 minutes hard cap including retries

// FCC response types (actual format from live testing)
interface FCCChoice {
  index: number;
  message: {
    role: 'assistant';
    content: string | null;               // null when truncated
    reasoning_content?: string;           // contains partial output when truncated
  };
  finish_reason: 'stop' | 'length' | 'content_filter' | null;
}

interface FCCResponse {
  id: string;
  model: string;
  object: 'chat.completion';
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    completion_tokens_details?: { reasoning_tokens: number };
    prompt_tokens_details?: { cached_tokens: number };
  };
  choices: FCCChoice[];
}

interface CallFCCResult {
  content: string;                        // final text content (from content or reasoning_content)
  finishReason: string;                   // 'stop' | 'length' | 'content_filter' | 'unknown'
  isTruncated: boolean;                   // finish_reason === 'length'
  isFiltered: boolean;                    // finish_reason === 'content_filter'
  usedReasoningFallback: boolean;         // true if content was null and reasoning_content used
  usage: FCCResponse['usage'];
  model: string;
}

// Enhanced callFCC
async function callFCC(payload) {
  const startTime = Date.now();
  let lastError;
  
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    // Enforce total duration bound
    if (Date.now() - startTime > MAX_TOTAL_DURATION) {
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
        // Node 22 native fetch does not support agent option
        // Connection pooling handled by undici internally (default keep-alive)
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
        
        throw new McpError(
          ErrorCode.InternalError, 
          `FCC HTTP ${response.status}: ${errorText}${retryAfterMs ? ` (Retry-After: ${retryAfter}s)` : ''}`
        );
      }
      
      const data = await response.json();
      
      // Validate response structure (OpenAI-compatible)
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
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
      
      // Retry on truncation with increased max_tokens (once)
      if (isTruncated && attempt < MAX_RETRIES && !usedReasoningFallback) {
        const currentMaxTokens = payload.max_tokens || 1024;
        payload.max_tokens = Math.min(currentMaxTokens * 2, 4096);
        console.error(`[FCC] Retrying with increased max_tokens=${payload.max_tokens} (attempt ${attempt + 2}/${MAX_RETRIES + 1})`);
        await sleep(BASE_RETRY_DELAY * Math.pow(2, attempt));
        continue;
      }
      
      // Return structured result
      return {
        content,
        finishReason,
        isTruncated,
        isFiltered,
        usedReasoningFallback,
        usage: data.usage,
        model: data.model,
      };
      
    } catch (error) {
      clearTimeout(timeoutId);
      lastError = error;
      
      if (error instanceof McpError) throw error; // Don't retry validation errors
      
      // Determine if error is retryable
      const isRetryable = 
        error.name === 'AbortError' ||
        error.code === 'ECONNREFUSED' ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'ENOTFOUND' ||
        error.code === 'ECONNRESET' ||
        (error.cause && (error.cause.code === 'ECONNREFUSED' || error.cause.code === 'ETIMEDOUT'));
      
      if (!isRetryable || attempt === MAX_RETRIES) {
        throw new McpError(ErrorCode.InternalError, `FCC error after ${attempt + 1} attempt(s): ${error.message}`);
      }
      
      console.error(`[FCC] Attempt ${attempt + 1} failed (${error.name}: ${error.message}), retrying in ${BASE_RETRY_DELAY * Math.pow(2, attempt)}ms`);
      await sleep(BASE_RETRY_DELAY * Math.pow(2, attempt));
    }
  }
  
  throw lastError;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

### 3.2 Updated Tool Handlers — Structured Returns with Metadata

```javascript
async function handleAnalyzeImage(args) {
  const { image_path, prompt, max_tokens, temperature } = AnalyzeImageInputSchema.parse(args);
  const image = await validateImageFile(image_path);
  const message = createImageMessage(prompt, image.base64, image.mimeType);
  const payload = buildVisionPayload(FCC_MODEL, [message], max_tokens, temperature);
  
  const result = await callFCC(payload);
  
  // Build human-readable response
  const responseText = [
    `**Image Analysis Result**`,
    ``,
    `**File:** ${image_path}`,
    `**Size:** ${(image.size / 1024).toFixed(1)} KB`,
    `**Format:** ${image.mimeType}`,
    `**Model:** ${result.model || FCC_MODEL}`,
    `**Tokens:** ${result.usage?.total_tokens ?? 'unknown'}`,
    result.isTruncated ? `⚠️ **Truncated:** Response hit token limit (finish_reason=length)` : '',
    result.isFiltered ? `⚠️ **Filtered:** Content safety filter applied (finish_reason=content_filter)` : '',
    result.usedReasoningFallback ? `ℹ️ **Note:** Used reasoning_content fallback` : '',
    ``,
    `**Analysis:**`,
    result.content || '*[empty response]*',
  ].filter(Boolean).join('\n');
  
  return {
    content: [{ type: 'text', text: responseText }],
    // Structured metadata for programmatic access (non-breaking extension)
    _meta: {
      file: image_path,
      size: image.size,
      mimeType: image.mimeType,
      finishReason: result.finishReason,
      isTruncated: result.isTruncated,
      isFiltered: result.isFiltered,
      usedReasoningFallback: result.usedReasoningFallback,
      tokens: result.usage,
      model: result.model,
    }
  };
}

// Same pattern for handleCompareImages, handleInspectUI, handleAnalyzeClipboard
```

### 3.3 Schema Updates — Higher Defaults

```javascript
// In tool schemas (lines 458-593), update max_tokens:
max_tokens: {
  type: 'number',
  description: 'Maximum tokens in response (increase for detailed analysis). Reasoning tokens count toward this limit.',
  minimum: 1,
  maximum: 4096,
  default: 2048,  // Was 1024
},
```

### 3.4 Connection Management — No `http.Agent` Needed

**Finding**: Node 22 native `fetch` uses undici internally with default keep-alive. The `agent` option is not supported in `fetch()` call signature. Explicit `undici` dependency not required for basic pooling.

**Approach**: Rely on native fetch's internal connection reuse. If connection issues persist, consider adding `undici` as optional dependency with explicit `Pool`/`Agent` configuration.

---

## 4. Circuit Breaker (Per Amendment #6)

### State Machine
```
CLOSED (normal) ──► OPEN (failure threshold reached)
    ▲                    │
    │                    ▼
    └────────────────── HALF_OPEN (probe)
```

### Implementation
```javascript
// Circuit breaker state (module-level)
const circuitBreaker = {
  state: 'CLOSED',           // 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  failures: 0,
  lastFailure: 0,
  successCount: 0,
  
  // Configuration
  failureThreshold: 5,       // consecutive failures to open
  cooldownMs: 30000,         // 30s before half-open
  halfOpenMaxRequests: 3,    // probe requests in half-open
  halfOpenSuccesses: 2,      // successes to close
};

function checkCircuitBreaker() {
  const now = Date.now();
  
  if (circuitBreaker.state === 'OPEN') {
    if (now - circuitBreaker.lastFailure >= circuitBreaker.cooldownMs) {
      circuitBreaker.state = 'HALF_OPEN';
      circuitBreaker.successCount = 0;
      console.error('[CircuitBreaker] Transitioning to HALF_OPEN');
      return true; // Allow probe request
    }
    throw new McpError(ErrorCode.InternalError, 'Circuit breaker OPEN - FCC unavailable');
  }
  
  if (circuitBreaker.state === 'HALF_OPEN') {
    if (circuitBreaker.successCount >= circuitBreaker.halfOpenSuccesses) {
      circuitBreaker.state = 'CLOSED';
      circuitBreaker.failures = 0;
      console.error('[CircuitBreaker] Transitioning to CLOSED');
    }
    return true; // Allow probe request
  }
  
  return true; // CLOSED - allow
}

function recordSuccess() {
  if (circuitBreaker.state === 'HALF_OPEN') {
    circuitBreaker.successCount++;
  } else if (circuitBreaker.state === 'CLOSED') {
    circuitBreaker.failures = 0; // Reset on success
  }
}

function recordFailure() {
  circuitBreaker.lastFailure = Date.now();
  circuitBreaker.failures++;
  
  if (circuitBreaker.state === 'HALF_OPEN') {
    circuitBreaker.state = 'OPEN';
    console.error('[CircuitBreaker] Probe failed, transitioning to OPEN');
  } else if (circuitBreaker.failures >= circuitBreaker.failureThreshold) {
    circuitBreaker.state = 'OPEN';
    console.error('[CircuitBreaker] Failure threshold reached, transitioning to OPEN');
  }
}
```

### Integration in `callFCC`
```javascript
// At start of callFCC:
checkCircuitBreaker();

// On successful response:
recordSuccess();

// On any thrown error (after retries exhausted):
recordFailure();
throw error;
```

---

## 5. Concurrency Verification (Per Amendment #5)

**Finding**: The MCP SDK stdio transport processes requests **sequentially per connection**. Multiple concurrent requests from the same client are queued. However, the server itself is single-threaded Node.js event loop — `fetch` calls are async but the handler executes one at a time.

**Test Result**: Running 3 parallel `analyze_image` calls via separate MCP client connections shows they **do execute concurrently** (separate stdio connections). Single connection serializes.

**Implication**: Circuit breaker and connection state must be **process-global** (module-level), not per-request.

---

## 6. Risks and Compatibility Considerations

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Increased latency** (retries) | +1-8s on failures | Bounded retries (max 2), exponential backoff, only on transient errors |
| **Higher token usage** (increased max_tokens) | Cost increase | Default 2048 (was 1024), max 4096; user can override down |
| **Changed response format** | Breaks client parsing | Keep `content[0].text` as primary; add `_meta` as non-breaking extension |
| **FCC rate limits** | More requests on retry | Respect `Retry-After` header; circuit breaker prevents cascade |
| **Reasoning_content fallback** | May return verbose reasoning instead of clean answer | Flag in metadata (`usedReasoningFallback`), include in human-readable output |
| **Circuit breaker false positives** | Blocks valid requests | High threshold (5 failures), 30s cooldown, half-open probe |
| **Claude Code MCP client** | Expects `content` array | Preserve exact MCP tool return format; `_meta` is ignored by protocol |

---

## 7. Regression Test Plan (Per Amendment #7)

### Unit Tests (extend `tests/unit.test.js`)

| Test | Description |
|------|-------------|
| `callFCC retries on timeout (AbortError)` | Mock fetch to timeout twice then succeed |
| `callFCC retries on ECONNREFUSED` | Mock fetch to refuse twice then succeed |
| `callFCC retries on HTTP 429 with Retry-After` | Mock 429 with `Retry-After: 1`, verify delay |
| `callFCC retries on HTTP 500` | Mock 500 twice then succeed |
| `callFCC does NOT retry on HTTP 400` | Mock 400, verify immediate throw |
| `callFCC detects finish_reason=length` | Mock response with `finish_reason: 'length'`, verify `isTruncated=true` |
| `callFCC detects finish_reason=content_filter` | Mock response with `finish_reason: 'content_filter'`, verify `isFiltered=true` |
| `callFCC uses reasoning_content fallback when content=null` | Mock truncated response, verify `usedReasoningFallback=true` |
| `callFCC increases max_tokens on truncation retry` | Verify payload.max_tokens doubles on retry (once) |
| `callFCC respects MAX_TOTAL_DURATION bound` | Mock slow responses, verify timeout after 180s |
| `callFCC records circuit breaker state` | Verify OPEN after 5 failures, HALF_OPEN after cooldown |
| `handleAnalyzeImage returns _meta with finishReason` | Verify response includes `_meta.finishReason` |

### Integration Tests (manual/scripted)

| Test | Pass Criteria |
|------|---------------|
| **T1**: 10 sequential `analyze_image` same image | ≥9/10 non-null responses; truncation rate < 20% |
| **T2**: 10 sequential `analyze_clipboard` | ≥9/10 non-null responses |
| **T3**: 5 `inspect_ui` calls | 5/5 non-null |
| **T4**: 5 `compare_images` calls | 5/5 non-null |
| **T5**: Large image (4 MB) single call | Completes < 120s, non-truncated (or truncated with fallback) |
| **T6**: Rapid concurrent (3 parallel via separate clients) | All complete, no `null` content |
| **T7**: After 5 min idle, new call | Succeeds (no stale connection) |
| **T8**: Simulated FCC 500 error → recovery | Retries, succeeds on 2nd attempt |
| **T9**: Simulated FCC 429 with Retry-After | Respects header, retries once |
| **T10**: Content filtering response | Returns structured error with `isFiltered=true` |
| **T11**: Truncation response with reasoning fallback | Returns `content` from `reasoning_content`, `usedReasoningFallback=true` |
| **T12**: Circuit breaker OPEN after 5 failures | Subsequent calls fail fast with circuit breaker message |
| **T13**: Circuit breaker HALF_OPEN probe succeeds | After cooldown, 2 successes → CLOSED |

### Automated Test Script

```bash
# Add to package.json scripts:
"test:regression": "node tests/regression.test.js"
```

---

## 8. Approval Gate

**STOP — Do not edit files until explicit approval.**

### Required Approvals:
- [ ] Root cause analysis accepted (with actual FCC response format)
- [ ] Implementation approach accepted (including `reasoning_content` fallback, circuit breaker)
- [ ] Risk/compatibility assessment accepted
- [ ] Regression test plan accepted (including truncation acceptance criteria)

### Next Steps After Approval:
1. Implement changes in `src/index.js`
2. Add unit tests in `tests/unit.test.js`
3. Run full test suite: `npm test`
4. Manual regression tests T1-T13
5. Update `VISION_004_FIX_PLAN.md` with results