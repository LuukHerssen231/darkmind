# МОДЕЛЬНЫЙ КОНТЕКСТ ПРОТОКОЛ (MCP) И СИСТЕМА НАВЫКОВ DARKMIND

**Корректное название:** Model Context Protocol (MCP).

---

## Разделение понятий

| Понятие | Описание | Пример |
|---|---|---|
| **MCP Server** | Внешний сервис, предоставляющий функциональность (stdin/stdout или HTTP/SSE). | Blender MCP, Vision MCP, Filesystem MCP |
| **MCP Client** | Модуль в DARKMIND, инициирующий взаимодействие с MCP Server. Управляет соединением, таймаутами, ретраями. | `MCPClient` класс в Tool Execution Layer |
| **Tool** | Атомарная, проверяемая операция с определённой схемой входа/выхода. Может быть реализована через MCP Client или как локальная функция. | `blender-export`, `web.search`, `fs.read` |
| **Skill** | Высокоуровневая, композируемая задача, использующая один или несколько Tools. Имеет версию, I/O схемы, критерии QA. | `blender-pro-workflow` (использует `blender-modeling`, `blender-lighting`, `blender-rendering`) |

---

## Жизненный цикл MCP-подключения

1. **Запрос:** Orchestrator определяет потребность в MCP (через Capability Registry / Skill definition).
2. **Проверка:** Security Layer (Permission Enforcement) проверяет разрешения на использование конкретного MCP Server / Tool для данного агента/роли.
3. **Подключение:** Tool Execution Layer создаёт MCP Client, устанавливает соединение (stdio или HTTP/SSE) с таймаутами (`connect_timeout`, `request_timeout`).
4. **Исполнение:** MCP Client отправляет запрос, получает ответ. Tool Execution Layer получает результат и логирует outcome; durable idempotency/retry state обновляет только Orchestrator Operation Registry.
5. **Завершение:** Соединение закрывается (или пулится для переиспользования в рамках задачи).

**Требования:** Все взаимодействия проходят через **Tool Execution Layer** для проверки разрешений, соблюдения тайм-аутов, идемпотентности и аудита.

---

## Skill Specification (Структура навыка)

Каждый Skill должен иметь манифест (YAML/JSON):

```yaml
name: "blender-pro-workflow"
version: "1.2.0"
description: "End-to-end production workflow for Blender: blockout → camera → light → forms → materials → detail → render → composite → export"
author: "DARKMIND Team"
license: "MIT"

# Входная схема (JSON Schema)
input_schema:
  type: object
  properties:
    reference_images:
      type: array
      items: {type: string, format: uri}
    target_format: {type: string, enum: [glb, fbx, obj, usd]}
    quality_preset: {type: string, enum: [draft, standard, hero]}
  required: [reference_images, target_format]

# Выходная схема
output_schema:
  type: object
  properties:
    output_file: {type: string, format: uri}
    render_preview: {type: string, format: uri}
    metrics: {type: object}
  required: [output_file]

# Цепочка инструментов (DAG)
tool_chain:
  - step: "blockout"
    tool: "blender-modeling"
    depends_on: []
  - step: "camera_setup"
    tool: "blender-cameras"
    depends_on: ["blockout"]
  - step: "lighting"
    tool: "blender-lighting"
    depends_on: ["camera_setup"]
  - step: "materials"
    tool: "blender-materials"
    depends_on: ["blockout"]
  - step: "detail"
    tool: "blender-modeling"
    depends_on: ["materials"]
  - step: "render"
    tool: "blender-rendering"
    depends_on: ["detail", "lighting", "camera_setup"]
  - step: "export"
    tool: "blender-export"
    depends_on: ["render"]

# Критерии QA (проверяются QA Agent после выполнения)
qa_criteria:
  - name: "geometry_validity"
    check: "blender-validate-mesh"
    threshold: "no_non_manifold_edges"
  - name: "texture_coverage"
    check: "uv-coverage-analysis"
    threshold: "> 95%"
  - name: "export_format_valid"
    check: "gltf-validator"
    threshold: "zero_errors"

# Зависимости (MCP Servers, внешние инструменты)
dependencies:
  mcp_servers: ["blender-mcp"]
  external_tools: ["blender-cli"]
  python_packages: ["numpy", "opencv-python"]
```

**Версионирование:** Semantic Versioning (MAJOR.MINOR.PATCH). MAJOR — breaking changes в input/output schema или tool_chain. MINOR — новые шаги, улучшения. PATCH — багфиксы.

**Реестр Skills:** В Phase 2+ — таблица `skills` в PostgreSQL с полями: `name`, `version`, `manifest_json`, `status` (active/deprecated), `qa_results_json`.

---

## Tool Definition (Структура инструмента)

```python
class ToolDefinition:
    name: str                    # "blender-export"
    description: str             # Для LLM (function calling)
    input_schema: JSONSchema     # Параметры вызова
    output_schema: JSONSchema    # Результат
    permissions_required: List[PermissionLevel]  # [PermissionLevel.MEDIUM]
    idempotent: bool             # True для GET/read-only, False для POST/write
    mcp_server: Optional[str]    # Если реализован через MCP
    local_handler: Optional[str] # Если локальная функция (module:function)
    timeout_ms: int              # Default 30000
    retry_policy: RetryPolicy    # Per-tool override
```

---

## Границы ответственности (Tool Execution Layer vs Model Gateway)

| Аспект | Model Gateway | Tool Execution Layer |
|---|---|---|
| **Tool Calling формат** | Нормализация (Anthropic/OpenAI/Gemini → единый) | Не затрагивается |
| **Выбор инструмента** | LLM решает какой tool вызвать (auto) | Исполняет выбранный tool |
| **Исполнение** | НЕТ | Да (MCP Client, local handlers, HTTP API) |
| **Песочница** | НЕТ | Через Sandbox Abstraction Layer |
| **Идемпотентность** | Только bounded derivative cache для pure generation, fingerprint scoped by project/model/schema | PostgreSQL Operation Registry: project-scoped caller key + server-side request fingerprint; retries reuse operation_id |
| **Permission check** | НЕТ | Вызывает Permission Enforcement перед исполнением |
| **Reconciliation** | Не владеет внешними side effects | Operation Registry claim/resolve reconciliation; provider status/evidence required |
| **Аудит** | Логирует LLM запросы | Логирует tool исполнение, результаты, ошибки |
| **UNKNOWN handling** | Возвращает model result/error в Orchestrator | Attempt-level UNKNOWN; reconciliation или эскалация, без blind retry |

---

## Phase 1 Scope

**Включено:**
- [ ] MCP Client (stdio transport, базовый HTTP/SSE).
- [ ] Tool Definition registry (в памяти / конфиг).
- [ ] Tool Execution Layer: `execute_tool()`, permission check и provider adapter; durable retry/idempotency — через PostgreSQL Operation Registry.
- [ ] Skill runner: выполнение tool_chain (DAG — только линейные цепочки в Phase 1), параллелизм где возможно, сбор результатов.
- [ ] Базовые Skills: `code-review`, `simplify`, `blender-export` (как локальные tools).
- [ ] Интеграция с Sandbox Abstraction Layer для `code.exec` и файловых операций.

**Не в Phase 1:**
- MCP Server registry в БД (Phase 2).
- Skills registry в БД с версионированием (Phase 2).
- MCP Server auto-discovery / marketplace (Phase 3+).
- Cross-project Skill sharing (Phase 4).
- Advanced Skill composition (conditional branches, loops, human-in-the-loop steps) — Phase 2+.
- Skill runner с полным DAG (conditional branches, loops) — Phase 2+.

## Phase 0.3.10 — Tool/MCP idempotency boundary

MCP adapters and Skills MUST NOT generate or own durable operation IDs, idempotency records, retry counters, lease state, fencing tokens, or reconciliation rows. The Orchestrator Operation Registry is the sole owner of logical operation registration and server-side request fingerprinting. An adapter receives the existing `operation_id`, stable `caller_idempotency_key`, `attempt_id`, and fencing token in its execution context; it forwards the stable idempotency key to an external provider when supported. Attempt number never enters the external idempotency key. A provider without idempotency support is classified as non-idempotent and uncertain outcomes require reconciliation; no automatic retry after an unknown side effect.
