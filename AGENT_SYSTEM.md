# СИСТЕМА АГЕНТОВ DARKMIND

**Архитектура:** Агенты являются изолированными, специализированными исполнителями, работающими в среде **Agent Runtime**. Они оперируют строго в рамках своих разрешений, наложенных **Security Layer**. Исполнение кода агентов происходит через **Sandbox Abstraction Layer** (nsjail/seccomp на Linux, Job Objects на Windows, sandbox-exec на macOS).

**Фазировка Agent Runtime:**
- **Phase 1 (Minimal Secure Agent Runtime):** Базовый интерфейс `execute_agent()` с `SandboxHandle` и `SecurityContext`. Только Orchestrator (Main Orchestrator) и Reasoning Agent (для планирования) используют Agent Runtime. Code execution через `code.exec` tool в песочнице.
- **Phase 2+ (Advanced Agent Runtime):** Полная интеграция со всеми специализированными агентами (Research, Coding, QA, Vision, 3D, Security), сложные DAG-исполнения, человеческие в цикле шаги.

---

## Специализированные агенты

| Агент | Фаза | Описание | Роль / Permissions |
|---|---|---|---|
| **Main Orchestrator** | 1 | Управляет ходом задачи (является частью Orchestrator сервиса, использует Agent Runtime для координации) | `orchestrator` (Medium: tool routing, budget) |
| **Reasoning Agent** | 1 | Анализ, декомпозиция, **планирование**. Запускается в Agent Runtime. | `reasoning` (Low/Medium) |
| **Research Agent** | 2 | Использует WebSearch/WebFetch. | `research` (Low + web.fetch allowlist) |
| **Coding Agent** | 2 | Работает с кодом (Code Review/Simplify, `code.exec` в песочнице). | `coding` (Medium: code.exec, fs.read_sandbox, fs.write_sandbox) |
| **QA Agent** | 2 | Использует Evaluation System для оценки результатов. | `qa` (Low) |
| **Vision Agent** | 2 | Работа с изображениями (MCP Vision). | `vision` (Medium: mcp.vision.*) |
| **3D Agent** | 2 | Работа с Blender (MCP Blender, Skills). | `3d` (Medium: mcp.blender.*) |
| **Security Agent** | 2 | Мониторинг и анализ рисков (LLM-based). **Не блокирует исполнение**. Генерирует предупреждения для Permission Enforcement. | `security` (Low, read-only audit access) |

---

## Разделение автономности и безопасности

*   Агенты получают **минимальные необходимые права** (принцип наименьших привилегий) через `permissions_json` в `agents_config`.
*   Опасные действия (удаление, изменение глобальных настроек, внешние API-вызовы, запись вне песочницы) всегда требуют явного подтверждения от **Permission Enforcement** и **пользователя** (High/Critical уровни).
*   Разрешения агента определяются его **ролью**, а не его автономностью.
*   Агенты друг к другу имеют **ограниченный доступ**: общение только через Orchestrator (message bus / task queue), общая память — только через Memory System с проверкой `project_id`.
*   Один агент не может изменить конфигурацию другого без подтверждения пользователя (High/Critical).

---

## Agent Runtime — интерфейс (Phase 1: Minimal Secure Agent Runtime)

```python
class AgentRuntime:
    async def execute_agent(
        self,
        agent_type: str,              # Phase 1: "orchestrator", "reasoning" | Phase 2+: "coding", "research", "qa", "vision", "3d", "security"
        input_data: AgentInput,       # task context, prompt, available tools
        config: AgentConfig,          # из agents_config (model_hint, permissions, params)
        sandbox: SandboxHandle,       # предсозданный через Sandbox Abstraction Layer
        security_context: SecurityContext,  # project_id, user_id, role, confirmed_tokens
    ) -> AgentResult: ...

class AgentInput:
    task_id: UUID
    step_id: UUID
    prompt: str
    context: Dict[str, Any]           # загружено из Memory System
    available_tools: List[ToolDefinition]  # отфильтровано по allowlist + permissions
    budget: BudgetLimits

class AgentResult:
    status: Literal["success", "failed", "timeout", "permission_denied", "budget_exceeded"]
    output: Any
    tokens_used: int
    cost_usd: float
    tool_calls: List[ToolCallRecord]  # для аудита
    errors: List[str]
```

**Phase 1 Scope:** Только `agent_type ∈ {"orchestrator", "reasoning"}`. Orchestrator использует Agent Runtime для координации; Reasoning Agent — для анализа/планирования. `code.exec` исполняется как tool через Tool Execution Layer (не через Agent Runtime).

**Phase 2+ Scope:** Все специализированные агенты (`coding`, `research`, `qa`, `vision`, `3d`, `security`). Полные DAG-исполнения, conditional branches, human-in-the-loop.

### Review / QA — Phase 1 vs Phase 2

| Аспект | Phase 1 (Minimal) | Phase 2+ (Advanced) |
|---|---|---|
| **Review Step** | Простая проверка: валидация схемы, базовые assert'ы, budget compliance. Выполняется Orchestrator-ом или Reasoning Agent. | **Multi-AI Review** (EVALUATION.md): consensus ≥2/3, veto tracking, Golden Sets, human evaluation. |
| **QA Agent** | Не используется в Phase 1. | Отдельный специализированный агент (`qa`), запускается через Agent Runtime. |
| **Evaluation** | Детерминированный replay + базовые метрики. | Полный Evaluation pipeline: Golden Sets, Multi-AI Review, Human Evaluation, Cost/Latency gates. |

**Важно:** Agent Runtime **не принимает решений о разрешениях**. Все tool calls проходят через Tool Execution Layer, который вызывает Permission Enforcement *перед* исполнением.