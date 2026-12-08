# MODEL GATEWAY DARKMIND

**Цель:** Предоставить единый, абстрагированный интерфейс для взаимодействия с любым AI-провайдером (Claude, OpenAI, Gemini, etc.), обеспечивая независимость от конкретного поставщика.

**Ответственность:** **Только взаимодействие с моделями** — генерация текста, tool calling через модель, мультимодальность, structured output. **НЕ** исполнение внешних операций.

---

## Единый контракт (Gateway Interface)

```python
from collections.abc import Sequence
from typing import List, Optional

class ModelGateway:
    async def generate_text(
        self,
        messages: List[Message],
        capabilities: Sequence[Capability],     # REQUIRED; pass an immutable sequence explicitly
        model_hint: Optional[str] = None,      # "claude-3-opus", "gpt-4o" или capability-based
        temperature: float = 0.7,
        max_tokens: int = 4096,
        seed: Optional[int] = None,             # для воспроизводимости
        cache_key: Optional[str] = None,        # derivative cache only
        stream: bool = False,
    ) -> GenerationResult

    async def call_tool(
        self,
        messages: List[Message],
        tools: Sequence[ToolDefinition],        # OpenAI/Anthropic unified format
        model_hint: Optional[str] = None,
        capabilities: Sequence[Capability] = (Capability.TOOL_CALLING,),
    ) -> ToolCallResult

    async def generate_structured(
        self,
        messages: List[Message],
        schema: JSONSchema,                    # Pydantic/JSON Schema
        model_hint: Optional[str] = None,
        capabilities: Sequence[Capability] = (Capability.STRUCTURED_OUTPUT,),
        cache_key: Optional[str] = None,
    ) -> StructuredResult

    async def embed(
        self,
        texts: List[str],
        model_hint: Optional[str] = None,
        capabilities: Sequence[Capability] = (Capability.EMBEDDING,),
    ) -> EmbeddingResult
```

---

## Model Registry & Capability Registry

### Model Registry (`providers` таблица + in-memory cache)
| Поле | Описание |
|---|---|
| `model_id` | Уникальный ID (например, `anthropic/claude-3-5-sonnet-20241022`) |
| `provider_name` | `anthropic`, `openai`, `google`, `openrouter`, `local` |
| `api_endpoint` | API endpoint (переопределяется для прокси) |
| `secret_id` | FK → `secrets.id` (ссылка на зашифрованный API-ключ в единой таблице секретов) |
| `capabilities` | `text[]`: `TEXT`, `TOOL_CALLING`, `VISION`, `STRUCTURED_OUTPUT`, `EMBEDDING`, `CACHING` |
| `context_window` | Макс. токенов контекста |
| `max_output_tokens` | Макс. токенов ответа |
| `cost_per_1k_input` / `cost_per_1k_output` | USD (для budget accounting) |
| `latency_p50_ms` / `latency_p99_ms` | Derived telemetry/cache metrics; not persisted in the `providers` baseline table |
| `rate_limit_rpm` / `rate_limit_tpm` | Лимиты провайдера |
| `enabled` | Включен/выключен |
| `priority` | Порядок fallback (1 = основной) |

> **Примечание:** Поле `api_key_encrypted` удалено из таблицы `providers`. Все секреты централизованы в таблице `secrets` с версионированием (`key_version`), ротацией без перезапуска и аудитом доступа. `secret_id` ссылается на запись в `secrets` с `key_name` вида `{provider}_api_key`.

### Capability Registry (derived from Model Registry)
Маппинг `Capability → List[model_id]` для быстрой маршрутизации.
Обновляется при изменении Model Registry.

---

## Маршрутизация (Routing Logic)

**Вход:** `capabilities` (required), `model_hint` (optional), `task_context` (budget, latency requirements).

**Алгоритм:**
1. **Фильтр по capabilities:** Отбираем модели поддерживающие **все** требуемые capabilities.
2. **Фильтр по model_hint:** Если указан — сужаем до совпадающих (или алиасов).
3. **Скорринг:** Для каждой кандидат-модели:
   ```
   score = w_quality * quality_score
         + w_cost * (1 - normalized_cost)
         + w_latency * (1 - normalized_latency_p99)
         + w_priority * (1 / priority)
   ```
   Веса конфигурируются per-project / per-task-type.
4. **Выбор:** Top-1 по score. Если недоступен → fallback к следующему по score.

**Fallback Chain:** Предвычисляется при маршрутизации (top-3 модели). При ошибке — мгновенное переключение без повторного скоринге.

---

## Отказоустойчивость

### Circuit Breaker (per provider)
| Состояние | Условие перехода | Действие |
|---|---|---|
| `CLOSED` (норма) | — | Запросы проходят нормально |
| `OPEN` | `failure_rate > 50%` за последние 10 запросов ИЛИ `consecutive_failures >= 5` | Запросы мгновенно фейлятся с `PROVIDER_UNAVAILABLE`, не идут к провайдеру |
| `HALF_OPEN` | После `reset_timeout` (default 30s) | Пробный запрос. Успех → `CLOSED`, неудача → `OPEN` |

**Метрики:** Собираются в sliding window (100 запросов или 5 мин).

### Fallback
- При `OPEN` circuit breaker или ошибке `timeout` / `rate_limit` / `5xx` — автоматический переход к следующей модели в fallback chain.
- **Макс. fallback attempts:** 3 (после чего ошибка пробрасывается в Orchestrator).
- **Cost tracking:** Fallback может быть дороже — учитывается в budget accounting.

### Partial Provider Failures
- **Streaming прерван:** Если модель вернула частичный ответ и поток оборвался — Gateway возвращает `PARTIAL_RESULT` с полученным текстом и `finish_reason=STREAM_INTERRUPTED`. Orchestrator решает: retry / fallback / продолжить.
- **Tool calling частично выполнен:** Если модель вернула `tool_calls` но التنفيذ упал — Gateway возвращает `TOOL_CALLS_PENDING` с списком вызовов. Исполнение делегируется Tool Execution Layer. Gateway не ретраит tool calls.
- **Structured output parsing failed:** Валидация схемы на стороне Gateway. Ошибка → `STRUCTURED_OUTPUT_INVALID` с raw ответом. Fallback к модели с лучшей поддержкой structured output.

---

## Retry Policy & Idempotency

### Retry configuration

```yaml
retry_policy:
  max_attempts: 3
  base_delay_ms: 500
  max_delay_ms: 10000
  exponential_base: 2
  jitter: true
  retryable_errors: [timeout, rate_limit, 5xx, connection_error]
  non_retryable_errors: [4xx_except_429, invalid_request, content_policy]
```

### Ownership boundary

- Durable idempotency for external side effects belongs exclusively to the Orchestrator Operation Registry (`operations` + `idempotency_keys`). Model Gateway does not create, mutate, expire or replay those operation records.
- Gateway may use a bounded derivative cache for pure model-generation requests. Its key is namespaced by project, provider/model, request schema version and canonical request fingerprint. Cache eviction never changes Operation Registry state and is not proof of exactly-once execution.
- `call_tool` is not cached and does not execute tools. Tool execution is delegated to the Tool Execution Layer, which receives the existing operation context from Orchestrator.
- Gateway retries apply only to model requests. They must respect provider retry semantics, budget limits and partial-response handling. A model response cache does not make an external tool side effect idempotent.
- Model output is not guaranteed deterministic for the same request, even with a seed. Cache replay is an optimization, not a semantic guarantee.

## Tool Calling Compatibility Matrix

| Провайдер | Формат Tool Calling | Поддержка Parallel Tools | Structured Tool Output | Авто-выбор Tools |
|---|---|---|---|---|
| **Anthropic (Claude)** | `tools` + `tool_choice` | ✅ (multiple tool_use blocks) | ✅ (via `tool_result`) | ✅ `tool_choice: auto` |
| **OpenAI** | `tools` + `tool_choice` | ✅ (multiple `function_call`) | ✅ (via `function` return) | ✅ `tool_choice: auto` |
| **Google (Gemini)** | `tools` + `tool_config` | ✅ | ⚠️ Limited | ⚠️ `tool_config.mode: AUTO` |
| **OpenRouter** | Unified (OpenAI-compatible) | Зависит от upstream | Зависит от upstream | Зависит от upstream |
| **Local (Ollama/vLLM)** | OpenAI-compatible | Зависит от модели | Зависит от модели | Зависит от модели |

**Gateway Normalization:**
- Вход: единый формат `ToolDefinition` (name, description, parameters: JSONSchema).
- Внутренне: адаптеры per-provider (`AnthropicAdapter`, `OpenAIAdapter`, `GeminiAdapter`).
- Выход: единый `ToolCallResult` с `tool_calls: List[ToolCall]` (id, name, arguments: JSON).

**Fallback при несовместимости:** Если выбранная модель не поддерживает required tool calling format — Gateway автоматически фоллбечит на совместимую модель (логируется предупреждение).

---

## Multimodal Handling

| Capability | Поддерживающие провайдеры | Gateway нормализация |
|---|---|---|
| **Images (Vision)** | Claude 3+, GPT-4o, Gemini 1.5+ | `Message.content: List[TextBlock \| ImageBlock]` → provider-specific format (base64 / URL) |
| **Audio** | Gemini 1.5+, GPT-4o (realtime) | Не в MVP (Phase 2+) |
| **Video** | Gemini 1.5+ | Не в MVP (Phase 2+) |
| **PDF/Documents** | Claude 3+ (via base64), Gemini | Нормализация в `DocumentBlock` |

**Ограничения MVP:**
- Max image size: 20MB (провайдер-зависимо).
- Max images per request: 20 (Claude), 10 (GPT-4o).
- Gateway валидирует суммарный размер перед отправкой, возвращает `PAYLOAD_TOO_LARGE` если превышено.
- Нет автоматического ресайзинга/компрессии — ответственность вызывающего.

---

## Budget Accounting & Rate Limiting

### Budget Tracking (per task)
- Orchestrator передает `budget_tokens_remaining`, `budget_usd_remaining` в каждом вызове.
- Gateway списывает *перед* запросом (estimated cost по `max_tokens` + input tokens).
- После ответа — корректировка по реальным `usage`.
- При недостатке бюджета — `BUDGET_EXCEEDED` до вызова провайдера.

### Rate Limiting (per provider)
- Token bucket per provider (RPM, TPM).
- Очередь запросов с таймаутом (`rate_limit_timeout` default 30s).
- При исчерпании очереди — `RATE_LIMITED` → fallback к другому провайдеру.

---

## Диагностика и логирование

**Каждый запрос логирует:**
```json
{
  "request_id": "uuid",
  "task_id": "uuid",
  "step_id": "uuid",
  "model_id": "anthropic/claude-3-5-sonnet",
  "capabilities_requested": ["TOOL_CALLING"],
  "input_tokens": 1500,
  "output_tokens": 800,
  "cost_usd": 0.0042,
  "latency_ms": 1250,
  "stream": false,
  "fallback_from": null,
  "circuit_breaker_state": "CLOSED",
  "operation_caller_key_hash": "sha256...",  # correlation only; Operation Registry owns it
  "result": "SUCCESS | PARTIAL_RESULT | FALLBACK | ERROR",
  "error_code": null,
  "timestamp": "2026-11-28T10:30:00Z"
}
```

**Метрики для Prometheus/Grafana:**
- `gateway_requests_total{model, result}`
- `gateway_latency_seconds{model, quantile}`
- `gateway_cost_usd_total{model}`
- `gateway_fallback_total{from_model, to_model, reason}`
- `gateway_circuit_breaker_state{model, state}`

---

## Границы ответственности (Summary)

| Компонент | Отвечает за | НЕ отвечает за |
|---|---|---|
| **Model Gateway** | LLM API calls, routing, fallback, circuit breaker, budget accounting, tool calling format normalization, multimodal input formatting | Исполнение tool calls, файловые операции, сетевые запросы, деплой, любые side effects |
| **Tool Execution Layer** | Исполнение tool calls (MCP, local tools, API), sandboxing, Operation Registry integration, permission enforcement | Выбор модели, LLM prompting, fallback между моделями |
| **Orchestrator** | Task lifecycle, planning, routing decisions, budget enforcement, recovery, user confirmation flow | Прямые LLM вызовы, детали провайдеров, исполнение кода |

---

## MVP Scope (Phase 1)

**Включено:**
- [ ] Unified contract (`generate_text`, `call_tool`, `generate_structured`, `embed`)
- [ ] Model Registry (PostgreSQL + in-memory cache)
- [ ] Capability Registry (derived)
- [ ] Routing с capability-based фильтрацией и cost/latency скорингом
- [ ] Circuit Breaker (per provider, 3 состояния)
- [ ] Fallback chain (pre-computed top-3)
- [ ] Retry policy с exponential backoff + jitter
- [ ] Bounded response cache для pure generation (TTL 1h; не является side-effect idempotency)
- [ ] Tool Calling normalization (Anthropic, OpenAI, Gemini adapters)
- [ ] Multimodal: Images (base64/URL), PDF (Claude)
- [ ] Budget accounting (pre-flight + post-flight correction)
- [ ] Rate limiting (token bucket per provider)
- [ ] Structured logging + Prometheus metrics

**Не в Phase 1:**
- Audio/Video multimodal
- Prompt caching (Anthropic) / KV cache optimization
- Fine-tuned model registry
- A/B testing framework для моделей
- Automatic model distillation/routing learning
- Cross-provider token estimation (используем tiktoken/cl100k_base approximation)

---

## Историческая заметка Phase 0.3.9 — superseded by Phase 0.3.10

Model Gateway передаёт `caller_idempotency_key` как стабильный ключ логического запроса, но не является владельцем таблиц и не создаёт вторую независимую систему идемпотентности. Серверный Operation Registry вычисляет `request_fingerprint` после canonicalization tenant, tool name, tool version, tool schema version и параметров. Один и тот же ключ с тем же fingerprint возвращает существующую операцию; тот же ключ с иным fingerprint отклоняется как `OPERATION_IDENTITY_CONFLICT`. Fingerprint нельзя принимать от клиента как доверенное значение и нельзя перезаписывать при конфликте. Регистрация операции и строки `idempotency_keys` коммитятся атомарно в одной транзакции. Replay не повторяет внешний side effect.


## Phase 0.3.10 — Idempotency ownership boundary

The Model Gateway does not own the Tool Execution operation registry and does not create, mutate or expire `operations` / `idempotency_keys`. Tool/MCP side effects are registered only by the Orchestrator Operation Registry. The Gateway may maintain a bounded derivative response cache for pure model-generation calls; cache keys include project scope, model/provider identity, canonical request fingerprint and schema version. Cache eviction never changes Operation Registry state and must never be used as proof of exactly-once execution. `call_tool` is not cached and does not execute tools. The authoritative operation fingerprint is computed server-side once by the Operation Registry; Gateway cache fingerprints are a separate namespace.
