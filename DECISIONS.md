# КЛЮЧЕВЫЕ АРХИТЕКТУРНЫЕ РЕШЕНИЯ DARKMIND

**Статусы решений:** `Accepted` — одобрено и используется; `Proposed` — предложено, не реализовано; `Deprecated` — отменено/заменено.

---

**Решение 1: Ядро на Python (FastAPI).** — Статус: **Accepted**
*   **Цель:** Максимальная интеграция с AI/ML экосистемой.
*   **Альтернативы:** TypeScript/Node.js.
*   **Преимущества:** Зрелость AI библиотек (LlamaIndex, vLLM).
*   **Недостатки:** Ограничения GIL.
*   **Риски:** Блокировка в CPU-тяжелых задачах.
*   **Причина рекомендации:** Снижение TTM для AI-функционала.
*   **Условия пересмотра:** Требование высококонкурентной, неблокирующей многопоточности.

**Решение 2: Использование Model Gateway.** — Статус: **Accepted**
*   **Цель:** AI-независимость и отказоустойчивость.
*   **Альтернативы:** Прямые вызовы API.
*   **Преимущества:** Автоматический fallback/circuit breaker, унифицированный контракт.
*   **Недостатки:** Добавляет слой абстракции и минимальную задержку.
*   **Риски:** Сложность поддержания контракта при изменении внешних API.
*   **Причина рекомендации:** Критически важно для устойчивости проекта.
*   **Условия пересмотра:** Появление стандартизированного открытого протокола для AI-вызовов.

**Решение 3: Разделение разрешений (Security Layer).** — Статус: **Accepted**
*   **Цель:** Гарантия безопасности и принцип минимальных привилегий.
*   **Альтернативы:** Единый аккаунт/роль.
*   **Преимущества:** Четкое разделение автономности и безопасности; контроль опасных действий через подтверждение пользователя.
*   **Недостатки:** Усложнение архитектуры и накладные расходы на проверку.
*   **Риски:** Пропуск опасной операции из-за ошибок в Permission Model.
*   **Причина рекомендации:** Требование безопасности проекта.
*   **Условия пересмотра:** Не применимо, это фундаментальный принцип.

**Решение 4: PostgreSQL + pgvector для MVP, Qdrant — Phase 2+ миграция.** — Статус: **Accepted**
*   **Цель:** Начальная простота (один инстанс, ACID, нет синхронизации) с планом масштабирования.
*   **MVP:** PostgreSQL с расширением `pgvector` через `VectorSearchInterface` (`PgVectorBackend`). Единый источник истины, транзакционная запись метаданных и векторов, простые бэкапы.
*   **Phase 2+:** Миграция на отдельный Qdrant инстанс через `QdrantBackend` (тот же интерфейс). Триггеры: >100k векторов на проект ИЛИ требование latency p99 <50ms. Требует outbox pattern для синхронизации с PostgreSQL.
*   **Альтернативы:** Только Qdrant с самого начала; только pgvector навсегда.
*   **Преимущества MVP:** Исключает класс багов синхронизации, упрощает операции, быстрее TTM.
*   **Недостатки MVP:** Потолок производительности векторного поиска (~50k векторов/проект комфортно).
*   **Риски:** Отложенная миграция требует планирования; outbox pattern добавляет сложность в Phase 2.
*   **Причина рекомендации:** Архитектурная простота для MVP с чётким путем масштабирования через абстракцию `VectorSearchInterface`.
*   **Условия пересмотра:** Если MVP сразу требует >100k векторов/проект — начать с QdrantBackend.

---

## Реестр решений (сводная таблица)

| # | Решение | Статус | Документ | Дата принятия |
|---|---------|--------|----------|---------------|
| 1 | Ядро на Python (FastAPI) | Accepted | TECH_STACK.md, DECISIONS.md | 2026-11-28 |
| 2 | Model Gateway для AI-независимости | Accepted | MODEL_GATEWAY.md, DECISIONS.md | 2026-11-28 |
| 3 | Разделение разрешений (Security Layer) | Accepted | SECURITY.md, DECISIONS.md | 2026-11-28 |
| 4 | PostgreSQL + pgvector для MVP, Qdrant — Phase 2+ | Accepted | DATA_ARCHITECTURE.md, DECISIONS.md, TECH_STACK.md | 2026-11-28 |



---

## Historical decisions from Phase 0.3.9 — superseded where noted

| ID | Решение | Статус | Обязательное условие |
|---|---|---|---|
| ADR-SEC-01 | Не доверять произвольному custom GUC как identity | Accepted | Используется только HMAC-signed `darkmind.actor_context`, привязанный к `session_user`; unsigned GUC и per-user LOGIN mapping не являются допустимыми реализациями |
| ADR-SEC-02 | Запретить BYPASSRLS runtime ролям | Accepted | Все `darkmind_*` роли имеют `rolbypassrls=false`; глобальная system policy запрещена; worker scope ограничен signed actor context |
| ADR-OPS-01 | Единая атомарная регистрация operation + idempotency key | Accepted | Одна транзакция; fingerprint server-side; conflict не перезаписывает fingerprint |
| ADR-OPS-02 | `operations` — источник истины по lease/fencing | Accepted | `lease_owner` только на operations; `worker_id` — история attempt; watchdog сохраняет прежний owner/token до очистки lease |
| ADR-OUTBOX-01 | Outbox имеет PENDING/PROCESSING/COMPLETED/DEAD_LETTER | Accepted | Retry schedule и lease обязательны; FAILED фиксируется в last_error, а не как конкурирующий терминальный статус |
| ADR-ARCH-01 | DARKMIND — lifelong-learning/human-development platform | Accepted | Vision, System Architecture, Roadmap и продуктовые модули должны отражать обучение на протяжении жизни |

Эти решения описывают нормативный дизайн. Миграции и тестовый harness включены в Phase 0.3.10; фактическое выполнение PostgreSQL/pgvector tests пока `NOT RUN`, поэтому runtime correctness и production readiness не подтверждены.


## ADR-0.3.10-01 — Project-only tenant boundary

All tasks and external operations are project-scoped. The ambiguous `tenant_scope UUID` that alternated between user and project IDs is removed. `project_id` is the tenant key; project ownership is enforced through `projects.owner_id` and RLS.

## ADR-0.3.10-02 — Signed actor context for RLS

A custom GUC alone is untrusted. A short-lived HMAC token is transported in `darkmind.actor_context` and verified inside PostgreSQL. The Auth Broker alone signs; the verifier key is not readable by application runtime. Invalid/expired context resolves to NULL. This replaces per-user PostgreSQL LOGIN roles and the old unsigned `app.current_user_id` convention.

## ADR-0.3.10-03 — One migration source of truth

DDL exists only in versioned migration files. Architecture prose is not an executable alternative. Applied migrations are immutable and verified by checksum.

## ADR-0.3.10-04 — Role separation without global system access

`darkmind_owner`, `darkmind_identity_owner`, `darkmind_function_owner` and `darkmind_provision_owner` are separate NOLOGIN roles. Runtime groups are `darkmind_app`, `darkmind_worker` and the narrowly scoped `darkmind_provisioner`; every tenant query is scoped by the signed actor context. No `darkmind_system` role or global RLS policy is created. `darkmind_admin` can read only actor-scoped audit events in this baseline.

> Старые решения выше сохраняют историческую мотивацию. Если они противоречат ADR Phase 0.3.10 или текущим миграциям, они superseded и не являются действующим контрактом.
