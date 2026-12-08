# ДОРОЖНАЯ КАРТА DARKMIND

**Фаза 0: Основа (Текущая)**
*   **Цель:** Фиксация Architecture Bible и ключевых проектных решений.
*   **Компоненты:** Все концептуальные модели (Orchestrator, Gateway, Security Layer, Sandbox Abstraction Layer, Vector Search Interface).
*   **Зависимости:** Нет.
*   **Критерии завершения:** Фиксация Architecture Bible и прохождение независимого аудита (Phase 0.3).
*   **Тесты приёмки:** Проверка внутренней согласованности документов, cross-document audit.
*   **Риски:** Риск архитектурных компромиссов.

---

**Фаза 1: Минимальный рабочий продукт (MVP)**
*   **Цель:** Демонстрация ядра платформы.
*   **Компоненты:**
    - Model Gateway (с одним провайдером, unified contract, routing, circuit breaker, fallback).
    - Orchestrator (8-шаговый lifecycle, state machine, recovery, hung detection, idempotency, reconciliation).
    - Memory System (базовый: 4 типа памяти, VectorSearchInterface с PgVectorBackend).
    - **Minimal Secure Agent Runtime:**
        - `AgentRuntime.execute_agent()` интерфейс (AGENT_SYSTEM.md).
        - `SandboxHandle`, `SecurityContext` передача.
        - Интеграция с Sandbox Abstraction Layer для `code.exec` и файловых операций.
        - **Базовый Security Layer:**
            - Ролевая модель (4 уровня).
            - Tool Allowlist/Denylist с conditions.
            - Подтверждение пользователя для High/Critical действий (привязка к параметрам, nonce/token, replay protection).
            - **Sandbox Abstraction Layer** (Linux: nsjail/seccomp, Windows: Job Objects, macOS: sandbox-exec; DEGRADED mode).
            - Secrets management (PostgreSQL encrypted, injection через Sandbox Layer, audit).
            - Input Guardrails (regex prompt injection filter).
            - Audit Log (append-only, merkle tree, High/Critical actions, secrets, confirmations, sandbox events).
    - Tool Execution Layer (`execute_tool`, PostgreSQL Operation Registry, permission enforcement and UNKNOWN/reconciliation handling).
*   **Зависимости:** Фаза 0.
*   **Критерии завершения:** Успешное выполнение простой задачи от начала до конца с контролем безопасности (code generation в песочнице, подтверждение пользователя для file write, recovery после рестарта).
*   **Тесты приёмки:** End-to-end тест MVP (task → plan → execute → review → complete).
*   **Риски:** Неполнота функционала; кроссплатформенная изоляция (Windows/macOS ограничения).

---

**Фаза 2: Расширение и Качество**
*   **Цель:** Добавление специализированных возможностей и проверка качества.
*   **Компоненты:**
    - **Advanced Agent Runtime:** Полная интеграция со специализированными агентами (Reasoning, Research, Coding, QA, Vision, 3D, Security).
    - Vision/3D Agents (MCP Vision, MCP Blender, Skills).
    - Multi-AI Review (Evaluation System).
    - QdrantBackend для VectorSearchInterface (миграция при >100k векторов/проект или latency p99 <50ms).
    - MCP/Skills registry (mcp_servers, tools, skills таблицы в PostgreSQL).
    - Advanced Security: gVisor/Firecracker/Kata Containers изоляция, внешний Vault (HashiCorp/AWS), ML-based anomaly detection, cross-project access controls, Windows WFP callout driver.
*   **Зависимости:** Фаза 1.
*   **Критерии завершения:** Демонстрация работы сложных сценариев (например, 3D-реконструкция по референсам) с верификацией качества через Multi-AI Review.
*   **Тесты приёмки:** QA-тесты, Regression Testing на Golden Sets.
*   **Риски:** Сложность интеграции внешних MCP; миграция векторного хранилища.

---

**Фаза 3: Промышленная готовность**
*   **Цель:** Повышение устойчивости, масштабируемости и расширяемости.
*   **Компоненты:**
    - Полный Security Layer (продвинутая защита от Prompt Injection, cross-project controls).
    - Поддержка всех AI-провайдеров (OpenRouter, локальные модели Ollama/vLLM/NIM).
    - CI/CD, мониторинг (Cost/Latency Metrics, Prometheus/Grafana dashboards).
    - Federation/horizontal scaling preparation (модули готовы к выделению в сервисы).
    - Collective Intelligence foundation (knowledge contribution, provenance, quality gates).
*   **Зависимости:** Фаза 2.
*   **Критерии завершения:** Соответствие требованиям отказоустойчивости (Circuit Breaker работает, fallback chain работает), покрытие тестами > 80%, stress tests passed.
*   **Тесты приёмки:** Стресс-тесты, тесты отказоустойчивости, chaos testing.
*   **Риски:** Слишком высокая стоимость и сложность; операционная нагрузка двух БД.

---

**Фаза 4: Экосистема и Образование (Long-term vision)**
*   **Цель:** Реализация долгосрочного видения DARKMIND как единой интеллектуальной экосистемы.
*   **Компоненты (направления, не обязательно последовательные):**
    - DARKMIND Tutor / Academy (Personal Development Engine, Exam Engine, маршруты переквалификации).
    - Personalized Knowledge Router (фильтрация коллективной базы по интересам/уровню).
    - Knowledge Contribution Manager (добровольный вклад, privacy scanning, consent management).
    - Collective Intelligence hubs (DARKMIND Code, 3D, Engineering, QA, Creative, Research, Education).
    - Vision Subsystem (собственная подсистема: OCR, screenshot analysis, 3D render analysis, UI analysis, video frames).
    - Russian/international model integration, local inference, federated learning research.
    - Совместимые модели и адаптеры (RAG, Skills, memory-enhanced training).
*   **Зависимости:** Фаза 3 (core platform stable).
*   **Примечание:** Фаза 4 — стратегическое направление. Конкретные задачи декомпозируются при входе в фазу.

---

## Historical Phase 0.3.9 gate — carried forward into current release gate

Phase 1 не начинается, пока не выполнены все пункты:

1. Реализована и протестирована доверенная identity model для RLS; произвольный GUC не используется как trust anchor.
2. Ни одна app/worker/admin/owner роль не имеет `BYPASSRLS`; роль `darkmind_system` и глобальные policies отсутствуют; роли, ownership, GRANT/REVOKE и FORCE RLS проверены запросами к каталогу PostgreSQL.
3. Operation registration и idempotency key создаются атомарно; fingerprint вычисляется сервером; concurrency tests подтверждают replay/conflict.
4. Operation/attempt/watchdog/reconciliation state machine реализована без несовпадения колонок и статусов; проверены stale-worker и watchdog races.
5. Audit log ограничения и реальные границы неизменяемости документированы и проверены.
6. Если Outbox остаётся Phase 2+, он не объявляется реализованным в MVP. Перед Phase 2 нужны FK/CHECK/lease/retry/dead-letter/consumer idempotency tests.
7. Vision и продуктовая архитектура отражают lifelong learning, human development, два режима платформы и provider neutrality.

Статический аудит, SQL parser, DDL execution и runtime/concurrency tests учитываются раздельно. Нельзя устанавливать PASS для тестов, которые не запускались.


## Phase 0.3.10 — Architecture sanitation and executable DB baseline
- [x] Replace conflicting active task/operation state definitions with one canonical contract.
- [x] Add versioned PostgreSQL schema, RLS and lifecycle migrations (001–004).
- [x] Add migration checksum enforcement and isolated test harness.
- [ ] Run all four migrations on PostgreSQL 17 + pgvector.
- [x] Add deterministic multi-connection idempotency/capture/watchdog race tests; [ ] execute them on PostgreSQL 17.
- [x] Add retry/reconciliation lease tests and Outbox schema; [ ] run recovery tests and implement consumer before enabling Qdrant sync.
- [ ] Close all static/runtime findings and rerun full suite.

**Gate:** Phase 1 remains blocked until all database/security/concurrency checks have executed and evidence is attached.
